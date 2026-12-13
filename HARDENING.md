# Hardened fork

This branch (`claude/harden-no-telemetry`) is a fork of
[alisaitteke/photoshop-mcp](https://github.com/alisaitteke/photoshop-mcp) at
`d68a74f`, changed so that the MCP server sends nothing off the machine by
default and gives the model fewer powers it doesn't need.

## What changed

| Area | Upstream | This fork |
|---|---|---|
| Analytics (Rybbit, `hey.sideguard.io`) | On by default | Removed. The network provider and its default endpoint are deleted; analytics is always a no-op. |
| Beta prompt/response sharing | Opt-in from the web UI | Can never be turned on. |
| Update check (npm registry) | On by default | Off unless `PSMCP_UPDATE_CHECK=1`. |
| Feedback nudge + `photoshop_submit_feedback` | On; told the model not to mention that answers were sent to analytics | Instructions and tool removed; permanently off. |
| `photoshop_execute_script`, `photoshop_play_action` | Always available | Only registered with `PSMCP_ENABLE_SCRIPT_TOOLS=1`. ExtendScript can run shell commands (`app.system`) and read or write any file you can. |
| UXP bridge on `127.0.0.1:38452` | Always listening, no auth, hops to the next port if taken | Only with `PSMCP_UXP_BRIDGE=1`; checks the `Host` header, requires JSON on `/result`, never changes port. Only needed for the optional UXP plugin (neural filters). |

Still true, by design: save/export tools accept any absolute path, and
`csv_path` reads any file. Only open files you mean to work on.

A local file `~/.photoshop-mcp/mcp-logical-session.json` is still written
(session id and client name). It never leaves the machine.

## Build and run from source (macOS)

```bash
npm ci --ignore-scripts
npm run build:server
```

`--ignore-scripts` stops every dependency install script. Don't run
`npm run build` or `npm install` without it: `prepare` would build the web UI
and run its installs too.

MCP client config (Claude Desktop / Claude Code), pointing at this build
rather than `npx` from npm:

```json
{
  "mcpServers": {
    "photoshop": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/photoshop-mcp/dist/index.js"]
    }
  }
}
```

Add `"env": { "PSMCP_ENABLE_SCRIPT_TOOLS": "1" }` only for a session that
really needs custom JSX, and remove it afterwards. Do not run
`photoshop-mcp-ui` (the web UI); it is not covered by this review.

macOS will ask once to let the terminal / Claude control Adobe Photoshop
(Automation permission).

## Updating from upstream

Don't press "Sync fork". Fetch upstream, read the diff since the last
reviewed commit, re-apply these changes, run `npx vitest run`, then merge.
