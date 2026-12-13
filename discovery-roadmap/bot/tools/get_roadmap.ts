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
    "Retrieve a previously saved discovery roadmap by slug, or list all saved roadmap slugs in the current session.",
  execution: "server",
  effect: "read",
  inputSchema: z.object({
    slug: z
      .string()
      .min(1)
      .optional()
      .describe("Roadmap slug to fetch. Omit to list saved slugs."),
  }),
  async execute({ slug }, ctx) {
    const indexKey = `roadmap-index:${ctx.session.id}`;
    const rawIndex = await ctx.host.kv.get(indexKey);
    const slugs = Array.isArray(rawIndex)
      ? rawIndex.filter((item): item is string => typeof item === "string")
      : [];

    if (!slug) {
      return { found: true, slugs };
    }

    const key = `roadmap:${ctx.session.id}:${slug}`;
    const roadmap = await ctx.host.kv.get(key);
    if (!roadmap || typeof roadmap !== "object" || Array.isArray(roadmap)) {
      return { found: false, slug, slugs };
    }

    return { found: true, roadmap };
  },
});
