import React from "react";
import {
  AbsoluteFill, Composition, Img, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";

// 45s demo, 1920x1080 @30fps. Every number shown comes from the real SN64
// Chutes live snapshot saved in ../examples/sn64-metagraph.json.
const BG = "#0b0e14", CARD = "#131824", LINE = "#232b3d", TEXT = "#e8ecf4",
  MUTED = "#8b96ad", ACCENT = "#7c5cff", WARN = "#ffb020", BAD = "#ff5470", GOOD = "#2ecc8f";
const FONT = "system-ui, sans-serif";

const Fade: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  return <div style={{ opacity: s, transform: `translateY(${(1 - s) * 28}px)` }}>{children}</div>;
};

const Scene: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: BG, color: TEXT, fontFamily: FONT, padding: 90, justifyContent: "center" }}>
    {children}
  </AbsoluteFill>
);

const Kicker: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ color: ACCENT, fontWeight: 800, letterSpacing: 3, fontSize: 26, textTransform: "uppercase" }}>{children}</div>
);

const Title = () => (
  <Scene>
    <Fade><Kicker>τ Bittensor Developer Tools</Kicker></Fade>
    <Fade delay={8}><h1 style={{ fontSize: 104, lineHeight: 1.05, margin: "24px 0" }}>Incentive<br />Stress Lab</h1></Fade>
    <Fade delay={18}>
      <p style={{ fontSize: 40, color: MUTED, maxWidth: 1300 }}>
        Dashboards show what a subnet looks like now.<br />
        <span style={{ color: TEXT }}>This lab asks what breaks.</span>
      </p>
    </Fade>
  </Scene>
);

const Problem = () => (
  <Scene>
    <Fade><Kicker>The problem</Kicker></Fade>
    <Fade delay={6}><h2 style={{ fontSize: 68, margin: "22px 0" }}>Subnet teams tune incentives blind.</h2></Fade>
    {[
      "What if our top miners leave?",
      "What if a whale exits?",
      "What if validators copy weights?",
      "What if one miner splits into ten Sybils?",
    ].map((q, i) => (
      <Fade key={q} delay={16 + i * 12}>
        <div style={{ fontSize: 40, padding: "14px 0", borderBottom: `1px solid ${LINE}` }}>
          <span style={{ color: WARN }}>?</span>&nbsp; {q}
        </div>
      </Fade>
    ))}
  </Scene>
);

const Live = () => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, 240], [0, -520], { extrapolateRight: "clamp" });
  return (
    <Scene>
      <Fade><Kicker>Live metagraph · SN64 Chutes</Kicker></Fade>
      <Fade delay={6}><h2 style={{ fontSize: 60, margin: "18px 0 30px" }}>Health 63/100 — computed live, in your browser</h2></Fade>
      <div style={{ height: 560, overflow: "hidden", borderRadius: 18, border: `1px solid ${LINE}` }}>
        <Img src={staticFile("dashboard.png")} style={{ width: "100%", transform: `translateY(${y}px)` }} />
      </div>
      <Fade delay={30}>
        <p style={{ fontSize: 32, color: MUTED }}>
          256 neurons · 185 coldkey entities · top-10 UIDs take <span style={{ color: WARN }}>90.7% of incentive</span>
        </p>
      </Fade>
    </Scene>
  );
};

const Scenarios = () => {
  const rows: Array<[string, string, string]> = [
    ["Top 30% of earning miners leave", "medium", "incentive top-10 +9.3pp"],
    ["Validators copy consensus weights", "low", "differentiation unchanged on SN64"],
    ["Top miner splits into 10 Sybil UIDs", "low", "UID HHI flatters, entity HHI exposes"],
    ["Largest staker exits", "low", "health −3 pts"],
    ["Top validators collude for top 5 miners", "low", "health −2 pts, top-10 +3.5pp"],
  ];
  const color = (s: string) => (s === "high" ? BAD : s === "medium" ? WARN : GOOD);
  return (
    <Scene>
      <Fade><Kicker>Five deterministic stress tests</Kicker></Fade>
      <Fade delay={6}><h2 style={{ fontSize: 60, margin: "18px 0 34px" }}>Assumptions printed. Severity measured.</h2></Fade>
      {rows.map(([name, sev, note], i) => (
        <Fade key={name} delay={14 + i * 10}>
          <div style={{ display: "flex", gap: 28, alignItems: "baseline", background: CARD, border: `1px solid ${LINE}`, borderRadius: 14, padding: "20px 28px", marginBottom: 14 }}>
            <div style={{ fontSize: 34, fontWeight: 700, flex: 1 }}>{name}</div>
            <div style={{ fontSize: 30, color: MUTED }}>{note}</div>
            <div style={{ fontSize: 30, fontWeight: 800, color: color(sev), width: 140, textAlign: "right" }}>{sev}</div>
          </div>
        </Fade>
      ))}
    </Scene>
  );
};

const Sybil = () => (
  <Scene>
    <Fade><Kicker>The Sybil tell</Kicker></Fade>
    <Fade delay={6}><h2 style={{ fontSize: 64, margin: "22px 0" }}>One operator. Many UIDs.<br />Entity metrics catch it.</h2></Fade>
    <div style={{ display: "flex", gap: 28, marginTop: 20 }}>
      <Fade delay={18}>
        <div style={{ background: CARD, border: `1px solid ${LINE}`, borderRadius: 16, padding: 36, width: 760 }}>
          <div style={{ color: MUTED, fontSize: 28 }}>UID-LEVEL HHI AFTER SPLIT</div>
          <div style={{ fontSize: 84, fontWeight: 800, color: GOOD }}>looks fine ↓</div>
          <p style={{ fontSize: 32, color: MUTED }}>Splitting into 10 UIDs dilutes every UID metric.</p>
        </div>
      </Fade>
      <Fade delay={30}>
        <div style={{ background: CARD, border: `1px solid ${ACCENT}`, borderRadius: 16, padding: 36, width: 760 }}>
          <div style={{ color: MUTED, fontSize: 28 }}>COLDKEY-ENTITY HHI</div>
          <div style={{ fontSize: 84, fontWeight: 800, color: WARN }}>unchanged</div>
          <p style={{ fontSize: 32, color: MUTED }}>Grouped by coldkey, concentration never moved. That gap is the detection.</p>
        </div>
      </Fade>
    </div>
  </Scene>
);

const Close = () => (
  <Scene>
    <Fade><Kicker>Try it in 30 seconds</Kicker></Fade>
    <Fade delay={8}><h2 style={{ fontSize: 72, margin: "22px 0" }}>Any netuid. No wallet. No API key.</h2></Fade>
    <Fade delay={18}>
      <div style={{ fontSize: 38, lineHeight: 1.7 }}>
        <div>🌐 <span style={{ color: "#a78bfa" }}>tegoons.github.io/bittensor-incentive-stress-lab</span></div>
        <div>⌨️ <code style={{ background: CARD, padding: "4px 14px", borderRadius: 8 }}>node src/cli.mjs --netuid 64 --md report.md</code></div>
        <div>📦 github.com/tegoons/bittensor-incentive-stress-lab · MIT · 9 tests</div>
      </div>
    </Fade>
    <Fade delay={34}>
      <p style={{ fontSize: 32, color: MUTED, marginTop: 36 }}>
        Read-only by design: never holds keys, never signs, never submits an extrinsic.
      </p>
    </Fade>
  </Scene>
);

const Demo: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <Sequence from={0} durationInFrames={180}><Title /></Sequence>
    <Sequence from={180} durationInFrames={240}><Problem /></Sequence>
    <Sequence from={420} durationInFrames={270}><Live /></Sequence>
    <Sequence from={690} durationInFrames={270}><Scenarios /></Sequence>
    <Sequence from={960} durationInFrames={210}><Sybil /></Sequence>
    <Sequence from={1170} durationInFrames={180}><Close /></Sequence>
  </AbsoluteFill>
);

export const StressLabComposition: React.FC = () => (
  <Composition id="StressLabDemo" component={Demo} durationInFrames={1350} fps={30} width={1920} height={1080} />
);
