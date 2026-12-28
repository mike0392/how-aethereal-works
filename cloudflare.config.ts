import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "how-aethereal-works",
    compatibilityDate: "2026-12-08",
    entrypoint: "./worker/index.ts",
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
    env: {
      DB: bindings.d1({
        id: "3f1c02a0-6fc3-4494-bd21-63642e4ba1e1",
      }),
    },
  },
});
