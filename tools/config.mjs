import { buildSync } from "esbuild";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInThisContext } from "node:vm";

const ENTRY = fileURLToPath(new URL("../src/config/keybinding.ts", import.meta.url));

function loadKeybinding() {
    const { outputFiles } = buildSync({
        entryPoints: [ENTRY],
        bundle: true,
        write: false,
        platform: "node",
        format: "cjs",
        target: "es2020"
    });
    const module = { exports: {} };
    runInThisContext("(function(module, exports) {\n" + outputFiles[0].text + "\n})")(module, module.exports);
    return module.exports;
}

const keybinding = loadKeybinding();

export const CONFIG_FILE = "vtrp.config.json";
export const DEFAULT_CONFIG = keybinding.DEFAULT_CONFIG;
export const parseConfig = keybinding.parseConfig;

export async function loadConfig(file = CONFIG_FILE) {
    const path = resolve(file);
    let text;
    try {
        text = await readFile(path, "utf8");
    } catch (error) {
        if (error && error.code === "ENOENT") return DEFAULT_CONFIG;
        throw error;
    }
    let raw;
    try {
        raw = JSON.parse(text);
    } catch (error) {
        throw new Error("Configuration invalide dans " + path + " : JSON illisible (" + error.message + ").");
    }
    try {
        return parseConfig(raw);
    } catch (error) {
        throw new Error("Configuration invalide dans " + path + " : " + error.message);
    }
}
