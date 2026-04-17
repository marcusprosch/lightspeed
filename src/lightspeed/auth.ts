import type { BusinessKey, Env } from "../env.ts";
import { refreshTokenFor } from "../env.ts";
import { TokenResponseSchema, type TokenResponse } from "./types.ts";

const TOKEN_PATH = "/oauth2/token";
const EXPIRY_SAFETY_SECONDS = 60;

interface CachedToken {
  access_token: string;
  expires_at: number; // unix seconds
}

function cacheKey(business: BusinessKey): string {
  return `access_token:${business}`;
}

export async function getAccessToken(env: Env, business: BusinessKey): Promise<string> {
  const cached = await env.TOKENS.get<CachedToken>(cacheKey(business), "json");
  const now = Math.floor(Date.now() / 1000);
  if (cached && cached.expires_at - EXPIRY_SAFETY_SECONDS > now) {
    return cached.access_token;
  }
  const fresh = await refreshAccessToken(env, business);
  return fresh.access_token;
}

export async function refreshAccessToken(
  env: Env,
  business: BusinessKey,
): Promise<TokenResponse> {
  const refreshToken = refreshTokenFor(env, business);
  if (!refreshToken) {
    throw new Error(`No refresh token configured for business '${business}'.`);
  }

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });

  const basic = btoa(`${env.LIGHTSPEED_CLIENT_ID}:${env.LIGHTSPEED_CLIENT_SECRET}`);

  const response = await fetch(`${env.LIGHTSPEED_OAUTH_BASE_URL}${TOKEN_PATH}`, {
    method: "POST",
    headers: {
      authorization: `Basic ${basic}`,
      "content-type": "application/x-www-form-urlencoded",
      accept: "application/json",
    },
    body,
  });

  if (!response.ok) {
    throw new Error(
      `Lightspeed token refresh for '${business}' failed: ${response.status} ${response.statusText}`,
    );
  }

  const parsed = TokenResponseSchema.parse(await response.json());
  const expires_at = Math.floor(Date.now() / 1000) + parsed.expires_in;

  await env.TOKENS.put(
    cacheKey(business),
    JSON.stringify({ access_token: parsed.access_token, expires_at }),
    { expirationTtl: Math.max(parsed.expires_in, 60) },
  );

  return parsed;
}
