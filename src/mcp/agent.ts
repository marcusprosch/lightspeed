import { McpAgent } from "agents/mcp";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import type { Env } from "../env.ts";
import { registerPingTool } from "./tools/ping.ts";

export class LightspeedMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: "lightspeed-k-series",
    version: "0.0.1",
  });

  async init(): Promise<void> {
    registerPingTool(this.server, this.env);

    // Placeholder that surfaces the configured businesses without hitting
    // Lightspeed. Real `list_businesses` (via OAuth) lands in Phase 3.
    this.server.tool(
      "list_configured_businesses",
      "List the Lightspeed businesses this MCP is wired to (static config, no API call).",
      {},
      async () => ({
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                env: this.env.LIGHTSPEED_ENV,
                businesses: ["lala", "isopi"],
              },
              null,
              2,
            ),
          },
        ],
      }),
    );

    // Keep zod imported so tsc doesn't warn while tools are stubs.
    void z;
  }
}
