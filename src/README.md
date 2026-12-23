# Christmas Fun MCP server

A local [Model Context Protocol](https://modelcontextprotocol.io/) server for the December 2026 village. It runs over standard input and output. The built-in calendar, puzzles and stories need no account, network access or API key.

## Try it

From the repository root, run

```sh
npm ci
npm run test:mcp
```

The smoke test builds the server, starts it as a child process, checks the catalog, solves the first puzzle and reads the embedded HTML. For a persistent client connection, point your MCP client at `node` with the absolute path to `dist/src/mcp-server.js`. For clients that use an `mcpServers` object, this is an example configuration.

```json
{
  "mcpServers": {
    "christmas-fun": {
      "command": "node",
      "args": ["/absolute/path/to/christmas-fun/dist/src/mcp-server.js"]
    }
  }
}
```

Rebuild with `npm run build:cli` after changing the server, shared logic, stories or app. `npm run mcp` starts the built server in a terminal and waits for a client. Use the direct Node command above for client configuration so npm’s banner stays out of the protocol stream.

## Tools

| Name                    | Input                                                                  | Result                                                                             |
| ----------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `north_pole_today`      | Empty object                                                           | A gift, local holiday clock and simulated Santa status                             |
| `tree_lights`           | Optional level 1–6, ordered array of moves from A1 to C3, boolean hint | Text board, structured game state and an interactive resource for compatible hosts |
| `get_holiday_message`   | Optional mood of `cheerful`, `motivational` or `funny`                 | A holiday greeting or joke                                                         |
| `check_naughty_or_nice` | `code_or_message` string                                               | A playful keyword check for a snippet or commit message                            |

Every Tree Lights turn includes the full move history. The server keeps no player sessions. Local clicks inside the app update that view. To continue through an assistant, supply the level and every move played so far.

## Resources

| URI                                   | Contents                                                                                                                      |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `christmas://story/en`                | English illustrated story text with page numbers and timing                                                                   |
| `christmas://story/es`                | Texto en español con números de página y tiempos de lectura                                                                   |
| `christmas://ascii-art/tree`          | Plain-text tree                                                                                                               |
| `christmas://flight/2026`             | Scheduled stops, UTC timestamps and fictional deliveries                                                                      |
| `ui://christmas-fun/tree-lights.html` | Self-contained [MCP App](https://modelcontextprotocol.io/extensions/apps/overview) with the game rules and client SDK inlined |

The two prompt templates are `festive_code_review` with a `code` argument and `christmas_commit_message` with a `changes` argument. The host supplies the model that answers a prompt. See [examples](EXAMPLES.md).

## Implementation

[The server](mcp-server.ts) uses the MCP TypeScript SDK and Zod schemas. [The view](tree-app.ts) and server both use [the puzzle engine](shared/lights.ts). The build inlines the view into `dist/src/tree-lights.html`. When copying the server, retain the entire `dist` tree for its data files and use the production dependencies from the lockfile.

Runtime diagnostics go to stderr. The [in-memory tests](../__tests__/mcp-server.test.ts), [stdio client](test-mcp.ts) and [sandbox test](../e2e/embedded.spec.ts) cover different parts of the connection.
