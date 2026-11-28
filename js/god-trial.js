/**
 * God Mode free trial.
 * Every device gets one 60 second God Mode session so players can feel the 1,000+ km/h ghost vehicle
 * before they decide to buy a Pro pass. The trial is tracked locally (one use per browser profile).
 * UI side effects (switching the vehicle, opening the Pro modal) are delegated to the onEnd hook.
 */
import { state, setStateKey, subscribeState } from './state.js';
import { trackEvent } from './analytics.js';

export const GOD_TRIAL_SECONDS = 60;
export const GOD_TRIAL_WARN_SECONDS = 10;
export const GOD_TRIAL_USED_KEY = 'geo_ride_god_trial_used';
export const GOD_TRIAL_CONVERTED_KEY = 'geo_ride_god_trial_converted';

let timerId = null;
let startedAt = 0;
let endsAt = 0;
let onEndHook = null;
let trackingReady = false;

function readKey(key) {
    try {
        return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    } catch {
        return null;
    }
}

function writeKey(key, value) {
    try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
    } catch {
        /* storage unavailable, trial stays session-only */
    }
}

/**
 * @returns {boolean} True when this device already consumed its free trial.
 */
export function hasUsedGodTrial() {
    return Boolean(readKey(GOD_TRIAL_USED_KEY));
}

/**
 * @returns {boolean} True while the trial countdown is running.
 */
export function isGodTrialActive() {
    return Boolean(state.godTrialActive);
}

/**
 * @returns {boolean} True when a free player can still start the trial.
 */
export function isGodTrialAvailable() {
    return !state.isPro && !state.godTrialActive && !hasUsedGodTrial();
}

/**
 * @param {number} [now] - Timestamp override for tests.
 * @returns {number} Remaining trial time in milliseconds.
 */
export function getGodTrialRemainingMs(now = Date.now()) {
    return state.godTrialActive ? Math.max(0, endsAt - now) : 0;
}

/**
 * @param {number} ms - Duration in milliseconds.
 * @returns {string} Time formatted as m:ss.
 */
export function formatTrialTime(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function renderTrialHud(now = Date.now()) {
    if (typeof document === 'undefined') return;
    const hud = document.getElementById('god-trial-hud');
    if (!hud) return;
    const remaining = getGodTrialRemainingMs(now);
    const timeEl = document.getElementById('god-trial-time');
    if (timeEl) timeEl.textContent = formatTrialTime(remaining);
    const fill = document.getElementById('god-trial-bar-fill');
    if (fill && fill.style) fill.style.width = `${(remaining / (GOD_TRIAL_SECONDS * 1000)) * 100}%`;
    if (hud.classList && typeof hud.classList.toggle === 'function') {
        hud.classList.toggle('is-ending', remaining <= GOD_TRIAL_WARN_SECONDS * 1000);
    }
    hud.hidden = !state.godTrialActive;
}

/**
 * Starts the one-time God Mode trial.
 * @param {{onEnd?: (reason: string) => void, source?: string}} [opts]
 * @returns {boolean} True when the trial started.
 */
export function startGodTrial({ onEnd, source = 'unknown' } = {}) {
    if (!isGodTrialAvailable()) return false;
    const now = Date.now();
    writeKey(GOD_TRIAL_USED_KEY, String(now));
    startedAt = now;
    endsAt = now + GOD_TRIAL_SECONDS * 1000;
    onEndHook = typeof onEnd === 'function' ? onEnd : null;
    setStateKey('godTrialActive', true);
    renderTrialHud(now);
    if (timerId) clearInterval(timerId);
    timerId = setInterval(() => tickGodTrial(), 250);
    if (timerId && typeof timerId === 'object' && typeof timerId.unref === 'function') timerId.unref();
    trackEvent('god_trial_start', { source, seconds: GOD_TRIAL_SECONDS });
    return true;
}

/**
 * Ends the trial and notifies the UI.
 * @param {'expired'|'left'|'upgraded'|string} [reason]
 * @returns {void}
 */
export function endGodTrial(reason = 'expired') {
    if (!state.godTrialActive) return;
    if (timerId) clearInterval(timerId);
    timerId = null;
    const secondsUsed = Math.min(GOD_TRIAL_SECONDS, Math.max(0, Math.round((Date.now() - startedAt) / 1000)));
    setStateKey('godTrialActive', false);
    renderTrialHud();
    trackEvent('god_trial_end', { reason, seconds_used: secondsUsed });
    const hook = onEndHook;
    onEndHook = null;
    if (hook) {
        try {
            hook(reason);
        } catch (err) {
            console.warn('God trial end hook failed', err);
        }
    }
}

/**
 * Advances the trial clock. Called by the internal timer, exposed for tests.
 * @param {number} [now] - Timestamp override for tests.
 * @returns {void}
 */
export function tickGodTrial(now = Date.now()) {
    if (!state.godTrialActive) return;
    if (state.isPro) {
        endGodTrial('upgraded');
        return;
    }
    if (state.activeVehicle !== 'god') {
        endGodTrial('left');
        return;
    }
    if (now >= endsAt) {
        endGodTrial('expired');
        return;
    }
    renderTrialHud(now);
}

/**
 * Reports a conversion once when a player who used the trial becomes Pro.
 * @returns {void}
 */
export function initGodTrialTracking() {
    if (trackingReady) return;
    trackingReady = true;
    subscribeState('isPro', (active) => {
        if (!active) return;
        if (state.godTrialActive) endGodTrial('upgraded');
        if (hasUsedGodTrial() && !readKey(GOD_TRIAL_CONVERTED_KEY)) {
            writeKey(GOD_TRIAL_CONVERTED_KEY, '1');
            trackEvent('god_trial_converted', {});
        }
    });
}
