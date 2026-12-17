---
title: "Quantum Technology Atlas"
# The flagship: first in every list it is in, drawn as a larger card with the "Flagship" pill and the
# month of the live Atlas revision (layouts/_default/list.html).
featured: true
date: 2026-09-30
summary: "Every quantum-computing technology (126) and every quantum machine built, announced or planned (194): analysed and summarised, partitioned by seven stable design attributes, compared and combined in dozens of ways — with a brief on every technology and a card on every machine. English / Русский / עברית; CC BY 4.0."
author: "Raveh Neeman"
# The stub has no body, so the list card would print a reading time of "0 min".
ShowReadingTime: false
# The short address the programme handed out for the Map; it now leads to the Atlas.
aliases: ["/qt-map/"]
# The Atlas is a static site of its own, built by github.com/qraveh/qt-map and assembled under
# /publications/quantum-technology-atlas/ at deploy time (infra/atlas-pin.env, .github/workflows/deploy-aws.yml).
# This stub owns no output file and exists only so the publication appears in the /publications/ list.
# `render: link` and not `never`: both leave the Atlas's index.html in place at that path, but `never`
# also drops the permalink, which renders the list card as dead text with nothing to click.
# Until 28 Sep 2026 it was the Quantum Technology Map at /publications/quantum-technology-map/; the old
# addresses redirect (static/publications/quantum-technology-map/).
build:
  render: link
  list: always
---
