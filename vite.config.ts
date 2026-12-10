import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// `base` only matters for `vite build` here: it's baked into the built
// index.html's asset URLs (/app/8510/assets/...), which is what the browser
// needs since it requests absolute URLs. Those get served by `scripts/serve.py`
// (see package.json's "demo" script), a dumb static file server that serves
// dist/ files by their literal path with no base-matching logic, and sends
// Cache-Control: no-store on everything — without that, this workshop's
// CloudFront distribution caches index.html (and the hashed JS it
// references) at the edge, so a later rebuild silently keeps serving the
// old bundle through $WORKSHOP_URL even though 127.0.0.1:8510 shows the new
// one. This is exactly what's needed behind the workshop nginx proxy at
// $WORKSHOP_URL/app/8510/,
// which strips the /app/8510/ prefix before forwarding (so the backend must
// NOT also expect that prefix, unlike Vite's own dev server / preview, which
// both enforce base-prefixed routing and 404/redirect once the proxy strips
// it — that mismatch is why `vite dev` through this proxy showed a blank
// page). For local-only work, `npm run dev` still runs a normal dev server
// at 127.0.0.1:8510/ with no base path, unaffected by this.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 8510,
    strictPort: true,
    allowedHosts: true,
  },
  base: command === "build" ? "/app/8510/" : "/",
}));
