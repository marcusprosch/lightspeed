import { z } from "zod";

// Minimal schemas to pin the shape we expect from Lightspeed. Expand as
// we wire up each endpoint in Phase 2+.

export const TokenResponseSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string().optional(),
  token_type: z.string(),
  expires_in: z.number(),
  scope: z.string().optional(),
});
export type TokenResponse = z.infer<typeof TokenResponseSchema>;

export const BusinessLocationSchema = z.object({
  id: z.union([z.string(), z.number()]),
  name: z.string().optional(),
});
export type BusinessLocation = z.infer<typeof BusinessLocationSchema>;

export const BusinessSchema = z.object({
  id: z.union([z.string(), z.number()]),
  name: z.string().optional(),
  businessLocations: z.array(BusinessLocationSchema).optional(),
});
export type Business = z.infer<typeof BusinessSchema>;
