import { test } from "node:test";
import assert from "node:assert/strict";
import { mountSidebar, workspaces, group, agent } from "./harness.js";

const state = (collapsed = false) => ({
  workspaces: workspaces(
    { id: "w", title: "Work", group: "gW" },
    { id: "b", title: "Work/Backend", group: "gB" },
    { id: "b1", title: "one", group: "gB", agents: [agent("working")] },
    { id: "b2", title: "two", group: "gB", agents: [agent("working")] },
    { id: "b3", title: "three", group: "gB", agents: [agent("needs_input")] },
    { id: "b4", title: "four", group: "gB", agents: [agent("idle")] },
    { id: "x", title: "loose", agents: [agent("working")] },
  ),
  groups: [group("gW", "Work", "w", { collapsed }), group("gB", "Work/Backend", "b")],
});

test("off by default: headers show no counts", () => {
  const sb = mountSidebar(state());
  assert.ok(!/running|waiting/.test(sb.row("Work").text), sb.row("Work").text);
});

test("groupActivity sums up running and waiting workspaces over the whole subtree, collapsed too", () => {
  for (const collapsed of [false, true]) {
    const sb = mountSidebar(state(collapsed), { groupActivity: true });
    const text = sb.row("Work").text;
    assert.ok(text.includes("2 running") && text.includes("1 waiting"), text);
  }
  const sb = mountSidebar(state(), { groupActivity: true });
  assert.ok(sb.row("Backend").text.includes("2 running"));
});

test("a quiet group shows no summary", () => {
  const sb = mountSidebar({
    workspaces: workspaces({ id: "g", title: "Quiet", group: "gQ" }, { id: "g1", title: "idle", group: "gQ", agents: [agent("idle")] }),
    groups: [group("gQ", "Quiet", "g")],
  }, { groupActivity: true });
  assert.ok(!/running|waiting/.test(sb.row("Quiet").text));
});
