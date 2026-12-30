#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
version="$(node -p 'require("./package.json").version')"
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+-alpha\.[0-9]+$ ]]
commit="$(git rev-parse HEAD)"
test -z "$(git status --porcelain --untracked-files=no)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
stage="$work/stage"
consumer="$work/consumer"
output="${1:?usage: scripts/verify-alpha.sh OUTPUT_DIRECTORY}"
mkdir -p "$output" "$stage/dist" "$stage/docs" "$consumer"
output="$(cd "$output" && pwd)"
cp package.json README.md LICENSE "$stage/"
cp package-lock.json "$stage/npm-shrinkwrap.json"
cp docs/INSTALL.md docs/TESTING.md "$stage/docs/"
cp dist/index.js "$stage/dist/"
chmod 755 "$stage/dist/index.js"
printf '%s\n' "$commit" > "$stage/SOURCE-COMMIT"
(cd "$stage"; npm pack --ignore-scripts --pack-destination "$output")
name="roku-dev-mcp-$version.tgz"
archive="$output/$name"
cat > "$work/expected" <<'EOF'
package/LICENSE
package/README.md
package/SOURCE-COMMIT
package/dist/index.js
package/docs/INSTALL.md
package/docs/TESTING.md
package/npm-shrinkwrap.json
package/package.json
EOF
tar -tzf "$archive" | LC_ALL=C sort > "$work/actual"
diff -u "$work/expected" "$work/actual"
test "$(tar -xOzf "$archive" package/SOURCE-COMMIT)" = "$commit"
(cd "$output"; sha256sum "$name" > "$name.sha256"; sha256sum -c "$name.sha256")
(
  cd "$consumer"
  npm init -y > /dev/null
  npm install --ignore-scripts --omit=dev --save-exact "$archive"
  npm audit --omit=dev --audit-level=high
  test "$(node -p 'require("./node_modules/roku-dev-mcp/package.json").version')" = "$version"
  test "$(cat node_modules/roku-dev-mcp/SOURCE-COMMIT)" = "$commit"
  test -x node_modules/.bin/roku-dev-mcp
)
ROKU_PACKAGE_BIN="$consumer/node_modules/.bin/roku-dev-mcp" npm run test:package
