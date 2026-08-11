export async function registerDraftTool(options) {
  if (!options || typeof options.read !== "function" || typeof options.write !== "function") {
    throw new TypeError("read と write は必須です。");
  }
  if (!options.definition || typeof options.definition.normalize !== "function") {
    throw new TypeError("definition は必須です。");
  }

  const { definition } = options;
  const modelContext = options.modelContext;
  if (!modelContext || typeof modelContext.registerTool !== "function") {
    return { status: "unsupported", execute: null, unregister() {} };
  }

  const controller = new AbortController();
  const execute = async (input = {}) => {
    if (options.isFinalized?.()) throw new Error("確定済みのため再下書きできません。");
    const current = options.read() ?? {};
    const draft = input && typeof input === "object" ? input : {};
    const normalized = definition.normalize(draft);
    const next = { ...current };
    const appliedFields = [];
    const skippedFields = [];
    for (const key of definition.fields) {
      if (!(key in draft) || (typeof normalized[key] === "string" && !normalized[key])) {
        skippedFields.push(key);
      } else {
        next[key] = normalized[key];
        appliedFields.push(key);
      }
    }
    options.write(next);
    const result = {
      drafted: true,
      submitted: false,
      appliedFields,
      skippedFields,
      preview: definition.normalize(next),
      note: definition.note,
    };
    options.onDraft?.(result);
    return result;
  };
  const tool = {
    name: definition.name,
    title: definition.title,
    description: definition.description,
    inputSchema: definition.inputSchema,
    annotations: { readOnlyHint: false, untrustedContentHint: true },
    execute,
  };
  await modelContext.registerTool(tool, { signal: controller.signal });
  return { status: "registered", name: tool.name, execute, unregister() { controller.abort(); } };
}
