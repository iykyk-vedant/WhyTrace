import { strict as assert } from "node:assert";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { runDecisionTool } from "../src/lib/decisions.js";

let directory: string;
let path: string;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "0g-decisions-"));
  path = join(directory, "decisions.jsonl");
});
afterEach(() => rmSync(directory, { recursive: true, force: true }));

const call = (name: string, args: unknown) => runDecisionTool(name, JSON.stringify(args), path);

describe("coding decision journal tools", () => {
  it("stores a decision with its reason and timestamp, and can list it", () => {
    const result = call("record_decision", {
      project: "Memory agent",
      decision: "Use JSONL",
      reason: "Append-only history is easy to audit",
    });
    assert.ok(result.ok);
    if (!result.ok) return;
    assert.equal(result.entries.length, 1);
    const entry = result.entries[0];
    assert.equal(entry.project, "Memory agent");
    assert.equal(entry.decision, "Use JSONL");
    assert.equal(entry.reason, "Append-only history is easy to audit");
    assert.ok(Number.isFinite(Date.parse(entry.timestamp)));
    assert.deepEqual(JSON.parse(readFileSync(path, "utf8").trim()), entry);
    assert.deepEqual(call("list_decisions", {}), { ok: true, entries: [entry] });
  });

  it("searches all three fields case-insensitively and returns only matches", () => {
    call("record_decision", { project: "API", decision: "Prefer SSE", reason: "Streaming" });
    call("record_decision", { project: "App", decision: "Use SQLite", reason: "Offline first" });
    assert.ok(existsSync(path));
    for (const query of ["api", "sse", "STREAMING"]) {
      const found = call("search_decisions", { query });
      assert.ok(found.ok);
      if (found.ok) assert.equal(found.entries[0]?.decision, "Prefer SSE");
    }
    assert.deepEqual(call("search_decisions", { query: "unknown" }), { ok: true, entries: [] });
  });

  it("returns newest entries first with a bounded response", () => {
    for (let n = 0; n < 12; n++) {
      assert.ok(call("record_decision", { project: "Agent", decision: String(n), reason: "Test" }).ok);
    }
    const result = call("list_decisions", {});
    assert.ok(result.ok);
    if (result.ok) {
      assert.equal(result.entries.length, 10);
      assert.equal(result.entries[0]?.decision, "11");
      assert.equal(result.entries[9]?.decision, "2");
    }
  });

  it("rejects malformed or unexpected model arguments without writing anything", () => {
    for (const raw of ["not JSON", "null", "[]", '{}', '{"project":1}', '{"project":"x","decision":" ","reason":"r"}', '{"project":"x","decision":"y","reason":"r","path":"other.jsonl"}']) {
      assert.equal(runDecisionTool("record_decision", raw, path).ok, false);
    }
    assert.equal(call("search_decisions", { query: " " }).ok, false);
    assert.equal(call("unknown", {}).ok, false);
    assert.equal(existsSync(path), false);
  });

  it("avoids overwriting a corrupt journal", () => {
    writeFileSync(path, "corrupted line\n");
    assert.equal(call("list_decisions", {}).ok, false);
    assert.equal(call("record_decision", { project: "x", decision: "y", reason: "z" }).ok, false);
    assert.equal(readFileSync(path, "utf8"), "corrupted line\n");
  });
});
