---
layout: ../../layouts/BlogPostLayout.astro
title: Kaleidl joins the Ribose NewsML-G2 network
date: 2026-12-09
description: This site now publishes a dated news section and emits a static NewsML-G2 feed at /news-data/newsml.xml.
authors:
  - Kaleidl Team
---

This site now includes a dated blog section under `/blog` and emits a static NewsML-G2 feed at [`/news-data/newsml.xml`](/news-data/newsml.xml).

Each build generates the top-level NewsML-G2 feed together with per-article packages under `/news-data/articles/`. Each item links back to its canonical post URL on `www.kaleidl.org`.

The Ribose network hub at [www.ribose.com](https://www.ribose.com) ingests this feed at build time so updates published here can be syndicated across the network with attribution and canonical links preserved.
