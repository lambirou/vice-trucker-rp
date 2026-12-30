export type Operation = "attach" | "detach";

export interface HitchState {
    readonly distance: number;
    readonly angle: number;
    readonly pulling: boolean;
    readonly pulled: boolean;
    readonly truckSpeed: number;
    readonly trailerSpeed: number;
}

export type Refusal = "invalid" | "moving" | "far" | "occupied" | "misaligned" | "unconfirmed";

export function angleDegrees(a: number, b: number): number {
    const delta = a - b;
    return Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta))) * 180 / Math.PI;
}

export function stopped(speed: number): boolean {
    return Math.abs(speed) < 0.3;
}

export function denyHitch(operation: Operation, state: HitchState): Refusal | null {
    const { distance, angle, pulling, pulled, truckSpeed, trailerSpeed } = state;
    if (![distance, angle, truckSpeed, trailerSpeed].every(Number.isFinite)) return "invalid";
    if (distance < 0 || angle < 0 || angle > 180) return "invalid";
    if (!stopped(truckSpeed) || !stopped(trailerSpeed)) return "moving";
    if (distance > 16) return "far";
    if (operation === "detach") return pulling && pulled ? null : "unconfirmed";
    if (pulling || pulled) return "occupied";
    return angle > 25 ? "misaligned" : null;
}
