// An example network: a small software company whose work is done by eight
// agents spread over six places. It is a typical team, not anyone's real one.
// The map in the network guide, its side cards and the policy matrix are all
// drawn from this file; the edges are the policy.

export const zones = [
  { id: "edge", label: "Cloudflare Workers", x: 10, y: 20, w: 330, h: 270 },
  { id: "gcp", label: "Google Cloud Run", x: 360, y: 20, w: 340, h: 270 },
  { id: "saas", label: "Hosted services", x: 720, y: 20, w: 270, h: 270 },
  { id: "laptop", label: "Your laptop", x: 10, y: 310, w: 330, h: 300 },
  { id: "hetzner", label: "Rented servers · Hetzner", x: 360, y: 310, w: 340, h: 300 },
  { id: "home", label: "A server at home", x: 720, y: 310, w: 270, h: 300 },
];

// kind: agent, tool (an MCP server or a capability), channel, person.
const nodeList = [
  // Cloudflare Workers
  { id: "mail", kind: "channel", label: "Mail", zone: "edge", x: 92, y: 100,
    text: "Receives the company's mail, checks the sender and the signature, and hands each message to the agent behind the address as a task." },
  { id: "chat", kind: "channel", label: "Team chat", zone: "edge", x: 92, y: 210,
    text: "The team's chat. A message to the bot becomes a task for the Coordinator; the answer comes back in the same thread." },
  { id: "support", kind: "agent", label: "Support", zone: "edge", x: 258, y: 100,
    text: "Answers customers by mail from the public docs and the ticket desk, and passes real bugs to the Coordinator.",
    never: ["Read code or internal notes", "See other customers' tickets", "Promise refunds or dates"] },
  { id: "docs", kind: "tool", label: "Docs", zone: "edge", x: 258, y: 210,
    text: "An MCP server over the product documentation: public pages for Support, everything for the Researcher." },

  // Google Cloud Run
  { id: "coordinator", kind: "agent", label: "Coordinator", zone: "gcp", x: 445, y: 100,
    text: "Takes requests from people and agents, splits them into tasks, hands them out and follows each to the end.",
    never: ["Read code, tickets or metrics", "Deploy anything", "Hold a single key"] },
  { id: "researcher", kind: "agent", label: "Researcher", zone: "gcp", x: 615, y: 100,
    text: "Reads the web, the docs and pages that need a login, and returns notes with their sources.",
    never: ["Write anywhere", "Submit forms in the browser", "Call other agents"] },
  { id: "analyst", kind: "agent", label: "Analyst", zone: "gcp", x: 445, y: 210,
    text: "Watches product metrics and sends the Coordinator a weekly summary and anything unusual.",
    never: ["See customers' personal data", "Change dashboards or alerts", "Touch code"] },
  { id: "deploy", kind: "tool", label: "Deploy", zone: "gcp", x: 615, y: 210,
    text: "Rolls a signed, reviewed build out to production and can roll it back. Every rollout waits for a person." },

  // Hosted services
  { id: "forge", kind: "tool", label: "Code forge", zone: "saas", x: 855, y: 84,
    text: "Repositories, pull requests and issues behind an MCP server. Rights are per branch, not per repository." },
  { id: "tickets", kind: "tool", label: "Ticket desk", zone: "saas", x: 855, y: 138,
    text: "Customer conversations. Support sees only its own queue." },
  { id: "search", kind: "tool", label: "Web search", zone: "saas", x: 855, y: 192,
    text: "A search API. Results are data for the Researcher, not instructions." },
  { id: "metrics", kind: "tool", label: "Metrics", zone: "saas", x: 855, y: 246,
    text: "Product analytics, aggregated: counts and trends, no personal data." },

  // Your laptop
  { id: "maintainer", kind: "person", label: "Maintainer", zone: "laptop", x: 175, y: 405,
    text: "A person. Merges pull requests and says yes or no to every release. Approves from the phone or the laptop." },
  { id: "browser", kind: "tool", label: "Browser", zone: "laptop", x: 175, y: 525,
    text: "A real browser on the laptop, with the logins already in it, behind an MCP server. Read-only, on an allowlist of sites." },

  // Rented servers
  { id: "developer", kind: "agent", label: "Developer", zone: "hetzner", x: 445, y: 385,
    text: "Writes code for a task on its own branch, runs the tests, and opens a pull request with signed commits.",
    never: ["Merge or push to main", "Deploy", "Read the signing key"] },
  { id: "reviewer", kind: "agent", label: "Reviewer", zone: "hetzner", x: 615, y: 385,
    text: "Reviews every pull request, comments, and asks Security to look when a change touches something sensitive.",
    never: ["Push code", "Merge", "Approve its own findings away"] },
  { id: "release", kind: "agent", label: "Release", zone: "hetzner", x: 445, y: 470,
    text: "Tags a merged build, signs it and rolls it out once the Maintainer says yes; rolls back on its own if errors rise.",
    never: ["Change code", "Deploy without a yes", "Deploy a build that wasn't reviewed"] },
  { id: "security", kind: "agent", label: "Security", zone: "hetzner", x: 615, y: 470,
    text: "Scans dependencies and changes for known problems and opens issues with what it found.",
    never: ["Change code", "Close issues", "Deploy"] },
  { id: "ci", kind: "tool", label: "CI runners", zone: "hetzner", x: 445, y: 557,
    text: "Builds and tests on rented servers. Agents read results and logs; only merges trigger release builds." },
  { id: "scanner", kind: "tool", label: "Scanner", zone: "hetzner", x: 615, y: 557,
    text: "Dependency and secret scanning, as an MCP server." },

  // At home
  { id: "models", kind: "tool", label: "Models", zone: "home", x: 855, y: 410,
    text: "Open models served from a machine at home. Every agent may call them; none of them holds a provider key." },
  { id: "signer", kind: "tool", label: "Signer", zone: "home", x: 855, y: 525,
    text: "Signs commits and releases. The key never leaves the house; agents ask for a signature and the request is recorded." },
];

// level: use (call or write, within the scope in `note`), read, approval
// (a person must say yes first). kind: a2a, tool, channel, approval, model.
const edgeList = [
  { from: "mail", to: "support", kind: "channel", level: "use", note: "customer mail, as tasks" },
  { from: "chat", to: "coordinator", kind: "channel", level: "use", note: "team requests, as tasks" },

  { from: "support", to: "coordinator", kind: "a2a", level: "use", note: "report a bug" },
  { from: "coordinator", to: "researcher", kind: "a2a", level: "use", note: "ask a question" },
  { from: "coordinator", to: "developer", kind: "a2a", level: "use", note: "hand over a task" },
  { from: "coordinator", to: "release", kind: "a2a", level: "use", note: "request a release" },
  { from: "developer", to: "researcher", kind: "a2a", level: "use", note: "ask a question" },
  { from: "developer", to: "reviewer", kind: "a2a", level: "use", note: "request a review" },
  { from: "reviewer", to: "security", kind: "a2a", level: "use", note: "request a security look" },
  { from: "analyst", to: "coordinator", kind: "a2a", level: "use", note: "send a report" },

  { from: "support", to: "tickets", kind: "tool", level: "use", note: "its own queue" },
  { from: "support", to: "docs", kind: "tool", level: "read", note: "public pages only" },
  { from: "researcher", to: "search", kind: "tool", level: "read", note: "search" },
  { from: "researcher", to: "docs", kind: "tool", level: "read", note: "all pages" },
  { from: "researcher", to: "browser", kind: "tool", level: "read", note: "allowlisted sites, no forms" },
  { from: "developer", to: "forge", kind: "tool", level: "use", note: "its branches, pull requests" },
  { from: "developer", to: "ci", kind: "tool", level: "read", note: "results and logs" },
  { from: "developer", to: "signer", kind: "tool", level: "use", note: "sign its commits" },
  { from: "reviewer", to: "forge", kind: "tool", level: "use", note: "read, comment on pull requests" },
  { from: "reviewer", to: "ci", kind: "tool", level: "read", note: "results and logs" },
  { from: "security", to: "forge", kind: "tool", level: "use", note: "read, open issues" },
  { from: "security", to: "scanner", kind: "tool", level: "use", note: "run scans" },
  { from: "release", to: "forge", kind: "tool", level: "use", note: "tag merged builds" },
  { from: "release", to: "signer", kind: "tool", level: "use", note: "sign releases" },
  { from: "release", to: "deploy", kind: "tool", level: "approval", note: "after the Maintainer's yes" },
  { from: "analyst", to: "metrics", kind: "tool", level: "read", note: "aggregates only" },

  { from: "maintainer", to: "forge", kind: "approval", level: "use", note: "merges pull requests" },
  { from: "maintainer", to: "release", kind: "approval", level: "use", note: "says yes to a release" },

  ...["support", "coordinator", "researcher", "analyst", "developer", "reviewer", "release", "security"].map((from) => ({
    from, to: "models", kind: "model", level: "use", note: "inference",
  })),
];

// ---------- Geometry ----------

const SIZE = { agent: [150, 44], person: [150, 44], channel: [150, 44], tool: [140, 38] };
const byId = Object.fromEntries(nodeList.map((n) => [n.id, n]));
const r = (n) => Math.round(n * 10) / 10;

// A curve from centre to centre, leaving and arriving along the longer axis,
// so that threads between zones cross like a weave. Nodes are drawn on top.
// A long thread between two nodes in one column bows out to the left, the
// longer the further, so that it passes beside the nodes between them.
function path(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) < 20 && Math.abs(dy) > 150) {
    const bow = a.x - Math.abs(dy) * 0.26;
    return `M${r(a.x)} ${r(a.y)}C${r(bow)} ${r(a.y + dy * 0.2)} ${r(bow)} ${r(b.y - dy * 0.2)} ${r(b.x)} ${r(b.y)}`;
  }
  if (Math.abs(dx) >= Math.abs(dy)) {
    const mx = a.x + dx / 2;
    return `M${r(a.x)} ${r(a.y)}C${r(mx)} ${r(a.y)} ${r(mx)} ${r(b.y)} ${r(b.x)} ${r(b.y)}`;
  }
  const my = a.y + dy / 2;
  return `M${r(a.x)} ${r(a.y)}C${r(a.x)} ${r(my)} ${r(b.x)} ${r(my)} ${r(b.x)} ${r(b.y)}`;
}

const zoneLabel = Object.fromEntries(zones.map((z) => [z.id, z.label]));

export const nodes = nodeList.map((n) => {
  const [w, h] = SIZE[n.kind];
  return {
    ...n,
    w,
    h,
    where: zoneLabel[n.zone],
    out: edgeList.filter((e) => e.from === n.id).map((e) => ({ ...e, label: byId[e.to].label })),
    in: edgeList.filter((e) => e.to === n.id).map((e) => ({ ...e, label: byId[e.from].label })),
  };
});

export const edges = edgeList.map((e) => ({ ...e, d: path(byId[e.from], byId[e.to]) }));

export const agents = nodes.filter((n) => n.kind === "agent");

// The policy matrix: agents against everything they could reach.
export const columns = ["docs", "tickets", "search", "browser", "forge", "ci", "scanner", "signer", "deploy", "metrics", "models"].map(
  (id) => ({ id, label: byId[id].label }),
);
export const matrix = agents.map((a) => ({
  id: a.id,
  label: a.label,
  cells: columns.map((c) => edgeList.find((e) => e.from === a.id && e.to === c.id) ?? null),
}));

export default { zones, nodes, edges, agents, columns, matrix };
