import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { MockRokuDevice } from "../mocks/mock-roku-device.js";
import { dirname } from "node:path";

const bin = process.env.ROKU_PACKAGE_BIN;
describe.skipIf(!bin)("installed package over stdio", () => {
  let mock: MockRokuDevice;
  let client: Client;
  beforeAll(async () => {
    // The CLI uses the production ports. Only local fixtures are involved;
    // the installer is unused here, so choose an ephemeral unprivileged port.
    mock = new MockRokuDevice({
      installerPort: 0, ecpPort: 8060, sgPort: 8080, bsPort: 8085,
    });
    await mock.start();
    client = new Client({ name: "package-smoke", version: "1.0.0" });
    const transport = new StdioClientTransport({
      command: bin!,
      cwd: dirname(dirname(dirname(bin!))),
      env: {
        PATH: process.env.PATH ?? "",
        HOME: process.env.HOME ?? "",
        ROKU_DEVICE_IP: "127.0.0.1",
        ROKU_DEV_PASSWORD: "fixture-only",
        ROKU_KEYPRESS_DELAY_MS: "0",
      },
      stderr: "inherit",
    });
    await client.connect(transport);
  });
  afterAll(async () => {
    try { await client?.close(); } finally { await mock?.stop(); }
  });
  async function call(name: string, args: Record<string, unknown>) {
    const result = await client.callTool({ name, arguments: args });
    expect(result.isError).not.toBe(true);
    const content = result.content as Array<{ type: string; text?: string }>;
    const message = content.find((entry) => entry.type === "text")?.text;
    expect(message).toBeTruthy();
    return JSON.parse(message!);
  }
  it("handshakes with all nine registered tools", async () => {
    expect(client.getServerVersion()).toMatchObject({ name: "roku-dev", version: "1.0.0-alpha.1" });
    const result = await client.listTools();
    expect(result.tools.map((tool) => tool.name).sort()).toEqual([
      "roku_assert_playback", "roku_build", "roku_build_and_deploy", "roku_capture_state",
      "roku_deploy", "roku_get_ui_tree", "roku_launch", "roku_send_keys", "roku_wait_for_condition",
    ]);
  });
  it("routes keys and queries through the installed server into the mock", async () => {
    expect(await call("roku_send_keys", { keys: ["Home", "Down"], delay_ms: 0 })).toMatchObject({
      total_keys: 2, keys_sent: ["Home", "Down"], errors: [],
    });
    expect(mock.keypressHistory).toEqual(["Home", "Down"]);
    expect(await call("roku_assert_playback", {})).toMatchObject({
      is_playing: true, position_ms: 5000, duration_ms: 100000,
    });
    mock.playerState = "pause";
    expect(await call("roku_wait_for_condition", { condition: "playback_state: pause" })).toMatchObject({ satisfied: true });
    expect(await call("roku_capture_state", { include_screenshot: false, include_ui_tree: false })).toMatchObject({
      active_app: { id: "dev", name: "MockApp" }, screenshot: null,
    });
  });
});
