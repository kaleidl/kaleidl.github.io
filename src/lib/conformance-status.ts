/**
 * The live conformance status (kaleidl/kaleidl-testsuite#96): the
 * testsuite's contract and fuzz workflows publish their result JSON to
 * the repository's `conformance-contract` / `conformance-fuzz` branches
 * (one commit each, replaced by the next run), and this page reads both
 * at build time — live data with no token anywhere. A failed fetch (an
 * offline build, or a branch that has never been published) yields null
 * so the page can say so instead of failing.
 */

export interface ContractStatus {
  schema: "kaleidl-conformance/1";
  generated_at: string;
  suite?: { version?: string | null; commit?: string | null };
  core?: { rev?: string | null };
  lint?: { profiles: number; status: string };
  realizations?: { profile: string; status: string }[];
  vectors?: {
    profile: string;
    document: string;
    expected: string;
    catalog?: string | null;
    status: string;
  }[];
  manifest?: { status: string };
  isa_parity?: { status: string };
  overall: "pass" | "fail";
  failures?: string[];
}

export interface FuzzStatus {
  schema: "kaleidl-fuzz-status/1";
  generated_at: string;
  suite_commit?: string | null;
  cases: number;
  seed?: number | null;
  identical: number;
  refused_by_all: number;
  divergent: number;
  runtimes: string[];
  modes?: Record<string, boolean>;
  overall: "pass" | "fail";
}

const RAW = "https://raw.githubusercontent.com/kaleidl/kaleidl-testsuite";

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** Validates the contract status JSON; null when it is not that shape. */
export function parseContractStatus(value: unknown): ContractStatus | null {
  if (!isRecord(value)) return null;
  if (value.schema !== "kaleidl-conformance/1") return null;
  if (value.overall !== "pass" && value.overall !== "fail") return null;
  if (typeof value.generated_at !== "string") return null;
  if (value.vectors !== undefined && !Array.isArray(value.vectors)) return null;
  if (value.realizations !== undefined && !Array.isArray(value.realizations)) {
    return null;
  }
  return value as unknown as ContractStatus;
}

/** Validates the fuzz status JSON; null when it is not that shape. */
export function parseFuzzStatus(value: unknown): FuzzStatus | null {
  if (!isRecord(value)) return null;
  if (value.schema !== "kaleidl-fuzz-status/1") return null;
  if (value.overall !== "pass" && value.overall !== "fail") return null;
  if (typeof value.generated_at !== "string") return null;
  if (typeof value.identical !== "number") return null;
  if (!Array.isArray(value.runtimes)) return null;
  return value as unknown as FuzzStatus;
}

async function fetchJson(
  url: string,
  fetchImpl: typeof fetch,
): Promise<unknown | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetchImpl(url, { signal: controller.signal });
    if (!response.ok) return null;
    return (await response.json()) as unknown;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export interface ConformanceStatus {
  contract: ContractStatus | null;
  fuzz: FuzzStatus | null;
}

/** Fetches both published statuses; each is null when unavailable. */
export async function fetchConformanceStatus(
  fetchImpl: typeof fetch = fetch,
): Promise<ConformanceStatus> {
  const [contract, fuzz] = await Promise.all([
    fetchJson(`${RAW}/conformance-contract/contract.json`, fetchImpl),
    fetchJson(`${RAW}/conformance-fuzz/fuzz.json`, fetchImpl),
  ]);
  return {
    contract: parseContractStatus(contract),
    fuzz: parseFuzzStatus(fuzz),
  };
}
