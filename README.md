# τ Incentive Stress Lab

**Dashboards show what a Bittensor subnet looks like now. This lab asks what breaks.**

Incentive Stress Lab loads a subnet's **live metagraph** and runs five deterministic
stress tests on its incentive design — miner dropout, weight copying, Sybil splitting,
whale exit, and validator collusion — with coldkey-grouped entity metrics that catch
one operator wearing many UIDs. Built for the 2026 Bittensor Global Hackathon,
Track 2: Developer Tools & Infrastructure.

![Dashboard](docs/dashboard.png)

## Try it in 30 seconds

- **Live dashboard:** https://tegoons.github.io/bittensor-incentive-stress-lab/
  (type any netuid; data loads live in your browser)
- **CLI:** `node src/cli.mjs --netuid 64 --md report.md` — zero dependencies, Node ≥ 20,
  no API key, no wallet.

Example finding (live SN64 Chutes snapshot in [`examples/`](examples/)): health 63/100,
top-10 UIDs take 90.7% of incentive, 185 coldkey entities behind 256 UIDs, and if the
top 30% of earning miners leave, incentive top-10 share jumps +9.3pp.

## Why this exists

Subnet teams tune incentive mechanisms blind. Existing explorers report current stake,
emission, and rankings — but nobody answers "what happens to our reward distribution if
our top miners leave, a whale exits, validators start copying weights, or one miner
splits into ten Sybils?" Those are exactly the failure modes Bittensor's incentive
design is supposed to resist, and they are testable today from public metagraph data.

## What it does

**Baseline analysis** of any subnet's live metagraph:

- Stake / incentive / emission concentration: Gini, HHI, Nakamoto coefficient,
  top-5/top-10 share, normalized entropy
- Coldkey-grouped **entity analysis**: entities behind the UIDs, multi-UID operators,
  UID-level vs entity-level HHI gap (the Sybil tell)
- Validator trust (mean vtrust, low-vtrust count), stale validators that have not set
  weights in >10 tempos, incentive participation
- A transparent 0–100 **health score** — every component and weight is printed in the
  report; it is a heuristic for comparison, not an official Bittensor metric

**Five stress scenarios**, each with stated assumptions and severity:

| Scenario | Question it answers |
|---|---|
| Top 30% of earning miners leave | How fragile is reward distribution to miner churn? |
| Validators copy consensus weights | Does weight-copying compress miner differentiation? |
| Top miner splits into 10 Sybil UIDs | Do UID metrics flatter a split that entity metrics expose? |
| Largest staker exits | How concentrated is stake after a whale leaves? |
| Top validators collude for top 5 miners | How much reward capture does a cartel buy? |

## How it uses Bittensor

Live metagraph data (neurons, stake, incentive, dividends, emission, vtrust, consensus,
validator/miner type, coldkeys, tempo) comes from the free
[Taoswap public API](https://docs.taoswap.org) — no key, no account, read-only GETs.
The same core module (`src/core.mjs`) powers the CLI and the browser dashboard, so
results are identical everywhere. **This tool never holds keys, never signs, and never
submits an extrinsic.** Saved snapshots can be replayed offline
(`--snapshot examples/sn64-metagraph.json`), which is also how the dashboard is
browser-tested in sandboxes without outbound network.

## Quickstart

```bash
git clone https://github.com/tegoons/bittensor-incentive-stress-lab
cd bittensor-incentive-stress-lab
node src/cli.mjs --netuid 64 --md report.md --json report.json   # live
node src/cli.mjs --demo                                          # offline synthetic (labeled)
node src/cli.mjs --snapshot examples/sn64-metagraph.json         # replay saved live snapshot
npm test                                                         # 9 unit tests, zero deps
```

Dashboard locally: serve `docs/` with any static server
(`npx serve docs` or `python3 -m http.server -d docs`).

## Architecture

```
src/core.mjs     Pure analytics: distributions, entity grouping, health score, 5 scenarios
src/taoswap.mjs  Live metagraph fetch (Taoswap public API, read-only)
src/report.mjs   Markdown report renderer
src/cli.mjs      CLI entry point
docs/            Static dashboard (GitHub Pages); docs/core.mjs is a synced copy of src/core.mjs
test/            node:test unit tests (known-value metrics, Sybil entity check, determinism)
examples/        Real SN64 snapshot + generated reports, synthetic demo report
scripts/         Optional Playwright dashboard verification
```

## Limitations (stated plainly)

- Scenario models are deliberately simple and their assumptions are printed in every
  report (e.g. weight-copying = incentive moves 50% toward consensus). They measure
  distribution fragility, not exact on-chain Yuma consensus outcomes.
- The health score is a transparent heuristic with chosen weights, calibrated so live
  subnets (which concentrate incentive in ~10–30 UIDs) do not all floor at zero.
  Compare subnets and scenarios with it; do not treat it as ground truth.
- Data freshness depends on the Taoswap API. Snapshot timestamps and source URLs are
  recorded in every report.

## Disclosure

New codebase built during the hackathon window (27 Nov 2026 – 19 Jan 2027) with AI
assistance. No pre-existing project code. Synthetic demo data is always labeled
synthetic; example reports come from a real live SN64 metagraph snapshot saved in
`examples/sn64-metagraph.json`.

## License

MIT
