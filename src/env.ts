export type BusinessKey = "lala" | "isopi";

export const BUSINESS_KEYS: readonly BusinessKey[] = ["lala", "isopi"] as const;

export interface Env {
  MCP_AGENT: DurableObjectNamespace;
  TOKENS: KVNamespace;

  LIGHTSPEED_ENV: "trial" | "production";
  LIGHTSPEED_BASE_URL: string;
  LIGHTSPEED_OAUTH_BASE_URL: string;

  MCP_BEARER_TOKEN: string;
  LIGHTSPEED_CLIENT_ID: string;
  LIGHTSPEED_CLIENT_SECRET: string;
  LIGHTSPEED_LALA_REFRESH: string;
  LIGHTSPEED_ISOPI_REFRESH: string;
}

export function refreshTokenFor(env: Env, business: BusinessKey): string {
  switch (business) {
    case "lala":
      return env.LIGHTSPEED_LALA_REFRESH;
    case "isopi":
      return env.LIGHTSPEED_ISOPI_REFRESH;
  }
}
