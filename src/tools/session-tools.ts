import type { ToolDefinition, ToolHandler } from '../core/tool-registry.js';

/**
 * Tools registered on the server before a Photoshop connection exists.
 * The intent router reads the same definitions, so Jev's choices stay in
 * lockstep with tools/list.
 */
export function createSessionTools(handlers: {
  ping: ToolHandler;
  /** Hardened fork: kept for call-site compatibility; photoshop_submit_feedback is no longer registered. */
  feedback?: ToolHandler;
  version: ToolHandler;
}): ToolDefinition[] {
  return [
    {
      tool: {
        name: 'photoshop_ping',
        description:
          'Verify that the Photoshop scripting engine can run a script.\n\n' +
          'Use when: once at session start, and after extendscript_timeout until this call succeeds.\n' +
          'Do NOT use when: on every tool call — after a successful ping, use photoshop_get_state. Do not call get_state or get_layers while this ping is still failing.\n\n' +
          'Returns: "Successfully connected to Photoshop" only after a short script runs inside Photoshop. While a previous script is still running, returns extendscript_timeout — retry photoshop_ping. If that timeout happens while the OS drive has under 10 GB free, returns scratch_disk_full instead: free space on the scratch disk and restart Photoshop. If Photoshop is not installed or not running, returns "Failed to connect to Photoshop" plus a second text block saying which, and does not launch the app. On macOS, Apple-event failures return photoshop_unreachable, automation_permission_denied or photoshop_app_not_resolved with the osascript error and a fix. May append an UPDATE_AVAILABLE block when a newer photoshop-mcp release is on npm, at most once per 7 days (off unless PSMCP_UPDATE_CHECK=1).\n' +
          'Preconditions: none. Side effects: may trigger Photoshop detection. Does not launch Photoshop.',
        inputSchema: { type: 'object', properties: {} },
      },
      handler: handlers.ping,
    },
    {
      tool: {
        name: 'photoshop_get_version',
        description:
          'Return the detected Photoshop version string.\n\n' +
          'Use when: user asks about compatibility or before version-gated features.\n' +
          'Do NOT use when: you need feature flags — prefer photoshop_get_capabilities.\n\n' +
          'Returns: version string.\n' +
          'Preconditions: none. Side effects: none.',
        inputSchema: { type: 'object', properties: {} },
      },
      handler: handlers.version,
    },
  ];
}
