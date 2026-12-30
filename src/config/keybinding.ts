// Configuration de compilation : validée par tools/build.mjs avant injection dans le bundle.
export interface KeyBinding {
    readonly name: string;
    readonly code: number;
}

export interface AppConfig {
    readonly depotKey: KeyBinding;
}

const FUNCTION_KEY_CODES: Readonly<Record<string, number>> = {
    F1: 0x70,
    F2: 0x71,
    F3: 0x72,
    F4: 0x73,
    F5: 0x74,
    F6: 0x75,
    F7: 0x76,
    F8: 0x77,
    F9: 0x78,
    F10: 0x79,
    F11: 0x7a,
    F12: 0x7b
};

export const SUPPORTED_KEYS: readonly string[] = Object.keys(FUNCTION_KEY_CODES);
export const DEFAULT_DEPOT_KEY = "F6";

export function resolveKeyBinding(value: unknown): KeyBinding {
    if (typeof value !== "string") {
        throw new Error("Le champ depotKey doit être un nom de touche texte, par exemple \"F6\".");
    }
    const name = value.trim().toUpperCase();
    if (!Object.prototype.hasOwnProperty.call(FUNCTION_KEY_CODES, name)) {
        throw new Error("Touche depotKey inconnue : \"" + value + "\". Touches acceptées : " + SUPPORTED_KEYS.join(", ") + ".");
    }
    return { name, code: FUNCTION_KEY_CODES[name] };
}

export function parseConfig(value: unknown): AppConfig {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
        throw new Error("La configuration doit être un objet JSON contenant le champ depotKey, par exemple { \"depotKey\": \"F6\" }.");
    }
    const record = value as Record<string, unknown>;
    const unknown = Object.keys(record).filter(field => field !== "depotKey");
    if (unknown.length > 0) {
        throw new Error("Champ de configuration inconnu : " + unknown.join(", ") + ". Champ accepté : depotKey.");
    }
    if (!Object.prototype.hasOwnProperty.call(record, "depotKey")) {
        throw new Error("Champ de configuration manquant : depotKey (par exemple \"F6\").");
    }
    return { depotKey: resolveKeyBinding(record.depotKey) };
}

export const DEFAULT_CONFIG: AppConfig = { depotKey: resolveKeyBinding(DEFAULT_DEPOT_KEY) };
