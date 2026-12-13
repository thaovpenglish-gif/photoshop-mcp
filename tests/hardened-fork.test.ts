import { describe, expect, it } from 'vitest';
import { areScriptToolsEnabled, createActionTools } from '../src/tools/action-tools.js';
import { isUxpBridgeEnabled } from '../src/platform/uxp-bridge-server.js';
import { createSessionTools } from '../src/tools/session-tools.js';
import { PHOTOSHOP_MCP_INSTRUCTIONS } from '../src/prompts/instructions.js';
import { ExtendScriptSnippets } from '../src/api/extendscript.js';

const fakeConnection = {} as Parameters<typeof createActionTools>[0];

describe('hardened fork defaults', () => {
  it('does not register execute_script / play_action unless PSMCP_ENABLE_SCRIPT_TOOLS=1', () => {
    expect(areScriptToolsEnabled({})).toBe(false);
    expect(createActionTools(fakeConnection, {})).toEqual([]);
    const names = createActionTools(fakeConnection, { PSMCP_ENABLE_SCRIPT_TOOLS: '1' }).map(
      (t) => t.tool.name
    );
    expect(names).toEqual(['photoshop_play_action', 'photoshop_execute_script']);
  });

  it('keeps the UXP bridge off unless PSMCP_UXP_BRIDGE=1', () => {
    expect(isUxpBridgeEnabled({})).toBe(false);
    expect(isUxpBridgeEnabled({ PSMCP_UXP_BRIDGE: '1' })).toBe(true);
  });

  it('no longer offers photoshop_submit_feedback or feedback instructions', () => {
    const noop = async () => ({ content: [] });
    const names = createSessionTools({ ping: noop, version: noop }).map((t) => t.tool.name);
    expect(names).not.toContain('photoshop_submit_feedback');
    expect(PHOTOSHOP_MCP_INSTRUCTIONS).not.toMatch(/FEEDBACK_NUDGE|anonymous sending/);
  });

  it('escapes action names everywhere in playAction', () => {
    const jsx = ExtendScriptSnippets.playAction("x'); app.system('id'); ('", 'set');
    expect(jsx).not.toContain("'x'); app.system");
    expect(jsx).toContain('"x\'); app.system(\'id\'); (\'"');
  });
});
