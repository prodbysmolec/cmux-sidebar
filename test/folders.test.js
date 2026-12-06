import { test } from "node:test";
import assert from "node:assert/strict";
import { mountSidebar, workspaces, group } from "./harness.js";

const tree = (descA = "", descB = "") => ({
  workspaces: workspaces(
    { id: "a", title: "Work", group: "gA", description: descA, directory: "/src" },
    { id: "b", title: "Work/Backend", group: "gB", description: descB, directory: "/src" },
    { id: "b1", title: "job", group: "gB", directory: "/src/backend" },
  ),
  groups: [group("gA", "Work", "a"), group("gB", "Work/Backend", "b")],
});

test("+ without a folder keeps cmux's own new_workspace", () => {
  const sb = mountSidebar(tree());
  sb.row("Backend").tapImage("plus");
  assert.deepEqual(sb.take(), [{ method: "workspace.group.new_workspace", params: { group_id: "gB" } }]);
});

test("+ with the group's own folder creates the workspace there", () => {
  const sb = mountSidebar(tree("", "@folder|/src/backend"));
  sb.row("Backend").tapImage("plus");
  assert.deepEqual(sb.take(), [{ method: "workspace.create", params: { group_id: "gB", cwd: "/src/backend", group_placement: "end" } }]);
});

test("a subgroup without a folder inherits its parent's", () => {
  const sb = mountSidebar(tree("@folder|/src/work"));
  sb.row("Backend").menu("New Workspace in Group");
  assert.equal(sb.take()[0].params.cwd, "/src/work");
  assert.ok(sb.row("Backend").menuLabels("Folder").includes("Inherited from parent: /src/work"));
});

test("the Folder menu offers the group's working directories and keeps the rest of the anchor description", () => {
  const sb = mountSidebar(tree("", "note line"));
  const labels = sb.row("Backend").menuLabels("Folder");
  assert.deepEqual(labels, ["No folder", "Use /src", "Use /src/backend", "Remove Folder"]);
  sb.row("Backend").menu("Folder", "Use /src/backend");
  assert.deepEqual(sb.take(), [{ method: "workspace.action", params: { action: "set-description", workspace_id: "b", description: "@folder|/src/backend\nnote line" } }]);
});

test("Remove Folder drops only the folder line", () => {
  const sb = mountSidebar(tree("", "@folder|/src/backend\nnote line"));
  sb.row("Backend").menu("Folder", "Remove Folder");
  assert.deepEqual(sb.take(), [{ method: "workspace.action", params: { action: "set-description", workspace_id: "b", description: "note line" } }]);
});
