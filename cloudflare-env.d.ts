// Minimal ambient types for the Cloudflare bindings this project touches.
//
// `@cloudflare/workers-types` is deliberately not installed: it redeclares
// Request/Response/Headers globally in a shape that is incompatible with
// lib.dom, which both the React code and vinext's handler rely on. Declaring
// only the surface we actually call keeps `tsc` honest without that conflict.

/** Bindings declared in `.openai/hosting.json`. `DB` is absent while `d1` is null. */
interface SiteBindings {
  ASSETS: { fetch(request: Request): Promise<Response> };
  DB?: import("drizzle-orm/d1").AnyD1Database;
}

declare module "cloudflare:workers" {
  export const env: SiteBindings;
}
