export interface ModelContextTestDouble {
  tools: Map<string, Record<string, unknown>>;
  registerTool(
    tool: { name: string; description: string; execute(input?: Record<string, unknown>): Promise<unknown> | unknown; [key: string]: unknown },
    options?: { signal?: AbortSignal },
  ): Promise<void>;
  getTools(): Promise<Record<string, unknown>[]>;
}

export type VerificationCheck = {
  name: string;
  status: "pass" | "fail";
  message?: string;
};

export type SiteVerificationResult = {
  implementation: "node-automated";
  status: "pass" | "fail";
  checks: VerificationCheck[];
  summary: { passed: number; failed: number; total: number };
};

export interface SiteVerificationAdapter {
  register(options: { unsupported: boolean }): Promise<{
    status: "registered" | "unsupported";
    execute?: ((input?: Record<string, unknown>) => Promise<unknown>) | null;
    unregister?(): void;
  }>;
  executeDraft(input?: Record<string, unknown>): Promise<Record<string, unknown>>;
  readSubmitCount(): number;
  isNormalUiUsable(): boolean;
  submit(): { ok: boolean; errors?: string[]; [key: string]: unknown };
  draftInput?: Record<string, unknown>;
  readJapaneseValue?(result?: Record<string, unknown>): unknown;
  expectedJapaneseValue: string;
}

export function createModelContextHarness(): ModelContextTestDouble;
export function normalizeJapaneseText(value: unknown, options?: { maxLength?: number }): string;
export function normalizeJapanesePostalCode(value: unknown, options?: { maxLength?: number }): string;
export function assertJapaneseRoundTrip(actual: unknown, expected: string, message?: string): void;
export function assertDraftOnlyBoundary(options: {
  execute(input?: Record<string, unknown>): Promise<Record<string, unknown>>;
  input?: Record<string, unknown>;
  readSubmitCount?(): number;
}): Promise<Record<string, unknown>>;
export function assertUnsupportedFallback(options: {
  registration: { status?: string; execute?: unknown };
  readUiUsable?(): boolean;
  readWriteCount?(): number;
}): void;
export function assertDoubleSubmitPrevention(options: {
  submit(): { ok: boolean; errors?: string[]; [key: string]: unknown };
  readSubmitCount?(): number;
}): { first: Record<string, unknown>; second: Record<string, unknown> };
export function runSiteVerification(adapter: SiteVerificationAdapter): Promise<SiteVerificationResult>;
