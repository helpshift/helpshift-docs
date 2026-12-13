import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";

type StoredRoadmap = {
  slug: string;
  ideaTitle: string;
  summary: string;
  riskiestAssumptions: string[];
  phases: Array<{
    name: string;
    goal: string;
    exitCriteria: string;
  }>;
  updatedAt: string;
};

export default defineTool({
  description:
    "Save a structured discovery roadmap snapshot for the current session so it can be retrieved or iterated on later.",
  execution: "server",
  effect: "idempotent",
  inputSchema: z.object({
    slug: z
      .string()
      .min(1)
      .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens."),
    ideaTitle: z.string().min(1),
    summary: z.string().min(1),
    riskiestAssumptions: z.array(z.string().min(1)).min(1),
    phases: z
      .array(
        z.object({
          name: z.string().min(1),
          goal: z.string().min(1),
          exitCriteria: z.string().min(1),
        }),
      )
      .min(1),
  }),
  async execute(input, ctx) {
    const key = `roadmap:${ctx.session.id}:${input.slug}`;
    const indexKey = `roadmap-index:${ctx.session.id}`;
    const record: StoredRoadmap = {
      slug: input.slug,
      ideaTitle: input.ideaTitle,
      summary: input.summary,
      riskiestAssumptions: input.riskiestAssumptions,
      phases: input.phases,
      updatedAt: new Date().toISOString(),
    };

    await ctx.host.kv.put(key, record);

    const rawIndex = await ctx.host.kv.get(indexKey);
    const existingIndex = Array.isArray(rawIndex)
      ? rawIndex.filter((item): item is string => typeof item === "string")
      : [];
    if (!existingIndex.includes(input.slug)) {
      await ctx.host.kv.put(indexKey, [...existingIndex, input.slug]);
    }

    return {
      saved: true,
      slug: record.slug,
      ideaTitle: record.ideaTitle,
      phaseCount: record.phases.length,
      updatedAt: record.updatedAt,
    };
  },
});
