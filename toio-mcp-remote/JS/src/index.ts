import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
//import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import express from "express";
import { toolDefinitions } from "./tools.js";

const server = new McpServer({
  name: "toio-mcp",
  version: "1.0.0",
});

for (const tool of toolDefinitions) {
  server.tool(tool.name, tool.description, tool.schema, async (args) => {
    const text = await tool.execute(args);
    return { content: [{ type: "text", text }] };
  });
}

/*
const transport = new StdioServerTransport();
await server.connect(transport);
*/
const app = express();
const port = 8787;
let transport: SSEServerTransport | null = null;

app.get("/sse", async (_, res) => {
  console.log("Received connection");
  transport = new SSEServerTransport("/message", res);
  await server.connect(transport);
});

app.post("/message", async (req, res) => {
  console.log("Received message");
  transport?.handlePostMessage(req, res);
});

app.listen(port, () => {
  console.log("Remote MCP server listening on port", port);
});  