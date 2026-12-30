import type { Command } from "../application/ports";
import type { AppConfig } from "../config/keybinding";

export interface Keyboard {
    keyDown(code: number): boolean;
    keyPressed(code: number): boolean;
}

export interface Input {
    command(): Command | null;
    depotRequested(): boolean;
}

const COMMANDS: readonly Command[] = ["truck", "trailer", "status", "attach", "detach", "reset", "probe", "diagnostics"];
const CONTROL_KEYS: readonly number[] = [0x11, 0xa2, 0xa3];
const NUMBER_ONE = 0x31;

export function createInput(keyboard: Keyboard, config: AppConfig): Input {
    return {
        command(): Command | null {
            if (!CONTROL_KEYS.some(code => keyboard.keyDown(code))) return null;
            return COMMANDS.find((_, index) => keyboard.keyPressed(NUMBER_ONE + index)) ?? null;
        },
        depotRequested(): boolean {
            return keyboard.keyPressed(config.depotKey.code);
        }
    };
}
