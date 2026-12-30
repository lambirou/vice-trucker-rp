import { build } from "esbuild";
import { mkdir, writeFile } from "node:fs/promises";
import { Script } from "node:vm";
import { stamp } from "./bundle.mjs";

const { outputFiles } = await build({
  entryPoints: ["src/main.ts"],
  bundle: true,
  write: false,
  platform: "neutral",
  format: "iife",
  target: "es2020",
  charset: "utf8"
});
const source = outputFiles[0].text;
new Script(source);
await mkdir("dist", { recursive: true });
await writeFile("dist/vice-trucker-rp.js", stamp(source));
