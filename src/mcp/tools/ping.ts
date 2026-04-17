import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import type { Env } from "../../env.ts";

export function registerPingTool(server: McpServer, env: Env): void {
  server.tool(
    "ping",
    "Smoke-test tool. Returns 'pong' and the current Lightspeed environment.",
    {},
    async () => ({
      content: [
        {
          type: "text",
          text: `pong (lightspeed=${env.LIGHTSPEED_ENV})`,
        },
      ],
    }),
  );
}
