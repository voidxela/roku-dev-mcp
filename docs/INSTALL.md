# Installation & MCP Client Configuration Guide

This guide details how to build and configure the `roku-dev-mcp` server with various AI coding environments, including **Antigravity**, **Claude CLI / Claude Desktop**, **Codex**, and **Opencode**.

---

## 1. Prerequisites & Build

### 1.1 Host Environment
- **Node.js** ≥ 20.0.0 for the installed CLI (22 LTS recommended); source builds and tests use Node 22.12+ on the 22 LTS line, or 24 LTS or newer.
- **npm** or **pnpm**

### 1.2 Install the developer alpha from a qualified GitHub package

Download the `roku-dev-mcp-1.0.0-alpha.1.tgz` and matching checksum from the GitHub prerelease (or obtain the staged artifact from the qualification run). Verify the checksum in the download directory, then install the local package:

```bash
sha256sum -c roku-dev-mcp-1.0.0-alpha.1.tgz.sha256
npm install --global ./roku-dev-mcp-1.0.0-alpha.1.tgz
```

The package includes the source commit and a shrinkwrap of runtime dependencies. Installation requires npm registry access for dependencies. Configure the client to run `roku-dev-mcp` (use the full executable path if the client's PATH differs from your shell). The same environment variables below apply. To avoid ambiguous auto-discovery, set the Roku IP explicitly when targeting a particular device. Do not expose the development tool to an untrusted network or commit device credentials.

The alpha is qualified with simulated endpoints on Ubuntu; it does not claim real-device, Windows or macOS qualification.

### 1.3 Build the Server from Source
Clone the repository and build the distribution bundle:

```bash
cd /path/to/roku-dev-mcp
npm ci
npm run build
```

This creates the executable ESM entrypoint at:
```
/path/to/roku-dev-mcp/dist/index.js
```

---

## 2. Environment Variables Reference

When configuring `roku-dev-mcp` in any MCP client, supply the following environment variables:

| Variable | Required | Description | Example |
|:---|:---:|:---|:---|
| `ROKU_DEV_PASSWORD` | **Yes** | Developer password configured on the Roku device. | `secret123` |
| `ROKU_DEVICE_IP` | No | Target Roku device IP. If omitted, SSDP auto-discovery is used. | `192.168.1.50` |
| `ROKU_LOG_BUFFER_SIZE` | No | Ring buffer size for BrightScript logs (default: `500`). | `1000` |
| `ROKU_KEYPRESS_DELAY_MS` | No | Delay between sequential remote keypresses (default: `100`). | `150` |
| `ROKU_CONNECT_TIMEOUT_MS` | No | TCP connection timeout for Telnet ports (default: `5000`). | `5000` |
| `ROKU_COMMAND_TIMEOUT_MS` | No | Command timeout for SceneGraph queries (default: `10000`). | `10000` |

---

## 3. Client Configuration Guides

---

### 3.1 Antigravity (CLI & IDE)

Antigravity natively supports MCP servers configured globally or packaged within workspace plugins.

#### Option A: Global Configuration (`~/.gemini/config/mcp_config.json`)
Add the server under `mcpServers` in `~/.gemini/config/mcp_config.json`:

```json
{
  "mcpServers": {
    "roku-dev": {
      "command": "node",
      "args": ["/absolute/path/to/roku-dev-mcp/dist/index.js"],
      "env": {
        "ROKU_DEV_PASSWORD": "your_developer_password",
        "ROKU_DEVICE_IP": "192.168.1.50"
      }
    }
  }
}
```

#### Option B: Workspace Plugin (`.agents/plugins/roku-dev/`)
To bundle the MCP server as a project customization, create a plugin manifest and MCP configuration:

1. Create `.agents/plugins/roku-dev/plugin.json`:
```json
{
  "name": "roku-dev"
}
```

2. Create `.agents/plugins/roku-dev/mcp_config.json`:
```json
{
  "mcpServers": {
    "roku-dev": {
      "command": "node",
      "args": ["/absolute/path/to/roku-dev-mcp/dist/index.js"],
      "env": {
        "ROKU_DEV_PASSWORD": "your_developer_password",
        "ROKU_DEVICE_IP": "192.168.1.50"
      }
    }
  }
}
```

---

### 3.2 Claude (Claude Code CLI & Claude Desktop)

#### Claude Code (CLI)
You can register `roku-dev-mcp` using the `claude mcp` command:

```bash
claude mcp add roku-dev node /absolute/path/to/roku-dev-mcp/dist/index.js \
  -e ROKU_DEV_PASSWORD="your_developer_password" \
  -e ROKU_DEVICE_IP="192.168.1.50"
```

To verify the registration:
```bash
claude mcp list
```

#### Claude Desktop
Add the configuration to your Claude Desktop config file:
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "roku-dev": {
      "command": "node",
      "args": ["/absolute/path/to/roku-dev-mcp/dist/index.js"],
      "env": {
        "ROKU_DEV_PASSWORD": "your_developer_password",
        "ROKU_DEVICE_IP": "192.168.1.50"
      }
    }
  }
}
```

---

### 3.3 Codex (OpenAI Codex CLI & IDE Integrations)

For OpenAI Codex environments supporting MCP:

Use `~/.codex/config.toml` (or a trusted project's `.codex/config.toml`) with the executable on PATH:

```toml
[mcp_servers.roku-dev]
command = "roku-dev-mcp"
env_vars = ["ROKU_DEV_PASSWORD", "ROKU_DEVICE_IP"]
```

Set those variables in the environment from which Codex is launched. For a source build, replace the command with `"node"` and set `args = ["/absolute/path/to/roku-dev-mcp/dist/index.js"]`. Use a full executable path if needed. See [Codex MCP configuration](https://developers.openai.com/codex/mcp).

---

### 3.4 Opencode

For Opencode editor and agent workflows:

#### Workspace Configuration (`.opencode/mcp.json`)
Create `.opencode/mcp.json` in your workspace:

```json
{
  "mcpServers": {
    "roku-dev": {
      "command": "node",
      "args": ["/absolute/path/to/roku-dev-mcp/dist/index.js"],
      "env": {
        "ROKU_DEV_PASSWORD": "your_developer_password",
        "ROKU_DEVICE_IP": "192.168.1.50"
      }
    }
  }
}
```

#### Global Opencode Configuration (`~/.config/opencode/mcp.json`)
```json
{
  "mcpServers": {
    "roku-dev": {
      "command": "node",
      "args": ["/absolute/path/to/roku-dev-mcp/dist/index.js"],
      "env": {
        "ROKU_DEV_PASSWORD": "your_developer_password",
        "ROKU_DEVICE_IP": "192.168.1.50"
      }
    }
  }
}
```

---

## 4. Verification & Testing

After configuring your client, verify tool discovery and operation:

1. **Verify Tools Discovered**:
   Ask the assistant: *"What tools are available from the roku-dev MCP server?"*
   The client should list:
   - `roku_build`
   - `roku_deploy`
   - `roku_build_and_deploy`
   - `roku_send_keys`
   - `roku_get_ui_tree`
   - `roku_capture_state`
   - `roku_assert_playback`
   - `roku_wait_for_condition`
   - `roku_launch`

2. **Test Device Connection**:
   Ask the assistant: *"Capture the current state of the Roku device."*
   The assistant will invoke `roku_capture_state` and display the active channel, recent console logs, and screenshot.
