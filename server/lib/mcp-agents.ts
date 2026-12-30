import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

// Pengganti ringan untuk paket `agents/mcp` yang dipanggil @nuxtjs/mcp-toolkit di Cloudflare:
// server ini tanpa sesi, jadi satu transport per permintaan sudah cukup.
export function createMcpHandler(server: McpServer) {
  return async (request: Request) => {
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })
    await server.connect(transport)
    return transport.handleRequest(request)
  }
}
