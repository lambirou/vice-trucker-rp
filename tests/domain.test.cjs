const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildSync } = require('esbuild');
const { runInThisContext } = require('node:vm');

const { outputFiles } = buildSync({
    entryPoints: ['src/domain/hitch.ts'], bundle: true, write: false,
    platform: 'node', format: 'cjs'
});
const mod = { exports: {} };
runInThisContext(`(function(module, exports) {\n${outputFiles[0].text}\n})`)(mod, mod.exports);
const { angleDegrees, denyHitch } = mod.exports;

test('écart angulaire absolu minimal en degrés', () => {
    const near = (a, b, expected) => assert.ok(Math.abs(angleDegrees(a, b) - expected) < 1e-9);
    near(0, 0, 0);
    near(0, Math.PI, 180);
    near(350 * Math.PI / 180, 10 * Math.PI / 180, 20);
    near(10 * Math.PI / 180, 350 * Math.PI / 180, 20);
    near(0, 4 * Math.PI + Math.PI / 2, 90);
    assert.ok(Number.isNaN(angleDegrees(NaN, 0)));
});

const base = { distance: 16, angle: 25, pulling: false, pulled: false, truckSpeed: 0, trailerSpeed: 0 };
function allowed(operation, changes = {}) {
    assert.equal(denyHitch(operation, { ...base, ...changes }), null);
}
function denied(operation, changes = {}) {
    assert.equal(typeof denyHitch(operation, { ...base, ...changes }), 'string');
}

test('attelage : limites inclusives et arrêt strict', () => {
    allowed('attach', { truckSpeed: -0.299, trailerSpeed: 0.299 });
    denied('attach', { distance: 16.001 });
    denied('attach', { angle: 25.001 });
    for (const key of ['truckSpeed', 'trailerSpeed']) {
        for (const speed of [-0.3, 0.3]) denied('attach', { [key]: speed });
    }
});

test('dételage : deux indicateurs requis, angle libre', () => {
    const attached = { pulling: true, pulled: true, angle: 180 };
    allowed('detach', attached);
    denied('detach', { ...attached, distance: 16.001 });
    denied('detach', { ...attached, truckSpeed: -0.3 });
    denied('detach', { ...attached, trailerSpeed: 0.3 });
});

test('indicateurs contradictoires et valeurs NaN refusés', () => {
    for (const flags of [{ pulling: true }, { pulled: true }]) {
        denied('attach', flags);
        denied('detach', flags);
    }
    denied('attach', { pulling: true, pulled: true });
    denied('detach');
    for (const key of ['distance', 'angle', 'truckSpeed', 'trailerSpeed']) {
        denied('attach', { [key]: NaN });
        denied('detach', { pulling: true, pulled: true, [key]: NaN });
    }
});
