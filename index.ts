/**
 * agent-models — OpenClaw plugin
 *
 * Registers GET /v1/models on the OpenClaw gateway.
 * Returns all configured agents in OpenAI models list format so that
 * OpenAI-compatible clients (e.g. ClawTalk) can discover available agents.
 *
 * Response shape:
 *   { "object": "list", "data": [{ "id": "openclaw:<agentId>", "object": "model", ... }] }
 */

import type { IncomingMessage, ServerResponse } from "http";

export default function register(api: any) {
  api.registerHttpRoute({
    path: "/v1/models",
    auth: "gateway",
    match: "exact",
    handler: async (req: IncomingMessage, res: ServerResponse) => {
      // Only handle GET
      if (req.method !== "GET") {
        res.statusCode = 405;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ error: { message: "Method not allowed", type: "invalid_request_error" } }));
        return true;
      }

      // Read agent list from live config — always reflects current openclaw.json
      const cfg = api.config;
      const agentList: Array<{ id: string }> = cfg?.agents?.list ?? [{ id: "main" }];
      const now = Math.floor(Date.now() / 1000);

      const data = agentList.map((agent: { id: string }) => ({
        id: `openclaw:${agent.id}`,
        object: "model",
        created: now,
        owned_by: "openclaw",
      }));

      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ object: "list", data }));
      return true;
    },
  });
}
