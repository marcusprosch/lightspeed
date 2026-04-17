import type { Env } from "./env.ts";
import { isAuthorized } from "./auth.ts";
import { LightspeedMcpAgent } from "./mcp/agent.ts";

export { LightspeedMcpAgent };

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/" || url.pathname === "/health") {
      return new Response(
        JSON.stringify({
          name: "lightspeed-mcp",
          env: env.LIGHTSPEED_ENV,
          ok: true,
        }),
        { headers: { "content-type": "application/json" } },
      );
    }

    const isMcpPath =
      url.pathname === "/mcp" ||
      url.pathname.startsWith("/mcp/") ||
      url.pathname === "/sse" ||
      url.pathname.startsWith("/sse/");

    if (!isMcpPath) {
      return new Response("Not Found", { status: 404 });
    }

    if (!isAuthorized(request, env)) {
      return new Response("Unauthorized", {
        status: 401,
        headers: { "www-authenticate": 'Bearer realm="lightspeed-mcp"' },
      });
    }

    if (url.pathname === "/sse" || url.pathname.startsWith("/sse/")) {
      return LightspeedMcpAgent.serveSSE("/sse").fetch(request, env, ctx);
    }

    return LightspeedMcpAgent.serve("/mcp").fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
