# Incentive Stress Lab — Short Pitch

**Track:** Developer Tools & Infrastructure (2026 Bittensor Global Hackathon)

## Problem
Subnet teams design incentive mechanisms — the heart of Bittensor — with no way to
test how their reward distribution behaves under stress. Explorers show the present;
nobody shows the breaking points.

## Product
Incentive Stress Lab loads any subnet's live metagraph and runs five deterministic
stress tests (miner dropout, weight copying, Sybil splitting, whale exit, validator
collusion), plus coldkey-grouped entity analysis that exposes one operator behind
many UIDs. It ships as a zero-dependency CLI and a live browser dashboard sharing one
core module, so subnet teams, validators, and researchers get identical results
anywhere in 30 seconds — no wallet, no API key.

## Who pays / go-to-market
- **Subnet teams** pre-launch and pre-parameter-change: run the lab before changing
  tempo, kappa, or emission splits; attach the report to governance proposals.
- **Validators**: due-diligence a subnet before staking; monitor collusion/copying drift.
- **Researchers & journalists**: reproducible, snapshot-based concentration evidence.
Free open-source core (MIT) builds adoption and trust; monetization path is hosted
monitoring (scheduled snapshots, alerts on severity changes, multi-subnet comparison)
for teams that want the lab running continuously — the same model as other dev-tool
observability products. No token, no emissions dependency.

## Why Bittensor
The product only makes sense because Bittensor's commodity quality emerges from
incentive competition. Stress-testing that competition — including adversarial
behaviors the mechanism must resist — is native Bittensor infrastructure, and every
new subnet (Bitstarter's pipeline included) is a new user.

## Roadmap
1. Historical snapshot diffing (severity drift over time)
2. Yuma-consensus-faithful weight simulation mode
3. Multi-subnet comparison + alert webhooks
4. MCP server so AI coding assistants can run stress tests inline

## Proof today
Live dashboard, public repo, 9 unit tests, real SN64 Chutes analysis
(health 63/100, top-10 incentive share 90.7%, 185 entities behind 256 UIDs),
45-second demo video. Read-only by design: no keys, no signing, no extrinsics.
