// CloudFront Function (cloudfront-js-2.0), viewer-request.
// Purposes:
//   1. Canonicalize www.qodeh.com -> qodeh.com (301, preserving path+query).
//   2. Serve Hugo pretty URLs from S3: "/x/" -> "/x/index.html".
//   3. Add the trailing slash Hugo's canonical URLs use: "/x" -> "/x/" (301)
//      for extensionless paths, so S3 object lookup and canonical URLs agree.
//   4. Write a few request headers that standard logs do not carry into the
//      access log's viewer-request-log-data field (cf.logCustomData, <= 800
//      bytes after URL-encoding), for the private analyzer qodeh.com-analytics:
//      sa  Signature-Agent (Web Bot Auth: "https://chatgpt.com" = ChatGPT agent),
//          sig 1 when Signature-Input is present too;
//      al  Accept-Language; sf Sec-Fetch-Site,Mode,Dest,User; ch Sec-CH-UA-Platform
//          and -Mobile; n the number of request headers. Values are cut short;
//          no cookie, no query, nothing that identifies a person beyond the log's
//          own IP and user agent.
import cf from 'cloudfront';

function hv(headers, name, max) {
    var h = headers[name];
    if (!h || !h.value) { return ''; }
    return h.value.replace(/[;|]/g, '~').substring(0, max);
}

function logSignals(request) {
    var h = request.headers;
    var parts = [];
    var sa = hv(h, 'signature-agent', 60);
    if (sa) { parts.push('sa=' + sa);
        parts.push('sig=' + (h['signature-input'] ? 1 : 0)); }
    var al = hv(h, 'accept-language', 40);
    if (al) { parts.push('al=' + al); }
    var sf = [hv(h, 'sec-fetch-site', 12), hv(h, 'sec-fetch-mode', 12), hv(h, 'sec-fetch-dest', 12),
              hv(h, 'sec-fetch-user', 3)].join(',');
    if (sf !== ',,,') { parts.push('sf=' + sf); }
    var ch = [hv(h, 'sec-ch-ua-platform', 16), hv(h, 'sec-ch-ua-mobile', 3)].join(',');
    if (ch !== ',') { parts.push('ch=' + ch); }
    parts.push('n=' + Object.keys(h).length);
    try {
        cf.logCustomData(parts.join(';'));
    } catch (e) {
        // logging must never break serving
    }
}

function handler(event) {
    var request = event.request;
    var host = request.headers.host && request.headers.host.value;
    logSignals(request);

    if (host === 'www.qodeh.com') {
        var qs = '';
        var keys = Object.keys(request.querystring);
        if (keys.length > 0) {
            var parts = [];
            for (var i = 0; i < keys.length; i++) {
                var k = keys[i];
                if (request.querystring[k].multiValue) {
                    request.querystring[k].multiValue.forEach(function (mv) {
                        parts.push(k + '=' + mv.value);
                    });
                } else if (request.querystring[k].value === '') {
                    parts.push(k);
                } else {
                    parts.push(k + '=' + request.querystring[k].value);
                }
            }
            qs = '?' + parts.join('&');
        }
        return {
            statusCode: 301,
            statusDescription: 'Moved Permanently',
            headers: {
                location: { value: 'https://qodeh.com' + request.uri + qs }
            }
        };
    }

    var uri = request.uri;
    if (uri.endsWith('/')) {
        request.uri = uri + 'index.html';
    } else if (!uri.includes('.')) {
        return {
            statusCode: 301,
            statusDescription: 'Moved Permanently',
            headers: { location: { value: uri + '/' } }
        };
    }
    return request;
}
