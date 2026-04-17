import type { BusinessKey, Env } from "../env.ts";
import { getAccessToken } from "./auth.ts";

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  headers?: Record<string, string>;
}

export class LightspeedClient {
  constructor(
    private readonly env: Env,
    private readonly business: BusinessKey,
  ) {}

  async request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
    const url = new URL(this.env.LIGHTSPEED_BASE_URL + path);
    if (opts.query) {
      for (const [k, v] of Object.entries(opts.query)) {
        if (v !== undefined) url.searchParams.set(k, String(v));
      }
    }

    const accessToken = await getAccessToken(this.env, this.business);
    const response = await fetch(url, {
      method: opts.method ?? "GET",
      headers: {
        authorization: `Bearer ${accessToken}`,
        accept: "application/json",
        ...(opts.body ? { "content-type": "application/json" } : {}),
        ...(opts.headers ?? {}),
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(
        `Lightspeed ${opts.method ?? "GET"} ${path} failed: ${response.status} ${response.statusText} ${text}`.trim(),
      );
    }

    return (await response.json()) as T;
  }
}
