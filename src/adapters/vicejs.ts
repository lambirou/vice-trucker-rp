import type { Command, Display, Notice } from "../application/ports";
import type { HitchState, Refusal } from "../domain/hitch";
import { VERSION } from "../version";

const commands: readonly Command[] = ["truck", "trailer", "status", "attach", "detach", "reset", "probe", "diagnostics"];

function readCommand(): Command | null {
    if (!vh.keyDown(0x11) && !vh.keyDown(0xa2) && !vh.keyDown(0xa3)) return null;
    return commands.find((_, index) => vh.keyPressed(0x31 + index)) ?? null;
}

const notices: Record<Notice, string> = {
    reset: "Suivi remis à zéro. Véhicules conservés.",
    lostTruck: "Tracteur perdu.",
    lostTrailer: "Remorque perdue.",
    busy: "Essai déjà en cours. Ctrl+3 ou Ctrl+6.",
    needPair: "Ctrl+1 à pied puis Ctrl+2 au volant.",
    notOnFoot: "Joueur indisponible ou déjà dans un véhicule.",
    driver: "Prenez le volant du tracteur de test.",
    stop: "Immobilisez le tracteur.",
    occupied: "Remorque déjà suivie ou tracteur occupé.",
    failed: "Création refusée. Voir ViceHook.log.",
    truck: "Montez dans le Hauler puis Ctrl+2.",
    trailer: "Remorque créée. Surveillance automatique active. Ctrl+3 pour les mesures.",
    pending: "Vérification en cours.",
    sent: "Commande diagnostic envoyée. Contrôle dans 1,5 s.",
    diagnosticOnly: "Commandes actives réservées aux diagnostics. Ctrl+8 pour activer.",
    diagnosticsOn: "Diagnostics actifs : Ctrl+4 attacher, Ctrl+5 dételer. Ctrl+8 quitter.",
    diagnosticsOff: "Diagnostics désactivés. Détection automatique active."
};

const refusals: Record<Refusal, string> = {
    invalid: "Mesures invalides.",
    moving: "Immobilisez les deux véhicules.",
    far: "Remorque hors de portée.",
    occupied: "Attelage déjà détecté.",
    misaligned: "Alignez le tracteur.",
    unconfirmed: "Dételage refusé."
};

function info(state: HitchState): string {
    return "Tracteur " + Number(state.pulling) + " / remorque " + Number(state.pulled)
        + " | " + state.distance.toFixed(1) + " m | " + state.angle.toFixed(0) + "°";
}

function log(message: string) {
    vh.log("[VTRP] " + message);
}

function say(message: string) {
    log(message);
    vh.notify("VTRP | " + message);
}

export const display: Display = {
    notice: id => say(notices[id]),
    status: state => say(info(state)),
    transition(event, state) {
        if (event === "baseline") {
            return say("Surveillance active : remorque " + (state.pulling && state.pulled ? "attelée" : "détachée") + ". " + info(state));
        }
        if (event === "attached") return say("ATTELAGE DÉTECTÉ. " + info(state));
        if (event === "detached") return say("DÉTELAGE DÉTECTÉ. " + info(state));
        return say("État d’attelage ambigu, dernier état confirmé conservé. " + info(state));
    },
    refused: (reason, state) => say(refusals[reason] + " " + info(state)),
    requested: (op, state) => log("DIAGNOSTIC " + op.toUpperCase() + " " + info(state)),
    result: (consistent, state) => say((consistent ? "Diagnostic : indicateurs concordants, vérifier visuellement. " : "Diagnostic : résultat non confirmé. ") + info(state)),
    probe: (forward, reverse) => say("Sonde expérimentale T→R " + Number(forward) + " / R→T " + Number(reverse))
};

export function run(session: { readonly monitoring: boolean; tick(command: Command | null, now: number): void }) {
    let paused = false;
    vh.onTick(() => {
        try {
            const command = readCommand();
            if (paused && command !== "reset") return;
            if (!command && !session.monitoring) return;
            session.tick(command, command === "reset" ? 0 : vh.native("MISC::GET_GAME_TIMER"));
            paused = false;
        } catch (error) {
            paused = true;
            log("Erreur : " + String(error) + ". Ctrl+6 pour réinitialiser.");
        }
    });
    log("Vice Trucker RP " + VERSION + " prêt. Ctrl+1 à pied. Attelage et dételage natifs détectés automatiquement. Ctrl+8 : diagnostics.");
}
