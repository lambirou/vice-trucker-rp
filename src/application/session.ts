import { denyHitch, stopped, type Operation } from "../domain/hitch";
import { CouplingMonitor } from "../domain/coupling";
import type { Command, Coupling, Display, Fleet } from "./ports";

const POLL_MS = 250;
const CHECK_MS = 1500;
const CONFIRMATIONS = 2;

// The game timer wraps at 32 bits.
const elapsed = (now: number, since: number) => (now - since) >>> 0;

export class HitchSession<Id extends {}> {
    private truck: Id | null = null;
    private trailer: Id | null = null;
    private pending: { operation: Operation; start: number } | null = null;
    private readonly monitor = new CouplingMonitor(CONFIRMATIONS);
    private diagnostics = false;
    private lastPoll: number | null = null;

    constructor(
        private readonly fleet: Fleet<Id>,
        private readonly hitch: Coupling<Id>,
        private readonly display: Display
    ) {}

    get monitoring(): boolean {
        return this.truck !== null && this.trailer !== null;
    }

    tick(command: Command | null, now: number): void {
        if (command === "reset") {
            this.truck = this.trailer = null;
            this.clearObservation();
            return this.display.notice("reset");
        }
        const due = this.pending !== null && elapsed(now, this.pending.start) >= CHECK_MS;
        const poll = this.monitoring && (due || this.lastPoll === null || elapsed(now, this.lastPoll) >= POLL_MS);
        if (!poll && !command) return;
        this.refresh();
        if (poll && this.truck !== null && this.trailer !== null) {
            this.lastPoll = now;
            this.observe(this.truck, this.trailer, due);
        }
        if (command) this.execute(command, now);
    }

    private clearObservation(): void {
        this.monitor.reset();
        this.pending = null;
        this.lastPoll = null;
    }

    private refresh(): void {
        if (this.truck !== null && !this.fleet.exists(this.truck)) {
            this.truck = null;
            this.display.notice("lostTruck");
        }
        if (this.trailer !== null && !this.fleet.exists(this.trailer)) {
            this.trailer = null;
            this.display.notice("lostTrailer");
        }
        if (!this.monitoring) this.clearObservation();
    }

    private observe(truck: Id, trailer: Id, due: boolean): void {
        const state = this.hitch.measure(truck, trailer);
        const event = this.monitor.observe(state.pulling, state.pulled);
        if (event !== "none") this.display.transition(event, state);
        if (due && this.pending) {
            const expected = this.pending.operation === "attach";
            this.pending = null;
            this.display.result(state.pulling === expected && state.pulled === expected, state);
        }
    }

    private execute(command: Exclude<Command, "reset">, now: number): void {
        const { truck, trailer } = this;
        if (command === "diagnostics") {
            this.diagnostics = !this.diagnostics;
            if (!this.diagnostics) this.pending = null;
            return this.display.notice(this.diagnostics ? "diagnosticsOn" : "diagnosticsOff");
        }
        if (command === "status" || command === "probe") {
            if (truck === null || trailer === null) return this.display.notice("needPair");
            if (command === "status") return this.display.status(this.hitch.measure(truck, trailer));
            return this.display.probe(this.hitch.connected(truck, trailer), this.hitch.connected(trailer, truck));
        }
        if ((command === "attach" || command === "detach") && !this.diagnostics) {
            return this.display.notice("diagnosticOnly");
        }
        if (this.pending) return this.display.notice("pending");
        if (command === "truck") return this.createTruck();
        if (truck === null || !this.fleet.driving(truck)) return this.display.notice("driver");
        if (command === "trailer") return this.createTrailer(truck);
        if (trailer === null) return this.display.notice("needPair");
        this.request(command, truck, trailer, now);
    }

    private createTruck(): void {
        if (this.truck !== null || this.trailer !== null) return this.display.notice("busy");
        if (!this.fleet.onFoot()) return this.display.notice("notOnFoot");
        this.truck = this.fleet.spawnTruck();
        if (this.truck !== null) this.clearObservation();
        this.display.notice(this.truck === null ? "failed" : "truck");
    }

    private createTrailer(truck: Id): void {
        if (!stopped(this.fleet.speed(truck))) return this.display.notice("stop");
        if (this.trailer !== null || this.fleet.hasTrailer(truck)) return this.display.notice("occupied");
        this.trailer = this.fleet.spawnTrailer(truck);
        if (this.trailer !== null) this.clearObservation();
        this.display.notice(this.trailer === null ? "failed" : "trailer");
    }

    private request(operation: Operation, truck: Id, trailer: Id, now: number): void {
        const state = this.hitch.measure(truck, trailer);
        const refusal = denyHitch(operation, state);
        if (refusal) return this.display.refused(refusal, state);
        this.display.requested(operation, state);
        if (operation === "attach") this.hitch.attach(truck, trailer);
        else this.hitch.detach(truck);
        this.pending = { operation, start: now };
        this.display.notice("sent");
    }
}
