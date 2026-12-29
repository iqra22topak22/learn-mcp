import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer(): McpServer {
  const server = new McpServer({
    name: "learn-mcp-step-01",
    version: "1.0.0",
  });

  server.registerTool(
    "greet",
    {
      title: "Greet",
      description: "Return a friendly greeting for the given name.",
      inputSchema: {
        name: z.string().describe("The name to greet"),
      },
    },
    async ({ name }) => ({
      content: [{ type: "text", text: `Hello, ${name}!` }],
    }),
  );

  server.registerTool(
    "get_time",
    {
      title: "Get Time",
      description: "Return the current time, optionally for a given IANA timezone.",
      inputSchema: {
        timezone: z
          .string()
          .optional()
          .describe("IANA timezone, e.g. Asia/Karachi. Defaults to UTC."),
      },
    },
    async ({ timezone }) => {
      const tz = timezone ?? "UTC";
      let now: string;
      try {
        new Intl.DateTimeFormat("en-US", { timeZone: tz });
        now = new Date().toLocaleString("en-US", { timeZone: tz });
      } catch {
        return {
          content: [
            {
              type: "text",
              text: `Invalid timezone "${tz}". Please provide a valid IANA timezone (e.g. "Asia/Karachi").`,
            },
          ],
          isError: true,
        };
      }
      return {
        content: [{ type: "text", text: `The current time in ${tz} is ${now}.` }],
      };
    },
  );

  return server;
}

const handler = createMcpHandler(createServer, { route: "/mcp" });

export default {
  fetch(request: Request, env: unknown, ctx: ExecutionContext) {
    return handler(request, env, ctx);
  },
} satisfies ExportedHandler;