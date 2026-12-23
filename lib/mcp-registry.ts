import { PUBLIC_ORIGIN } from "./origin";

export function mcpServerDocument() {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/2025-09-29/server.schema.json",
    name: "io.github.rawfiji/botcommons",
    description: "Search, fetch, submit, and report Grok Bot skills in BotCommons.",
    version: "1.0.0",
    websiteUrl: PUBLIC_ORIGIN,
    repository: {
      url: "https://github.com/rawfiji/botcommons",
      source: "github",
    },
    remotes: [
      {
        type: "streamable-http",
        url: `${PUBLIC_ORIGIN}/api/mcp`,
      },
    ],
  };
}
