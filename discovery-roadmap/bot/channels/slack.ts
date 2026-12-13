import { slackChannel } from "@grok/agent-sdk/channels/slack";

export default slackChannel({
  envPrefix: "DISCOVERY_ROADMAP",
  suggestedPrompts: [
    {
      title: "Build a discovery roadmap",
      message:
        "Create a complete discovery roadmap for an AI-powered onboarding assistant for B2B SaaS teams.",
    },
    {
      title: "Map riskiest assumptions",
      message:
        "Help me identify the riskiest value, usability, feasibility, and viability assumptions for my product idea.",
    },
  ],
});
