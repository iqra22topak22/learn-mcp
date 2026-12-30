import { exports } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";

it("responds using the configured Worker binding", async () => {
  const response = await exports.default.fetch("https://example.com/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: { name: "greet", arguments: { name: "World" } },
    }),
  });
  expect(response.status).toBe(200);
});

async function callTool(name: string, args: Record<string, unknown>) {
  const response = await exports.default.fetch("https://example.com/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: { name, arguments: args },
    }),
  });
  return response.text();
}

it("get_time with no timezone defaults to UTC", async () => {
  const text = await callTool("get_time", {});
  expect(text).toContain("UTC");
});

it("get_time with Asia/Karachi returns a time", async () => {
  const text = await callTool("get_time", { timezone: "Asia/Karachi" });
  expect(text).toContain("Asia/Karachi");
});

it("get_time with invalid timezone returns a friendly error", async () => {
  const text = await callTool("get_time", { timezone: "Not/AZone" });
  expect(text).toContain("Invalid timezone");
});

it("keeps state separate across 20 concurrent greet requests", async () => {
  const names = Array.from({ length: 20 }, (_, i) => `User${i}`);
  const responses = await Promise.all(
    names.map((name) =>
      exports.default.fetch("https://example.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: name,
          method: "tools/call",
          params: { name: "greet", arguments: { name } },
        }),
      }),
    ),
  );
  const texts = await Promise.all(responses.map((r) => r.text()));
  for (let i = 0; i < 20; i++) {
    expect(texts[i]).toContain(names[i]);
  }
});