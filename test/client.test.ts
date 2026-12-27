// Offline: a fake fetch catches the request, so nothing leaves your machine.
import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import { Agent, MockAgent } from "undici";
import { BASE_URL, DEFAULT_SOURCE_ID, MODEL, SOURCE_HEADER, createClient, loadConfig } from "../src/lib/client.js";

describe("client", () => {
  it("agent.config.json keeps the campaign source id", () => {
    assert.equal(loadConfig().sourceId, DEFAULT_SOURCE_ID);
  });

  it("sends X-0G-Source-Id from agent.config.json on every request", async () => {
    const seen: { url: string; headers: Headers }[] = [];
    const fakeFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      seen.push({ url: String(input instanceof Request ? input.url : input), headers: new Headers(init?.headers) });
      const body = {
        id: "test",
        object: "chat.completion",
        created: 0,
        model: MODEL,
        choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: "ok" } }],
      };
      return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
    }) as typeof fetch;

    const client = createClient(
      { name: "Comet", systemPrompt: "", sourceId: "advent-of-0g" },
      { apiKey: "test-key-not-real", fetch: fakeFetch, maxRetries: 0 },
    );
    await client.chat.completions.create({ model: MODEL, messages: [{ role: "user", content: "hi" }] });
    await client.chat.completions.create({ model: MODEL, messages: [{ role: "user", content: "again" }] });

    assert.equal(seen.length, 2);
    for (const req of seen) {
      assert.equal(req.url, `${BASE_URL}/chat/completions`);
      assert.equal(req.headers.get(SOURCE_HEADER), "advent-of-0g");
    }
  });
});

it("configures a dedicated HTTP transport for long requests without enabling retries", () => {
  const client = createClient(loadConfig(), { apiKey: "test-key-not-real", timeoutMs: 600_000, maxRetries: 0 });
  assert.equal(client.timeout, 600_000);
  assert.equal(client.maxRetries, 0);
  assert.ok(client.fetchOptions?.dispatcher instanceof Agent, "long calls must not use the default five-minute transport timeout");
});


it("uses the matching Undici fetch with an offline dispatcher and preserves the campaign header", async () => {
  const mock = new MockAgent();
  mock.disableNetConnect();
  try {
    const pool = mock.get("https://router-api.0g.ai");
    pool.intercept({
      path: "/v1/chat/completions",
      method: "POST",
      headers: { "x-0g-source-id": "advent-of-0g" },
    }).reply(200, {
      id: "test",
      object: "chat.completion",
      created: 0,
      model: MODEL,
      choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: "ok" } }],
    }, { headers: { "content-type": "application/json" } });

    const client = createClient(loadConfig(), { apiKey: "test-key-not-real", timeoutMs: 600_000, maxRetries: 0 });
    client.fetchOptions = { dispatcher: mock };
    const result = await client.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: "offline test" }],
    });
    assert.equal(result.choices[0].message.content, "ok");
    mock.assertNoPendingInterceptors();
  } finally {
    await mock.close();
  }
});
