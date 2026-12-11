/**
 * Automated Verification Suite for Roblox 3D Obby Simulator
 * Verifies server endpoints, WebSocket frame parsing, HTML asset integrity,
 * and core client logic modules across Node 18/20/22.
 */
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const { server, parseWsFrame } = require(path.join(ROOT, 'server.js'));
const SoundEngine = require(path.join(ROOT, 'audio.js'));
const RobloxKeybindManager = require(path.join(ROOT, 'keybinds.js'));

function httpGet(url) {
    return new Promise((resolve, reject) => {
        http.get(url, (res) => {
            let body = '';
            res.on('data', (chunk) => { body += chunk; });
            res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
        }).on('error', reject);
    });
}

function buildMaskedWsJsonFrame(obj) {
    const payload = Buffer.from(JSON.stringify(obj), 'utf8');
    const mask = Buffer.from([0x12, 0x34, 0x56, 0x78]);
    const header = Buffer.from([0x81, 0x80 | payload.length]);
    const maskedPayload = Buffer.alloc(payload.length);
    for (let i = 0; i < payload.length; i++) {
        maskedPayload[i] = payload[i] ^ mask[i % 4];
    }
    return Buffer.concat([header, mask, maskedPayload]);
}

async function runTests() {
    // 1. Verify all script tags in index.html exist on disk
    const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const scriptMatches = Array.from(indexHtml.matchAll(/<script src="([^"]+\.js)">/g));
    assert(scriptMatches.length >= 40, 'Expected at least 40 script tags in index.html');
    for (const match of scriptMatches) {
        const scriptPath = path.join(ROOT, match[1]);
        assert(fs.existsSync(scriptPath), `Missing script referenced in index.html: ${match[1]}`);
    }
    console.log(`[PASS] Verified all ${scriptMatches.length} index.html scripts exist on disk.`);

    // 2. Verify WebSocket frame decoder with masked JSON frame
    const sampleEvent = { type: 'ping', timestamp: 123456 };
    const decoded = parseWsFrame(buildMaskedWsJsonFrame(sampleEvent));
    assert.deepStrictEqual(decoded, sampleEvent, 'parseWsFrame should decode masked JSON frames accurately');
    console.log('[PASS] Verified RFC 6455 masked WebSocket frame decoder.');

    // 3. Verify SoundEngine exported API surface
    const sound = new SoundEngine();
    ['playJump', 'playDoubleJump', 'playOof', 'playCheckpoint', 'playCoin',
     'playBounce', 'playBoost', 'playVictory', 'playWin', 'playClick',
     'playSwordSlash', 'playStep', 'playSparkle'].forEach((fn) => {
        assert.strictEqual(typeof sound[fn], 'function', `SoundEngine missing method ${fn}`);
    });
    console.log('[PASS] Verified SoundEngine exported methods and aliases.');

    // 4. Verify RobloxKeybindManager conflict detection and matching
    const kb = new RobloxKeybindManager(null);
    assert.strictEqual(kb.findConflict('grapple', 'KeyH'), null, 'Key assigned to same action should not conflict');
    assert.strictEqual(kb.findConflict('grapple', 'Space'), 'jump', 'Duplicate Space key should report jump conflict');
    assert.strictEqual(kb.matches('potions', { code: 'KeyY' }), true, 'Potions keybind should match KeyY');
    console.log('[PASS] Verified RobloxKeybindManager conflict detection and key matching.');

    // 5. Verify HTTP Server endpoints (/health, /api/stats, /, 404)
    await new Promise((resolve, reject) => {
        server.listen(0, '127.0.0.1', async () => {
            try {
                const { port } = server.address();
                const base = `http://127.0.0.1:${port}`;

                const healthRes = await httpGet(`${base}/health`);
                assert.strictEqual(healthRes.status, 200);
                const healthJson = JSON.parse(healthRes.body);
                assert.strictEqual(healthJson.status, 'ok');
                assert.strictEqual(healthJson.activeClients, 0);

                const statsRes = await httpGet(`${base}/api/stats`);
                assert.strictEqual(statsRes.status, 200);
                const statsJson = JSON.parse(statsRes.body);
                assert.strictEqual(statsJson.stagesSupported, 17);
                assert.strictEqual(statsJson.totalClients, 0);

                const homeRes = await httpGet(`${base}/`);
                assert.strictEqual(homeRes.status, 200);
                assert(homeRes.body.includes('<canvas') || homeRes.body.includes('canvas-container'));

                const notFoundRes = await httpGet(`${base}/does-not-exist-123.js`);
                assert.strictEqual(notFoundRes.status, 404);

                console.log('[PASS] Verified /health, /api/stats, /, and 404 HTTP server routes.');
                resolve();
            } catch (err) {
                reject(err);
            } finally {
                server.close();
            }
        });
    });

    console.log('ALL AUTOMATED VERIFICATION CHECKS PASSED!');
}

runTests().catch((err) => {
    console.error('[FAIL]', err);
    process.exit(1);
});
