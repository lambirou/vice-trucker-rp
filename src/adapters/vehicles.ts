import { angleDegrees } from "../domain/hitch";
import type { Fleet, Coupling } from "../application/ports";

function present(e: Entity | null): e is Entity {
    return e !== null && (e.a !== 0n || e.b !== 0n);
}

function exists(e: Entity): boolean {
    return present(e) && vh.native("ENTITY::DOES_ENTITY_EXIST", e);
}

function same(a: Entity, b: Entity): boolean {
    return present(a) && present(b) && a.a === b.a && a.b === b.b;
}

const player = () => vh.native("PLAYER::PLAYER_PED_ID");
const currentVehicle = (ped: Entity) => vh.native("PED::GET_VEHICLE_PED_IS_USING", ped, false);
const speed = (vehicle: Entity) => vh.native("ENTITY::GET_ENTITY_SPEED", vehicle);
const heading = (vehicle: Entity) => vh.native("ENTITY::GET_ENTITY_HEADING", vehicle);
const hasTrailer = (truck: Entity) => vh.native("VEHICLE::IS_VEHICLE_ATTACHED_TO_TRAILER", truck);

function spawn(model: string, origin: Entity, y: number): Entity | null {
    const at = vh.native("ENTITY::GET_OFFSET_FROM_ENTITY_IN_WORLD_COORDS", origin, { x: 0, y, z: 0.5 });
    const radians = heading(origin);
    const vehicle = vh.spawnVehicle(model, at, radians);
    if (!present(vehicle)) return null;
    vh.log("[VTRP] " + model + " id=" + vehicle.a + "/" + vehicle.b + " position=" + JSON.stringify(at) + " cap=" + radians);
    return vehicle;
}

export const fleet: Fleet<Entity> = {
    exists, speed, hasTrailer,
    onFoot() {
        const ped = player();
        return exists(ped) && !exists(currentVehicle(ped));
    },
    driving(truck) {
        const ped = player();
        return exists(ped) && same(currentVehicle(ped), truck)
            && same(vh.native("VEHICLE::GET_PED_IN_VEHICLE_SEAT", truck, -1), ped);
    },
    spawnTruck: () => spawn("hauler", player(), 8),
    spawnTrailer: truck => spawn("trailers", truck, -14)
};

export const coupling: Coupling<Entity> = {
    measure(truck, trailer) {
        const a = vh.native("ENTITY::GET_ENTITY_COORDS", truck, false);
        const b = vh.native("ENTITY::GET_ENTITY_COORDS", trailer, false);
        return {
            distance: Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z),
            angle: angleDegrees(heading(truck), heading(trailer)),
            pulling: hasTrailer(truck),
            pulled: vh.native("VEHICLE::VI_IS_VEHICLE_ATTACHED_AS_TRAILER", trailer),
            truckSpeed: speed(truck),
            trailerSpeed: speed(trailer)
        };
    },
    connected: (a, b) => vh.native("VEHICLE::VI_IS_VEHICLE_ATTACHED_TO_VEHICLE", a, b),
    attach: (truck, trailer) => vh.native("VEHICLE::ATTACH_VEHICLE_TO_TRAILER", truck, trailer, 1.0),
    detach: truck => vh.native("_UNNAMED::DETACH_VEHICLE_FROM_TRAILER", truck)
};
