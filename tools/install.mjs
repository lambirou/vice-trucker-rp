import { access, mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { intact } from "./bundle.mjs";

const [, , command, path = process.env.VICE_MODS] = process.argv;
if (!path || !["deploy", "uninstall"].includes(command)) {
  throw new Error("Indiquez le dossier mods en argument ou via VICE_MODS.");
}
const mods = resolve(path);
const folder = join(mods, "js");
const file = "vice-trucker-rp.js";
const target = join(folder, file);
const current = await readFile(target, "utf8").catch(error => {
  if (error.code !== "ENOENT") throw error;
  return null;
});
if (current !== null && !intact(current)) {
  throw new Error("Fichier modifié ou non géré, opération annulée : " + target);
}

if (command === "uninstall") {
  if (current !== null) await unlink(target);
  console.log("Script absent ou retiré :", target);
} else {
  await access(join(mods, "ViceJS.asi"));
  await access(join(mods, "ViceHook.dll"));
  const source = await readFile(join("dist", file), "utf8");
  if (!intact(source)) throw new Error("Recompilez le script avant le déploiement.");
  if (source !== current) {
    await mkdir(folder, { recursive: true });
    const temp = target + ".tmp-" + process.pid;
    await writeFile(temp, source, { flag: "wx" });
    await rename(temp, target);
  }
  console.log("Script installé :", target);
}
