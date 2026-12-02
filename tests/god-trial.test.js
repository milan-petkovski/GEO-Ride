import test from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
};

const { state } = await import('../js/state.js');
const trial = await import('../js/god-trial.js');

function reset() {
    store.clear();
    state.isPro = false;
    state.godTrialActive = false;
    state.activeVehicle = 'car';
}

test('formatTrialTime renders m:ss and rounds up', () => {
    assert.equal(trial.formatTrialTime(60000), '1:00');
    assert.equal(trial.formatTrialTime(59001), '1:00');
    assert.equal(trial.formatTrialTime(59000), '0:59');
    assert.equal(trial.formatTrialTime(5400), '0:06');
    assert.equal(trial.formatTrialTime(0), '0:00');
    assert.equal(trial.formatTrialTime(-50), '0:00');
});

test('trial is available once per device and never for Pro players', () => {
    reset();
    assert.equal(trial.isGodTrialAvailable(), true);
    state.isPro = true;
    assert.equal(trial.isGodTrialAvailable(), false);
    state.isPro = false;
    assert.equal(trial.startGodTrial({ source: 'test' }), true);
    assert.equal(trial.isGodTrialActive(), true);
    assert.equal(trial.hasUsedGodTrial(), true);
    assert.equal(trial.startGodTrial({ source: 'again' }), false);
    trial.endGodTrial('left');
    assert.equal(trial.isGodTrialAvailable(), false);
    reset();
});

test('trial expires after 60 seconds and reports the reason', () => {
    reset();
    const reasons = [];
    state.activeVehicle = 'god';
    trial.startGodTrial({ source: 'test', onEnd: (r) => reasons.push(r) });
    const startMs = Date.now();
    trial.tickGodTrial(startMs + 30000);
    assert.equal(trial.isGodTrialActive(), true);
    assert.ok(trial.getGodTrialRemainingMs(startMs + 30000) <= 30000);
    trial.tickGodTrial(startMs + 61000);
    assert.equal(trial.isGodTrialActive(), false);
    assert.deepEqual(reasons, ['expired']);
    reset();
});

test('trial ends as left when the player switches vehicle and as upgraded when Pro activates', () => {
    reset();
    const reasons = [];
    state.activeVehicle = 'god';
    trial.startGodTrial({ source: 'test', onEnd: (r) => reasons.push(r) });
    state.activeVehicle = 'car';
    trial.tickGodTrial();
    assert.deepEqual(reasons, ['left']);

    reset();
    state.activeVehicle = 'god';
    trial.startGodTrial({ source: 'test', onEnd: (r) => reasons.push(r) });
    state.isPro = true;
    trial.tickGodTrial();
    assert.deepEqual(reasons, ['left', 'upgraded']);
    reset();
});

test('in-game trial nudge shows once for free players, skips blocking overlays, and hides on close or start', () => {
    reset();
    const origDoc = globalThis.document;
    const nudgeEl = { hidden: true, contains: () => false };
    const tutorialEl = { classList: { contains: (c) => c === 'active' } };
    let tutorialOpen = true;
    globalThis.document = {
        activeElement: null,
        body: { classList: { contains: () => false } },
        getElementById: (id) => {
            if (id === 'god-trial-nudge') return nudgeEl;
            if (id === 'tutorial-modal-backdrop') return tutorialOpen ? tutorialEl : null;
            return null;
        }
    };

    try {
        // Blocked while tutorial is active, does NOT consume the one-time nudge
        assert.equal(trial.showGodTrialNudge('playtime_1m'), false);
        assert.equal(nudgeEl.hidden, true);
        assert.equal(trial.hasSeenGodTrialNudge(), false);

        // Once tutorial closes, nudge displays once
        tutorialOpen = false;
        assert.equal(trial.showGodTrialNudge('speed_record'), true);
        assert.equal(nudgeEl.hidden, false);
        assert.equal(trial.hasSeenGodTrialNudge(), true);
        assert.equal(trial.getActiveNudgeTrigger(), 'speed_record');

        // Second call does not re-show
        assert.equal(trial.showGodTrialNudge('playtime_1m'), false);

        // Starting the trial hides the nudge cleanly
        assert.equal(trial.startGodTrial({ source: 'in_game_nudge' }), true);
        assert.equal(nudgeEl.hidden, true);
        trial.endGodTrial('left');
    } finally {
        trial.hideGodTrialNudge('system');
        globalThis.document = origDoc;
        reset();
    }
});

test('in-game trial nudge never shows for Pro players or after trial was already used', () => {
    reset();
    const origDoc = globalThis.document;
    const nudgeEl = { hidden: true, contains: () => false };
    globalThis.document = {
        activeElement: null,
        body: { classList: { contains: () => false } },
        getElementById: (id) => (id === 'god-trial-nudge' ? nudgeEl : null)
    };

    try {
        state.isPro = true;
        assert.equal(trial.showGodTrialNudge('playtime_1m'), false);
        assert.equal(nudgeEl.hidden, true);

        state.isPro = false;
        store.set(trial.GOD_TRIAL_USED_KEY, '1');
        assert.equal(trial.showGodTrialNudge('playtime_1m'), false);
        assert.equal(nudgeEl.hidden, true);
    } finally {
        globalThis.document = origDoc;
        reset();
    }
});
