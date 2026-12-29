# Step 01 Notes — Hello World MCP Server

## Deployed MCP Endpoint

https://learn-mcp-step-01.iqramushtaq2029.workers.dev/mcp

## Tools

### greet

- Takes a required `name` string.
- Returns a friendly greeting: `Hello, {name}!`

### get_time

- Takes an optional IANA `timezone` (e.g. `Asia/Karachi`).
- Returns the current time for that timezone.
- Defaults to UTC when no timezone is given.
- Returns a friendly error message if the timezone is invalid.

## Implementation and Test Results

- TypeScript typecheck: passed.
- Vitest tests: all 5 passed.
  - Binding test: responds on `/mcp`.
  - `get_time` with no timezone defaults to UTC.
  - `get_time` with `Asia/Karachi` returns a time.
  - `get_time` with invalid timezone returns a friendly error.
  - 20 concurrent `greet` requests keep state separate (no shared state between requests).
- Build: passed.
- Security review: passed (no API keys, passwords, or tokens in source; no sensitive values in `cloudflare.config.ts`; `.env` and `.dev.vars` are gitignored; no unnecessary permissions or dangerous functionality).
- Deployed to Cloudflare Workers successfully.

## Claude Connector

The Claude connector was connected successfully under Customize → Connectors using the deployed `/mcp` URL. Both tools (`greet` and `get_time`) passed testing in Claude.

## ChatGPT

ChatGPT MCP connection was not tested because my plan is Free.

## What I learned

I learned how to build a remote MCP server on Cloudflare Workers using Streamable HTTP and `createMcpHandler`. The handler is created once at module level, but a fresh `McpServer` is built inside the factory for every request, which keeps the server stateless and safe under concurrent use. I also learned that MCP tools are just functions with typed input schemas, and that the model chooses between tools based on their names and descriptions.

## What was difficult

The hardest part was understanding that nothing about a request may be kept in module scope — if the `McpServer` were created once at module level instead of inside the factory, concurrent requests could share state and return another user's data. I also had to learn that Streamable HTTP requires the `Accept: application/json, text/event-stream` header, and that invalid IANA timezones need explicit try/catch handling so the server returns a friendly error instead of crashing.

## What I will do next

I will review the code one more time, then commit and tag `step-01-done` in GitHub Desktop and push to my fork. After that I will submit the fork URL through the submission form. In the next step I plan to add better tool descriptions so the model picks the right tool more reliably, and then move on to adding resources and prompts.