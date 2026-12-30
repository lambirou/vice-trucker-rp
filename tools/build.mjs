import { mkdir, writeFile } from "node:fs/promises";
import { stamp } from "./bundle.mjs";
import { bundleSource } from "./bundle-source.mjs";
import { loadConfig } from "./config.mjs";

const config = await loadConfig();
const source = await bundleSource(config);
await mkdir("dist", { recursive: true });
await writeFile("dist/vice-trucker-rp.js", stamp(source));
console.log("Vice Trucker RP : interaction dépôt configurée sur " + config.depotKey.name + " (0x" + config.depotKey.code.toString(16) + ")");
