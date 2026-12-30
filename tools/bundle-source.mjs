import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { Script } from "node:vm";

const ENTRY = fileURLToPath(new URL("../src/main.ts", import.meta.url));

export async function bundleSource(config) {
    const { outputFiles } = await build({
        entryPoints: [ENTRY],
        bundle: true,
        write: false,
        platform: "neutral",
        format: "iife",
        target: "es2020",
        charset: "utf8",
        define: {
            __VTRP_CONFIG__: JSON.stringify(config)
        }
    });
    const source = outputFiles[0].text;
    new Script(source);
    return source;
}
