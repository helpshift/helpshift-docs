import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description:
    "Produces a complete discovery roadmap for an idea and saves a structured snapshot.",
  async test(t) {
    await t.send(
      "Create a complete discovery roadmap for an AI-assisted customer feedback triage tool for B2B product teams.",
    );
    t.succeeded();
    t.calledTool("save_roadmap");
    t.check(t.reply, includes(/assumption|hypothesis/i));
    t.check(t.reply, includes(/phase|milestone/i));
    t.check(t.reply, includes(/metric|go|pivot|kill/i));
  },
});
