const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

const bundle = join(__dirname, "..", "dist", "vice-trucker-rp.js");
const entity = n => ({ a: n, b: n + 1000n });
const PED = entity(100n);
const EMPTY = { a: 0n, b: 0n };
const OTHER = entity(101n);
const CTRL = 0x11;
const ATTACH = "VEHICLE::ATTACH_VEHICLE_TO_TRAILER";
const DETACH = "_UNNAMED::DETACH_VEHICLE_FROM_TRAILER";

function createGame({ ignoreAttach = false, trailerAngle = Math.PI / 2 } = {}) {
    const calls = [];
    const spawns = [];
    const messages = [];
    const forbidden = [];
    const positions = new Map([[PED, { x: 10, y: 30, z: 4 }], [OTHER, { x: 10, y: 30, z: 4 }]]);
    let vehicle = EMPTY;
    let speed = 0;
    let time = 0;
    let attached = false;
    let tick;
    let down = new Set();
    let pressed = new Set();

    function native(name, ...args) {
        calls.push({ name, args });
        if (name.includes("GET_VEHICLE_TRAILER_VEHICLE")) {
            forbidden.push(name);
            throw new Error("Trailer lookup is forbidden");
        }
        switch (name) {
            case "PLAYER::PLAYER_PED_ID": return PED;
            case "PED::GET_VEHICLE_PED_IS_USING": return { ...vehicle };
            case "VEHICLE::GET_PED_IN_VEHICLE_SEAT": return args[0].a === vehicle.a && vehicle !== EMPTY ? { ...PED } : EMPTY;
            case "ENTITY::DOES_ENTITY_EXIST": return positions.has(args[0]);
            case "ENTITY::GET_ENTITY_SPEED": return args[0] === vehicle ? speed : 0;
            case "ENTITY::GET_ENTITY_COORDS": return positions.get(args[0]);
            case "ENTITY::GET_ENTITY_HEADING": return args[0] === spawns[1]?.id ? trailerAngle : Math.PI / 2;
            case "ENTITY::GET_OFFSET_FROM_ENTITY_IN_WORLD_COORDS": {
                const p = positions.get(args[0]);
                const o = args[1];
                return { x: p.x + o.x, y: p.y + o.y, z: p.z + o.z };
            }
            case "MISC::GET_GAME_TIMER": return time;
            case "VEHICLE::IS_VEHICLE_ATTACHED_TO_TRAILER":
            case "VEHICLE::VI_IS_VEHICLE_ATTACHED_AS_TRAILER": return attached;
            case "VEHICLE::VI_IS_VEHICLE_ATTACHED_TO_VEHICLE": return attached;
            case ATTACH: attached = !ignoreAttach; return;
            case DETACH: attached = false; return;
            default: throw new Error("Unexpected native: " + name);
        }
    }

    const vh = {
        native,
        onTick(fn) {
            assert.equal(tick, undefined, "one tick handler");
            tick = fn;
        },
        keyDown: key => down.has(key),
        keyPressed: key => pressed.has(key),
        spawnVehicle(model, at, heading) {
            const id = entity(BigInt(200 + spawns.length));
            positions.set(id, { ...at });
            spawns.push({ id, model, at, heading });
            return id;
        },
        log: message => messages.push(String(message)),
        notify: message => messages.push(String(message))
    };
    vm.runInNewContext(readFileSync(bundle, "utf8"), { vh }, { filename: bundle, timeout: 1000 });
    assert.equal(typeof tick, "function", "bundle registers a tick handler");

    function frame(keys = []) {
        const next = new Set(keys);
        pressed = new Set([...next].filter(key => !down.has(key)));
        down = next;
        time += 16;
        tick();
        assert.deepEqual(forbidden, [], "no trailer lookup native");
    }

    function press(key) {
        frame();
        frame([CTRL, 0x30 + key]);
        frame();
    }

    return {
        calls, spawns, messages, frame, press,
        wait() { for (let i = 0; i < 100; i++) frame(); },
        setVehicle(id) { vehicle = id; },
        setSpeed(value) { speed = value; },
        move(id, y) { positions.get(id).y = y; },
        named(name) { return calls.filter(call => call.name === name); }
    };
}

function prepare(game) {
    game.press(1);
    assert.equal(game.spawns.length, 1, "Ctrl+1 creates one hauler on foot");
    assert.equal(game.spawns[0].model, "hauler");
    const hauler = game.spawns[0].id;
    game.setVehicle(hauler);
    game.press(2);
    assert.equal(game.spawns.length, 2, "Ctrl+2 creates one trailer while stopped");
    return { hauler, trailer: game.spawns[1].id };
}

function checkEntity(id) {
    assert.equal(typeof id.a, "bigint");
    assert.equal(typeof id.b, "bigint");
}

test("creates the known pair behind the hauler and attaches with parameter 1.0", () => {
    const game = createGame();
    const { hauler, trailer } = prepare(game);
    const position = game.spawns[1].at;
    const truckPosition = game.spawns[0].at;
    assert.equal(position.x, truckPosition.x);
    assert.equal(position.y, truckPosition.y - 14);
    assert.equal(game.spawns[1].heading, Math.PI / 2);
    checkEntity(hauler);
    checkEntity(trailer);
    const before = game.messages.length;
    game.press(3);
    assert.ok(game.messages.length > before, "Ctrl+3 reports state");
    game.press(4);
    assert.deepEqual(game.named(ATTACH).map(c => c.args), [[hauler, trailer, 1]]);
    game.wait();
    game.press(5);
    assert.deepEqual(game.named(DETACH).map(c => c.args), [[hauler]]);
});

test("refuses creation and hitch operations in invalid contexts", () => {
    const game = createGame();
    game.press(2);
    assert.equal(game.spawns.length, 0, "no trailer on foot");
    game.press(1);
    const hauler = game.spawns[0].id;
    game.setVehicle(hauler);
    game.press(1);
    assert.equal(game.spawns.length, 1, "no second hauler while driving");
    game.setSpeed(5);
    game.press(2);
    assert.equal(game.spawns.length, 1, "no trailer while moving");
    game.setSpeed(0);
    game.press(2);
    assert.equal(game.spawns.length, 2);
    game.setSpeed(5);
    game.press(4);
    assert.equal(game.named(ATTACH).length, 0, "no attachment while moving");
    game.setSpeed(0);
    game.setVehicle(OTHER);
    game.press(4);
    game.press(5);
    assert.equal(game.named(ATTACH).length, 0, "changed vehicle cannot attach");
    assert.equal(game.named(DETACH).length, 0, "changed vehicle cannot detach");
    game.setVehicle(hauler);
    game.press(4);
    assert.equal(game.named(ATTACH).length, 1);
    game.wait();
    game.setSpeed(5);
    game.press(5);
    assert.equal(game.named(DETACH).length, 0, "no detachment while moving");
    game.setSpeed(0);
    game.setVehicle(OTHER);
    game.press(5);
    assert.equal(game.named(DETACH).length, 0, "changed vehicle cannot detach an attached pair");
});

test("held shortcuts do not repeat side effects; reset forgets the pair", () => {
    const game = createGame();
    function hold(key) {
        game.frame([CTRL, 0x30 + key]);
        for (let i = 0; i < 100; i++) game.frame([CTRL, 0x30 + key]);
        game.frame();
    }
    hold(1);
    assert.equal(game.spawns.length, 1);
    game.setVehicle(game.spawns[0].id);
    hold(2);
    assert.equal(game.spawns.length, 2);
    hold(4);
    assert.equal(game.named(ATTACH).length, 1);
    hold(5);
    assert.equal(game.named(DETACH).length, 1);
    game.press(6);
    game.press(4);
    game.press(5);
    assert.equal(game.named(ATTACH).length, 1, "reset removes known pair");
    assert.equal(game.named(DETACH).length, 1, "reset removes known hauler");
});

test("optional probe only receives known bigint entities", () => {
    const game = createGame();
    const { hauler, trailer } = prepare(game);
    game.press(7);
    const probes = game.named("VEHICLE::VI_IS_VEHICLE_ATTACHED_TO_VEHICLE");
    assert.deepEqual(probes.map(p => p.args), [[hauler, trailer], [trailer, hauler]]);
    for (const probe of probes) {
        checkEntity(probe.args[0]);
        checkEntity(probe.args[1]);
        assert.deepEqual(new Set(probe.args.slice(0, 2)), new Set([hauler, trailer]));
    }
    assert.equal(game.named(ATTACH).length, 0);
    assert.equal(game.named(DETACH).length, 0);
});

test("a void response without a physical change is not success", () => {
    const game = createGame({ ignoreAttach: true });
    prepare(game);
    game.press(4);
    game.press(4);
    game.wait();
    assert.equal(game.named(ATTACH).length, 1);
    assert.ok(game.messages.some(line => line.includes("non confirmé")));
    game.press(5);
    assert.equal(game.named(DETACH).length, 0);
});

test("refuses excessive distance or angle", () => {
    const game = createGame();
    const { trailer } = prepare(game);
    game.move(trailer, 500);
    game.press(4);
    assert.equal(game.named(ATTACH).length, 0);
    const rotated = createGame({ trailerAngle: 0 });
    prepare(rotated);
    rotated.press(4);
    assert.equal(rotated.named(ATTACH).length, 0);
});
