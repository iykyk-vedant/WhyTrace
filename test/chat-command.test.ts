import assert from "node:assert/strict";
import { test } from "node:test";
import { chatCommand } from "../src/lib/chat-command.js";

test("commands show help and count without sending anything to the model", () => {
  assert.match(chatCommand("/help", 0) ?? "", /\/status/);
  assert.equal(chatCommand("/status", 4), "4 messages in this session (excluding system prompt).");
  assert.equal(chatCommand("Why use PostgreSQL?", 4), undefined);
});
