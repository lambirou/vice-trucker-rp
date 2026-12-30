const { test } = require("node:test");
const assert = require("node:assert/strict");
const { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } = require("node:fs");
const { join } = require("node:path");
const { tmpdir } = require("node:os");
const { spawnSync } = require("node:child_process");

test("deployment is reversible and preserves local edits", t => {
    const mods = mkdtempSync(join(tmpdir(), "vtrp-"));
    t.after(() => rmSync(mods, { recursive: true, force: true }));
    const script = join(mods, "js", "vice-trucker-rp.js");
    const run = command => spawnSync(process.execPath, ["tools/install.mjs", command, mods]);
    assert.notEqual(run("deploy").status, 0);
    for (const name of ["ViceJS.asi", "ViceHook.dll"]) writeFileSync(join(mods, name), "");
    assert.equal(run("deploy").status, 0);
    const original = readFileSync(script, "utf8");
    assert.equal(original, readFileSync("dist/vice-trucker-rp.js", "utf8"));
    assert.equal(run("deploy").status, 0);
    writeFileSync(script, original + "// local");
    for (const command of ["deploy", "uninstall"]) {
        assert.notEqual(run(command).status, 0);
        assert.equal(readFileSync(script, "utf8"), original + "// local");
    }
    writeFileSync(script, original);
    assert.equal(run("uninstall").status, 0);
    assert.equal(existsSync(script), false);
});
