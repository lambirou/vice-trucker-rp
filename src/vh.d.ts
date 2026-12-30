// Sous-ensemble du contrat ViceJS 0.38.0. Les sorties par pointeur sont exclues.
interface Entity { readonly a: bigint; readonly b: bigint }
interface Vector3 { x: number; y: number; z: number }

interface VhNatives {
    "PLAYER::PLAYER_PED_ID": () => Entity;
    "PED::GET_VEHICLE_PED_IS_USING": (ped: Entity, last: boolean) => Entity;
    "VEHICLE::GET_PED_IN_VEHICLE_SEAT": (vehicle: Entity, seat: number) => Entity;
    "ENTITY::DOES_ENTITY_EXIST": (e: Entity) => boolean;
    "ENTITY::GET_ENTITY_HEADING": (e: Entity) => number;
    "ENTITY::GET_ENTITY_SPEED": (e: Entity) => number;
    "ENTITY::GET_ENTITY_COORDS": (e: Entity, alive: boolean) => Vector3;
    "ENTITY::GET_OFFSET_FROM_ENTITY_IN_WORLD_COORDS": (e: Entity, offset: Vector3) => Vector3;
    "VEHICLE::IS_VEHICLE_ATTACHED_TO_TRAILER": (truck: Entity) => boolean;
    "VEHICLE::VI_IS_VEHICLE_ATTACHED_AS_TRAILER": (trailer: Entity) => boolean;
    "VEHICLE::VI_IS_VEHICLE_ATTACHED_TO_VEHICLE": (a: Entity, b: Entity) => boolean;
    "VEHICLE::ATTACH_VEHICLE_TO_TRAILER": (a: Entity, b: Entity, parameter: number) => void;
    "_UNNAMED::DETACH_VEHICLE_FROM_TRAILER": (truck: Entity) => void;
    "MISC::GET_GAME_TIMER": () => number;
}

declare namespace vh {
    function native<K extends keyof VhNatives>(name: K, ...args: Parameters<VhNatives[K]>): ReturnType<VhNatives[K]>;
    function onTick(fn: () => void): void;
    function keyDown(code: number): boolean;
    function keyPressed(code: number): boolean;
    function spawnVehicle(model: string, at: Vector3, heading: number): Entity | null;
    function notify(text: string): void;
    function log(text: string): void;
}
