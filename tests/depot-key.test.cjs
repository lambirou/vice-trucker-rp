const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, mkdtempSync, writeFileSync, rmSync } = require("node:fs");
const { join } = require("node:path");
const { tmpdir } = require("node:os");
const { buildSync } = require("esbuild");
const vm = require("node:vm");
const { runInThisContext } = require("node:vm");

const root = join(__dirname, "..");
const bundlePath = join(root, "dist", "vice-trucker-rp.js");
const CTRL = 0x11;
const F6 = 0x75;
const F10 = 0x79;
const F9 = 0x78;

const { outputFiles } = buildSync({
    entryPoints: [join(root, "src", "adapters", "input.ts")],
    bundle: true,
    write: false,
    platform: "node",
    format: "cjs"
});
const inputModule = { exports: {} };
runInThisContext("(function(module, exports) {\n" + outputFiles[0].text + "\n})")(inputModule, inputModule.exports);
const { createInput } = inputModule.exports;

const F6_CONFIG = { depotKey: { name: "F6", code: F6 } };
const F10_CONFIG = { depotKey: { name: "F10", code: F10 } };

function fakeKeyboard() {
    let down = new Set();
    let pressed = new Set();
    return {
        keyDown: code => down.has(code),
        keyPressed: code => pressed.has(code),
        frame(codes = []) {
            const next = new Set(codes);
            pressed = new Set([...next].filter(code => !down.has(code)));
            down = next;
        }
    };
}

function createGame(source) {
    const logs = [];
    const notifications = [];
    const natives = [];
    let tick;
    let down = new Set();
    let pressed = new Set();
    const vh = {
        native(name) {
            natives.push(name);
            throw new Error("Unexpected native: " + name);
        },
        onTick(handler) {
            assert.equal(tick, undefined, "un seul gestionnaire de tick");
            tick = handler;
        },
        keyDown: code => down.has(code),
        keyPressed: code => pressed.has(code),
        spawnVehicle() {
            throw new Error("Unexpected spawn");
        },
        log: message => logs.push(String(message)),
        notify: message => notifications.push(String(message))
    };
    vm.runInNewContext(source, { vh }, { filename: "vice-trucker-rp.js", timeout: 1000 });
    assert.equal(typeof tick, "function", "le bundle enregistre un tick");
    return {
        logs, notifications, natives,
        frame(codes = []) {
            const next = new Set(codes);
            pressed = new Set([...next].filter(code => !down.has(code)));
            down = next;
            tick();
        }
    };
}

test("l’adaptateur d’entrée détecte l’appui unique de la touche configurée", () => {
    const keyboard = fakeKeyboard();
    const input = createInput(keyboard, F6_CONFIG);

    keyboard.frame([F6]);
    assert.equal(input.depotRequested(), true, "un nouvel appui sur F6 est détecté");
    for (let i = 0; i < 20; i++) {
        keyboard.frame([F6]);
        assert.equal(input.depotRequested(), false, "un appui maintenu ne se répète pas");
    }
    keyboard.frame([]);
    assert.equal(input.depotRequested(), false, "le relâchement ne déclenche rien");
    keyboard.frame([F6]);
    assert.equal(input.depotRequested(), true, "un nouvel appui après relâchement est détecté");

    const custom = createInput(keyboard, F10_CONFIG);
    keyboard.frame([]);
    keyboard.frame([F6]);
    assert.equal(custom.depotRequested(), false, "la surcharge ignore la touche par défaut");
    keyboard.frame([]);
    keyboard.frame([F10]);
    assert.equal(custom.depotRequested(), true, "la surcharge écoute F10");
});

test("Ctrl+1 à 8 restent intacts et n’activent pas la touche dépôt", () => {
    const keyboard = fakeKeyboard();
    const input = createInput(keyboard, F6_CONFIG);
    const expected = ["truck", "trailer", "status", "attach", "detach", "reset", "probe", "diagnostics"];

    for (let index = 0; index < expected.length; index++) {
        keyboard.frame([]);
        keyboard.frame([CTRL, 0x31 + index]);
        assert.equal(input.command(), expected[index], "Ctrl+" + (index + 1) + " garde sa commande");
        assert.equal(input.depotRequested(), false, "Ctrl+" + (index + 1) + " ne déclenche pas le dépôt");
    }
    for (const control of [0xa2, 0xa3]) {
        keyboard.frame([]);
        keyboard.frame([control, 0x31]);
        assert.equal(input.command(), "truck", "le modificateur Ctrl alternatif reste reconnu");
    }
    keyboard.frame([]);
    keyboard.frame([0x31, 0x32, F6]);
    assert.equal(input.command(), null, "un chiffre sans Ctrl n’est pas une commande");
    assert.equal(input.depotRequested(), true, "F6 reste actif indépendamment de Ctrl");
});

test("le bundle par défaut journalise une seule fois un appui maintenu sur F6", () => {
    const game = createGame(readFileSync(bundlePath, "utf8"));
    assert.ok(game.logs.some(line => line.includes("Vice Trucker RP 0.0.2 prêt")), "le démarrage est journalisé");
    game.logs.length = 0;

    game.frame([F6]);
    assert.deepEqual(game.logs, ["[VTRP] Interaction dépôt demandée (F6), action à venir"]);
    assert.equal(game.notifications.length, 0, "aucune notification intrusive");
    assert.equal(game.natives.length, 0, "aucun appel natif pour la demande de dépôt");

    for (let i = 0; i < 30; i++) game.frame([F6]);
    assert.equal(game.logs.length, 1, "un appui maintenu ne journalise qu’une fois");

    game.frame([]);
    assert.equal(game.logs.length, 1, "le relâchement n’ajoute rien");

    game.frame([F6]);
    assert.equal(game.logs.length, 2, "un nouvel appui journalise à nouveau");
    assert.equal(game.notifications.length, 0);
    assert.equal(game.natives.length, 0);
});

test("les autres touches restent sans effet sur la commande de dépôt", () => {
    const game = createGame(readFileSync(bundlePath, "utf8"));
    game.logs.length = 0;
    const others = [0x70, 0x71, 0x72, 0x73, 0x74, 0x76, 0x77, F9, F10, 0x7a, 0x7b, 0x31, 0x38, 0x41, CTRL];

    for (const code of others) {
        game.frame([]);
        game.frame([code]);
        game.frame([]);
        assert.equal(game.logs.length, 0, "la touche 0x" + code.toString(16) + " ne déclenche pas la demande");
    }
    assert.equal(game.notifications.length, 0);
    assert.equal(game.natives.length, 0);
});

test("un bundle compilé avec une surcharge écoute la nouvelle touche", async t => {
    const { loadConfig } = await import("../tools/config.mjs");
    const { bundleSource } = await import("../tools/bundle-source.mjs");
    const folder = mkdtempSync(join(tmpdir(), "vtrp-config-"));
    t.after(() => rmSync(folder, { recursive: true, force: true }));
    const path = join(folder, "vtrp.config.json");
    writeFileSync(path, JSON.stringify({ depotKey: "F10" }));

    const config = await loadConfig(path);
    const source = await bundleSource(config);
    const game = createGame(source);
    game.logs.length = 0;

    game.frame([F6]);
    assert.equal(game.logs.length, 0, "F6 ne déclenche plus la demande");
    game.frame([]);
    game.frame([F10]);
    assert.deepEqual(game.logs, ["[VTRP] Interaction dépôt demandée (F10), action à venir"]);
    for (let i = 0; i < 10; i++) game.frame([F10]);
    assert.equal(game.logs.length, 1, "la touche surchargée ne répète pas en maintien");
    assert.equal(game.notifications.length, 0);
    assert.equal(game.natives.length, 0);
});

test("le bundle est autonome et ne lit aucun fichier au runtime", () => {
    const source = readFileSync(bundlePath, "utf8");
    assert.doesNotMatch(source, /\brequire\s*\(/, "aucun require résiduel");
    assert.doesNotMatch(source, /^\s*(import|export)\s/m, "aucun import résiduel");
    assert.equal(source.includes("vtrp.config.json"), false, "le chemin de configuration n’est pas embarqué");
    assert.equal(source.includes("node:"), false, "aucun module Node dans le bundle");

    const game = createGame(source);
    game.logs.length = 0;
    game.frame([F6]);
    assert.equal(game.logs.length, 1);
});
