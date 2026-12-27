import test from 'node:test';
import assert from 'node:assert/strict';
import { checkProStatusByEmail, activateProSession } from '../js/supabase-georide.js';

test('checkProStatusByEmail has no hardcoded email bypass and denies Pro on network failure', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () => {
        throw new Error('Network offline');
    };
    try {
        const res = await checkProStatusByEmail('milanwebportal@gmail.com');
        assert.equal(res.is_pro, false);
        assert.equal(res.plan_id, 'free');
        assert.equal(res.status, 'error');
    } finally {
        globalThis.fetch = origFetch;
    }
});

test('checkProStatusByEmail normalizes email and returns verified RPC payload', async () => {
    const origFetch = globalThis.fetch;
    let capturedBody = null;
    globalThis.fetch = async (_url, opts) => {
        capturedBody = JSON.parse(opts.body);
        return {
            ok: true,
            json: async () => ({ is_pro: true, plan_id: 'pro_lifetime', status: 'active' })
        };
    };
    try {
        const res = await checkProStatusByEmail('  Player@Example.COM  ');
        assert.deepEqual(capturedBody, { p_email: 'player@example.com' });
        assert.equal(res.is_pro, true);
        assert.equal(res.plan_id, 'pro_lifetime');
    } finally {
        globalThis.fetch = origFetch;
    }
});

test('activateProSession denies Pro when both RPC and fallback fail', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () => ({ ok: false, status: 500 });
    try {
        const res = await activateProSession('milanwebportal@gmail.com', '11111111-2222-4333-8444-555555555555');
        assert.equal(res.is_pro, false);
        assert.equal(res.plan_id, 'free');
    } finally {
        globalThis.fetch = origFetch;
    }
});
