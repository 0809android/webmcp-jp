export type DraftToolResult = {
  drafted: true;
  submitted: false;
  appliedFields: string[];
  skippedFields: string[];
  preview: Record<string, unknown>;
  note?: string;
};

export type DraftToolDefinition = {
  name: string;
  title?: string;
  description: string;
  fields: readonly string[];
  inputSchema?: Record<string, unknown>;
  note?: string;
  normalize(input?: Record<string, unknown>): Record<string, unknown>;
};

export interface RegisterDraftToolOptions {
  modelContext?: {
    registerTool(tool: Record<string, unknown>, options?: { signal?: AbortSignal }): Promise<void> | void;
  };
  definition: DraftToolDefinition;
  read(): Record<string, unknown>;
  write(values: Record<string, unknown>): void;
  isFinalized?(): boolean;
  onDraft?(result: DraftToolResult): void;
}

export function registerDraftTool(options: RegisterDraftToolOptions): Promise<{
  status: "registered" | "unsupported";
  name?: string;
  execute: ((input?: Record<string, unknown>) => Promise<DraftToolResult>) | null;
  unregister(): void;
}>;
