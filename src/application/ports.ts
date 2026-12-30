import type { HitchState, Operation, Refusal } from "../domain/hitch";
import type { CouplingEvent } from "../domain/coupling";

export type Command = Operation | "truck" | "trailer" | "status" | "probe" | "reset" | "diagnostics";
export type Notice = "reset" | "lostTruck" | "lostTrailer" | "busy" | "needPair" |
    "notOnFoot" | "driver" | "stop" | "occupied" | "failed" | "truck" | "trailer" | "pending" | "sent" |
    "diagnosticOnly" | "diagnosticsOn" | "diagnosticsOff";

// The application only retains opaque session handles. The adapter owns their representation.
export interface Fleet<Id> {
    exists(id: Id): boolean;
    onFoot(): boolean;
    driving(truck: Id): boolean;
    speed(id: Id): number;
    hasTrailer(truck: Id): boolean;
    spawnTruck(): Id | null;
    spawnTrailer(truck: Id): Id | null;
}

export interface Coupling<Id> {
    measure(truck: Id, trailer: Id): HitchState;
    connected(first: Id, second: Id): boolean;
    attach(truck: Id, trailer: Id): void;
    detach(truck: Id): void;
}

export interface Display {
    notice(message: Notice): void;
    status(state: HitchState): void;
    transition(event: Exclude<CouplingEvent, "none">, state: HitchState): void;
    refused(reason: Refusal, state: HitchState): void;
    requested(operation: Operation, state: HitchState): void;
    result(consistent: boolean, state: HitchState): void;
    probe(forward: boolean, reverse: boolean): void;
}
