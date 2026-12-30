const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildSync } = require('esbuild');
const { runInThisContext } = require('node:vm');

const { outputFiles } = buildSync({
    entryPoints: ['src/domain/coupling.ts'], bundle: true, write: false,
    platform: 'node', format: 'cjs'
});
const mod = { exports: {} };
runInThisContext(`(function(module, exports) {\n${outputFiles[0].text}\n})`)(mod, mod.exports);
const { couplingStatus, CouplingMonitor } = mod.exports;

test('couplingStatus exige les deux indicateurs pour un état confirmé', () => {
    assert.equal(couplingStatus(true, true), 'attached');
    assert.equal(couplingStatus(false, false), 'detached');
    assert.equal(couplingStatus(true, false), 'ambiguous');
    assert.equal(couplingStatus(false, true), 'ambiguous');
});

test('CouplingMonitor établit une référence sans annoncer de transition', () => {
    const monitor = new CouplingMonitor();
    assert.equal(monitor.observe(false, false), 'baseline');
    assert.equal(monitor.observe(false, false), 'none');
    assert.equal(monitor.observe(true, true), 'none');
    assert.equal(monitor.observe(true, true), 'attached');
    assert.equal(monitor.observe(true, true), 'none');
});

test('CouplingMonitor rejette un pic isolé et confirme deux relevés successifs', () => {
    const monitor = new CouplingMonitor();
    monitor.observe(false, false);
    assert.equal(monitor.observe(true, true), 'none');
    assert.equal(monitor.observe(false, false), 'none');
    assert.equal(monitor.observe(true, true), 'none');
    assert.equal(monitor.observe(true, true), 'attached');
    assert.equal(monitor.observe(false, false), 'none');
    assert.equal(monitor.observe(false, false), 'detached');
});

test('CouplingMonitor signale une ambiguïté une fois sans changer l’état confirmé', () => {
    const monitor = new CouplingMonitor();
    monitor.observe(true, true);
    assert.equal(monitor.observe(true, false), 'ambiguous');
    assert.equal(monitor.observe(true, false), 'none');
    assert.equal(monitor.observe(false, true), 'none');
    assert.equal(monitor.observe(true, true), 'none');
    assert.equal(monitor.observe(true, false), 'ambiguous');
    assert.equal(monitor.observe(false, false), 'none');
    assert.equal(monitor.observe(false, false), 'detached');
});

test('CouplingMonitor gère les cycles et la remise à zéro', () => {
    const monitor = new CouplingMonitor();
    for (let cycle = 0; cycle < 5; cycle++) {
        assert.equal(monitor.observe(false, false), cycle === 0 ? 'baseline' : 'none');
        assert.equal(monitor.observe(true, true), 'none');
        assert.equal(monitor.observe(true, true), 'attached');
        assert.equal(monitor.observe(false, false), 'none');
        assert.equal(monitor.observe(false, false), 'detached');
    }
    monitor.reset();
    assert.equal(monitor.observe(true, true), 'baseline');
});

test('CouplingMonitor valide le nombre de confirmations', () => {
    assert.throws(() => new CouplingMonitor(0), RangeError);
    assert.throws(() => new CouplingMonitor(1.5), RangeError);
});
