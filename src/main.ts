const version = "0.0.1";
let truck: Entity | null = null;
let trailer: Entity | null = null;
let previous = "";
let lastPoll = 0;
let pending: { attach: boolean; start: number } | null = null;
let paused = false;

function log(message: string) {
    vh.log("[VTRP] " + message);
}

function say(message: string) {
    log(message);
    vh.notify("VTRP | " + message);
}

function exists(e: Entity | null): e is Entity {
    return !!e && (e.a !== 0n || e.b !== 0n) && vh.native("ENTITY::DOES_ENTITY_EXIST", e);
}

function same(a: Entity | null, b: Entity | null) {
    return !!a && !!b && a.a === b.a && a.b === b.b;
}

function stopped(e: Entity) {
    return Math.abs(vh.native("ENTITY::GET_ENTITY_SPEED", e)) < 0.3;
}

function create(model: string, origin: Entity, y: number) {
    const at = vh.native("ENTITY::GET_OFFSET_FROM_ENTITY_IN_WORLD_COORDS", origin, { x: 0, y, z: 0.5 });
    const heading = vh.native("ENTITY::GET_ENTITY_HEADING", origin); // radians
    const vehicle = vh.spawnVehicle(model, at, heading);
    if (!vehicle || (vehicle.a === 0n && vehicle.b === 0n)) {
        say("Création refusée : " + model + ". Voir ViceHook.log.");
        return null;
    }
    log(model + " id=" + vehicle.a + "/" + vehicle.b + " position=" + JSON.stringify(at) + " cap=" + heading);
    say(model === "hauler" ? "Montez dans le Hauler puis Ctrl+2." : "Remorque créée. Ctrl+3 pour les mesures.");
    return vehicle;
}

function measure(t: Entity, r: Entity) {
    const a = vh.native("ENTITY::GET_ENTITY_COORDS", t, false);
    const b = vh.native("ENTITY::GET_ENTITY_COORDS", r, false);
    const distance = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    const delta = vh.native("ENTITY::GET_ENTITY_HEADING", t) - vh.native("ENTITY::GET_ENTITY_HEADING", r);
    const angle = Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta))) * 180 / Math.PI;
    const pulling = vh.native("VEHICLE::IS_VEHICLE_ATTACHED_TO_TRAILER", t);
    const pulled = vh.native("VEHICLE::VI_IS_VEHICLE_ATTACHED_AS_TRAILER", r);
    const flags = "Tracteur " + Number(pulling) + " / remorque " + Number(pulled);
    const info = flags + " | " + distance.toFixed(1) + " m | " + angle.toFixed(0) + "°";
    return { distance, angle, pulling, pulled, flags, info };
}

function refresh() {
    if (truck && !exists(truck)) {
        truck = null;
        say("Tracteur perdu.");
    }
    if (trailer && !exists(trailer)) {
        trailer = null;
        say("Remorque perdue.");
    }
    if (!truck || !trailer) {
        pending = null;
        previous = "";
    }
}

function observe(now: number) {
    if (!truck || !trailer) return;
    const state = measure(truck, trailer);
    if (state.flags !== previous) {
        say(state.info);
        previous = state.flags;
    }
    // Un appel void ne prouve ni la réussite ni l'identité du couple.
    if (pending && ((now - pending.start) >>> 0) >= 1500) {
        const expected = pending.attach;
        pending = null;
        const match = state.pulling === expected && state.pulled === expected;
        say((match ? "Indices concordants, vérifier visuellement. " : "Résultat non confirmé. ") + state.info);
    }
}

function action(key: number, now: number) {
    if (key === 6) {
        truck = trailer = pending = null;
        previous = "";
        paused = false;
        return say("Suivi remis à zéro. Véhicules conservés.");
    }
    refresh();
    if (key === 3 || key === 7) {
        if (!truck || !trailer) return say("Ctrl+1 à pied puis Ctrl+2 au volant.");
        if (key === 3) return say(measure(truck, trailer).info);
        const direct = vh.native("VEHICLE::VI_IS_VEHICLE_ATTACHED_TO_VEHICLE", truck, trailer);
        const reverse = vh.native("VEHICLE::VI_IS_VEHICLE_ATTACHED_TO_VEHICLE", trailer, truck);
        return say("Sonde expérimentale T→R " + Number(direct) + " / R→T " + Number(reverse));
    }
    if (pending) return say("Vérification en cours.");
    const player = vh.native("PLAYER::PLAYER_PED_ID");
    if (!exists(player)) return say("Joueur indisponible.");
    const vehicle = vh.native("PED::GET_VEHICLE_PED_IS_USING", player, false);
    if (key === 1) {
        if (truck || trailer) return say("Essai déjà en cours. Ctrl+3 ou Ctrl+6.");
        if (exists(vehicle)) return say("Descendez du véhicule.");
        truck = create("hauler", player, 8);
        return;
    }
    if (!truck || !same(vehicle, truck) || !same(vh.native("VEHICLE::GET_PED_IN_VEHICLE_SEAT", truck, -1), player)) {
        return say("Prenez le volant du tracteur de test.");
    }
    if (!stopped(truck)) return say("Immobilisez le tracteur.");
    if (key === 2) {
        if (trailer || vh.native("VEHICLE::IS_VEHICLE_ATTACHED_TO_TRAILER", truck)) {
            return say("Remorque déjà suivie ou tracteur occupé.");
        }
        trailer = create("trailers", truck, -14);
        return;
    }
    if (!trailer) return say("Créez la remorque avec Ctrl+2.");
    if (!stopped(trailer)) return say("Attendez l'arrêt de la remorque.");
    const state = measure(truck, trailer);
    if (!(state.distance <= 16)) return say("Remorque hors de portée. " + state.info);
    if (key === 4) {
        if (state.pulling || state.pulled) return say("Attelage déjà détecté. " + state.info);
        if (!(state.angle <= 25)) return say("Alignez le tracteur. " + state.info);
        log("ATTACH " + state.info);
        vh.native("VEHICLE::ATTACH_VEHICLE_TO_TRAILER", truck, trailer, 1.0);
    } else {
        if (!state.pulling || !state.pulled) return say("Dételage refusé. " + state.info);
        log("DETACH " + state.info);
        vh.native("_UNNAMED::DETACH_VEHICLE_FROM_TRAILER", truck);
    }
    pending = { attach: key === 4, start: now };
    say("Commande envoyée. Contrôle dans 1,5 s.");
}

function command() {
    if (vh.keyDown(0x11) || vh.keyDown(0xa2) || vh.keyDown(0xa3)) {
        for (let i = 1; i <= 7; i++) {
            if (vh.keyPressed(0x30 + i)) return i;
        }
    }
    return 0;
}

vh.onTick(() => {
    try {
        const key = command();
        if (paused && key !== 6) return;
        if (!key && (!truck || !trailer)) return;
        const now = key === 6 ? 0 : vh.native("MISC::GET_GAME_TIMER");
        if (key) action(key, now);
        const due = pending && ((now - pending.start) >>> 0) >= 1500;
        if (truck && trailer && (due || ((now - lastPoll) >>> 0) >= 250)) {
            lastPoll = now;
            refresh();
            observe(now);
        }
    } catch (error) {
        paused = true;
        log("Erreur : " + String(error) + ". Ctrl+6 pour réinitialiser.");
    }
});
log("Vice Trucker RP " + version + " prêt. Ctrl+1 à pied.");
