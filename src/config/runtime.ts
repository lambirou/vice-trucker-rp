import type { AppConfig } from "./keybinding";

// tools/build.mjs remplace cette constante par la configuration validée à la compilation.
declare const __VTRP_CONFIG__: AppConfig;

export const CONFIG: AppConfig = __VTRP_CONFIG__;
