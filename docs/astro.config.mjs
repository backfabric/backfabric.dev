import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

const guide = page => ({ [`/${page}`]: `/guide/${page}/` });

export default defineConfig({
  site: "https://backfabric.dev",
  base: "/docs",
  outDir: "../_site/docs",
  trailingSlash: "always",
  // The field guide used to be here.
  redirects: Object.assign({ "/guides/laptop": "/docs/guides/joining/" }, ...["brief", "review", "decision", "architecture"].map(guide)),
  integrations: [starlight({
    title: "Backfabric",
    favicon: "/favicon.svg",
    logo: { src: "../src/assets/favicon.svg" },
    customCss: ["./src/styles/theme.css"],
    social: [{ icon: "github", label: "GitHub", href: "https://github.com/backfabric/pulumi-agent-network" }],
    components: { SiteTitle: "./src/SiteTitle.astro" },
    sidebar: [
      { label: "Start", items: ["index", "start/quick-start", "start/requirements"] },
      { label: "Concepts", items: ["concepts/participants", "concepts/permissions"] },
      {
        label: "Guides",
        items: ["guides/postgresql", "guides/entrance", "guides/models", "guides/tools", "guides/connector", "guides/large-files", "guides/joining", "guides/own-program"],
      },
      { label: "Reference", items: ["reference/network", "reference/modules", "reference/settings", "reference/agent-image"] },
      { label: "Upgrading", items: ["upgrading"] },
    ],
  })],
});
