// Qt 6.12's QtQuick exports its own `Color` type, which shadows Omarchy's
// Commons singleton: a bare `Color.foreground` reads undefined in the shell
// (Omarchy 4.6 runs on Qt 6.12). The panel harness pins PySide6 below 6.12, so
// it can't see this; read the palette as `Commons.Color`, as the shell does.

import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const qml = readdirSync(root).filter((name) => name.endsWith(".qml"))

test("there is QML to check", () => {
  assert.ok(qml.includes("Panel.qml"), "found the plugin's QML files")
})

test("no QML reads the palette through a bare Color", () => {
  const bare = []
  for (const file of qml) {
    const text = readFileSync(join(root, file), "utf8")
    text.split("\n").forEach((line, i) => {
      if (/(^|[^.\w])Color\.[a-z]/.test(line)) bare.push(`${file}:${i + 1}: ${line.trim()}`)
    })
    if (/\bCommons\.Color\b/.test(text)) {
      assert.match(text, /^import qs\.Commons as Commons\s*$/m, `${file} uses Commons.Color without importing it`)
    }
  }
  assert.deepEqual(bare, [], "use Commons.Color (import qs.Commons as Commons)")
})
