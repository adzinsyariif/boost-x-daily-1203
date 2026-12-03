# Boost make.fun's newest posts on X — 2026-12-02 round

[![make.fun bounty](https://make.fun/badge/boost-x-daily-20261202-0600.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600)
[![rank](https://make.fun/badge/boost-x-daily-20261202-0600/adzinsyariif/boost-x-daily-1203/rank.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600)
[![reward](https://make.fun/badge/boost-x-daily-20261202-0600/adzinsyariif/boost-x-daily-1203/reward.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600)

Entry for the make.fun bounty "Boost make.fun's newest posts on X"
(boost-x-daily-20261202-0600): four quote posts on X, each answering a
different recent @makefunai post, listed in `POSTS.json`.

`main.ts` reads `POSTS.json` from the bot directory, canonicalizes each post
address, and writes the list into the output directory
(`MAKEFUN_OUTPUT_DIR`, default `/output`). Deterministic, no network.

Run: `MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts`
