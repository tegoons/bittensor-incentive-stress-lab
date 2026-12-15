// Live Bittensor data via the Taoswap public API: free, no API key, no account,
// read-only GETs. Docs: https://docs.taoswap.org (Developers / Free Bittensor API).
// This tool never holds keys, never signs, and never submits an extrinsic.
import { normalizeSnapshot } from "./core.mjs";

export const TAOSWAP_BASE = "https://api.taoswap.org";

export async function fetchMetagraph(netuid, { fetchImpl = fetch, base = TAOSWAP_BASE } = {}) {
  if (!Number.isInteger(netuid) || netuid < 0 || netuid > 10000) {
    throw new Error(`Invalid netuid: ${netuid}`);
  }
  const url = `${base}/metagraph/${netuid}/`;
  const res = await fetchImpl(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Taoswap metagraph request failed: HTTP ${res.status} for netuid ${netuid}`);
  const raw = await res.json();
  if (!Array.isArray(raw.neurons) || raw.neurons.length === 0) {
    throw new Error(`No neurons returned for netuid ${netuid} — subnet may not exist.`);
  }
  return { snapshot: normalizeSnapshot(raw, `taoswap:${url}`), raw };
}

export async function fetchSubnetList({ fetchImpl = fetch, base = TAOSWAP_BASE } = {}) {
  const res = await fetchImpl(`${base}/v2/subnets/`, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Taoswap subnet list failed: HTTP ${res.status}`);
  return res.json();
}
