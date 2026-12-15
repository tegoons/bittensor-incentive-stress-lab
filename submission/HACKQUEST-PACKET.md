# HackQuest Submission Packet — siap tempel (browser lane)

Hackathon: https://www.hackquest.io/hackathons/2026-Bittensor-Global-Hackathon
Track: **Developer Tools & Infrastructure** (Track 2)
Deadline terverifikasi halaman resmi (dicek 16 Des 2026): **19 Jan 2027 23:59 UTC+8**
(= 22:59 WIB). Sumber lama menyebut 12 Jan 2027 — submit jauh sebelum 12 Jan biar aman.
Hadiah track: $3.000 (1st $1.500, 2nd $1.000, 5× $100 community), USDC on-chain ≤30 hari
setelah pengumuman, KYC/sanctions hanya bila menang. Fee/deposit/stake: tidak ada.
Testnet NetUID: hanya Track 1 — tidak berlaku buat kita.

## Field siap tempel

### Project name
Incentive Stress Lab

### Track
Developer Tools & Infrastructure

### Short description (1-2 kalimat)
Dashboards show what a Bittensor subnet looks like now — Incentive Stress Lab asks
what breaks. It loads any subnet's live metagraph and runs five deterministic stress
tests (miner dropout, weight copying, Sybil splitting, whale exit, validator
collusion) with coldkey-grouped entity metrics, as a zero-dependency CLI and live
browser dashboard. No wallet, no API key.

### Long description
Subnet teams tune incentive mechanisms — the heart of Bittensor — blind. Existing
explorers report current stake, emission, and rankings, but nobody answers what
happens to reward distribution if top miners leave, a whale exits, validators copy
weights, or one miner splits into ten Sybils.

Incentive Stress Lab computes baseline concentration (Gini, HHI, Nakamoto coefficient,
top-10 share, entropy for stake/incentive/emission), coldkey-grouped entity analysis
(entities behind the UIDs, multi-UID operators, UID vs entity HHI gap), validator
trust and staleness, and a transparent 0–100 health score with every component
printed. Then it runs five stress scenarios with stated assumptions and measured
severity. Example from a live SN64 Chutes snapshot: health 63/100, top-10 UIDs take
90.7% of incentive, 185 coldkey entities behind 256 UIDs; if the top 30% of earning
miners leave, incentive top-10 share jumps +9.3pp.

One zero-dependency core module powers both the CLI and the dashboard, so results are
identical everywhere. Live data comes from the free Taoswap public API (read-only).
The tool never holds keys, never signs, and never submits an extrinsic. New codebase
built during the hackathon with AI assistance; synthetic demo data is labeled;
limitations are stated in the README.

### GitHub repository
https://github.com/tegoons/bittensor-incentive-stress-lab

### Live demo
https://tegoons.github.io/bittensor-incentive-stress-lab/

### Demo video
File: video/out/demo.mp4 di repo (45 detik, 1920x1080) — upload ke YouTube unlisted
akun @agustiandaagus3345 lalu tempel linknya, atau pakai link file repo bila form
menerima URL video langsung:
https://github.com/tegoons/bittensor-incentive-stress-lab/blob/main/video/out/demo.mp4

### Pitch
Isi submission/PITCH.md (tempel sebagai written summary, atau upload sebagai dokumen
bila form minta file).

### Team / kontak
Solo: tegoons — GitHub @tegoons, X @Tegoonsz, Telegram @Tegoons, Discord tegoons

### Payout wallet
Kosongkan bila opsional. Bila wajib: JANGAN isi tanpa konfirmasi user (KYC hanya bila
menang; alamat USDC ditentukan saat menang).

## Checklist sebelum klik submit (browser lane)
- [ ] Login HackQuest akun tersimpan user (jangan bikin akun baru)
- [ ] Register/join hackathon bila belum (gratis; STOP bila muncul fee/deposit/stake/KYC dokumen)
- [ ] Pilih track Developer Tools & Infrastructure
- [ ] Tempel semua field di atas; upload video / tempel link YouTube unlisted
- [ ] Screenshot halaman konfirmasi + catat submission ID/link
- [ ] Jangan connect wallet / sign / approve apa pun
