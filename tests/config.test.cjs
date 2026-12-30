const { test } = require("node:test");
const assert = require("node:assert/strict");
const { mkdtempSync, readFileSync, writeFileSync, rmSync } = require("node:fs");
const { join } = require("node:path");
const { tmpdir } = require("node:os");

const root = join(__dirname, "..");

test("la configuration par défaut lit F6 (0x75) depuis vtrp.config.json", async () => {
    const { loadConfig, DEFAULT_CONFIG } = await import("../tools/config.mjs");
    assert.deepEqual(DEFAULT_CONFIG, { depotKey: { name: "F6", code: 0x75 } });
    assert.deepEqual(JSON.parse(readFileSync(join(root, "vtrp.config.json"), "utf8")), { depotKey: "F6" });
    assert.deepEqual(await loadConfig(join(root, "vtrp.config.json")), DEFAULT_CONFIG);
});

test("une surcharge JSON lisible remplace la touche par défaut", async t => {
    const { loadConfig } = await import("../tools/config.mjs");
    const folder = mkdtempSync(join(tmpdir(), "vtrp-config-"));
    t.after(() => rmSync(folder, { recursive: true, force: true }));
    const custom = join(folder, "vtrp.config.json");
    writeFileSync(custom, JSON.stringify({ depotKey: "f10" }));
    assert.deepEqual(await loadConfig(custom), { depotKey: { name: "F10", code: 0x79 } });
    writeFileSync(custom, JSON.stringify({ depotKey: "F12" }));
    assert.deepEqual(await loadConfig(custom), { depotKey: { name: "F12", code: 0x7b } });
});

test("un fichier de configuration absent retombe sur F6", async t => {
    const { loadConfig, DEFAULT_CONFIG } = await import("../tools/config.mjs");
    const folder = mkdtempSync(join(tmpdir(), "vtrp-config-"));
    t.after(() => rmSync(folder, { recursive: true, force: true }));
    assert.deepEqual(await loadConfig(join(folder, "absent.json")), DEFAULT_CONFIG);
});

test("une configuration invalide est refusée avec un message clair", async t => {
    const { loadConfig, parseConfig } = await import("../tools/config.mjs");
    const folder = mkdtempSync(join(tmpdir(), "vtrp-config-"));
    t.after(() => rmSync(folder, { recursive: true, force: true }));
    const path = join(folder, "vtrp.config.json");

    writeFileSync(path, "{ depotKey: F6 }");
    await assert.rejects(loadConfig(path), /Configuration invalide dans .*vtrp\.config\.json : JSON illisible/);

    writeFileSync(path, JSON.stringify({ depotKey: "F13" }));
    await assert.rejects(loadConfig(path), error => {
        assert.match(error.message, /Configuration invalide dans .*vtrp\.config\.json/);
        assert.match(error.message, /Touche depotKey inconnue : "F13"/);
        assert.match(error.message, /F1, F2, .* F12/);
        return true;
    });

    writeFileSync(path, JSON.stringify({ depotKey: 0x75 }));
    await assert.rejects(loadConfig(path), /nom de touche texte/);

    writeFileSync(path, JSON.stringify({ depot_key: "F6" }));
    await assert.rejects(loadConfig(path), /Champ de configuration inconnu : depot_key/);

    writeFileSync(path, JSON.stringify({}));
    await assert.rejects(loadConfig(path), /Champ de configuration manquant : depotKey/);

    assert.throws(() => parseConfig([]), /objet JSON/);
    assert.throws(() => parseConfig(null), /objet JSON/);
});
