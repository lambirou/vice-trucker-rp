export type CouplingStatus = "attached" | "detached";
export type CouplingEvent = CouplingStatus | "baseline" | "ambiguous" | "none";

export function couplingStatus(pulling: boolean, pulled: boolean): CouplingStatus | "ambiguous" {
    if (pulling && pulled) return "attached";
    if (!pulling && !pulled) return "detached";
    return "ambiguous";
}

// Confirms native coupling changes from consecutive observations to reject one-frame glitches.
export class CouplingMonitor {
    private confirmed: CouplingStatus | null = null;
    private candidate: CouplingStatus | null = null;
    private streak = 0;
    private ambiguityReported = false;

    constructor(private readonly confirmations = 2) {
        if (!Number.isInteger(confirmations) || confirmations < 1) {
            throw new RangeError("Le nombre de confirmations doit être un entier positif.");
        }
    }

    reset(): void {
        this.confirmed = null;
        this.candidate = null;
        this.streak = 0;
        this.ambiguityReported = false;
    }

    observe(pulling: boolean, pulled: boolean): CouplingEvent {
        const status = couplingStatus(pulling, pulled);
        if (status === "ambiguous") {
            this.candidate = null;
            this.streak = 0;
            if (this.confirmed === null || this.ambiguityReported) return "none";
            this.ambiguityReported = true;
            return "ambiguous";
        }

        this.ambiguityReported = false;
        if (this.confirmed === null) {
            this.confirmed = status;
            return "baseline";
        }
        if (status === this.confirmed) {
            this.candidate = null;
            this.streak = 0;
            return "none";
        }
        if (status === this.candidate) {
            this.streak += 1;
        } else {
            this.candidate = status;
            this.streak = 1;
        }
        if (this.streak < this.confirmations) return "none";
        this.confirmed = status;
        this.candidate = null;
        this.streak = 0;
        return status;
    }
}
