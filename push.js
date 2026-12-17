'use strict';
/* Web Push with no packages: VAPID (RFC 8292) signing and aes128gcm payload encryption (RFC 8291) using Node's crypto. */
const crypto = require('crypto');
const b64u = b => Buffer.from(b).toString('base64url');
const unb64u = s => Buffer.from(String(s || ''), 'base64url');
// Only real browser push services are ever contacted: the endpoint comes from the learner's device, so it must not point anywhere else.
const HOSTS = ['fcm.googleapis.com', 'android.googleapis.com', 'push.services.mozilla.com', 'notify.windows.com', 'push.apple.com'];
function okEndpoint(e) {
  try {
    const u = new URL(e);
    if (String(e).length > 700) return false;
    if (process.env.PUSH_TEST_LOCAL === '1' && u.hostname === '127.0.0.1') return true;
    return u.protocol === 'https:' && HOSTS.some(h => u.hostname === h || u.hostname.endsWith('.' + h));
  } catch (x) { return false; }
}
function createPush(getDb, save, subject) {
  function vapid() {
    const db = getDb();
    let v = db.docs['push/vapid'];
    if (!v) {
      const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
      const j = publicKey.export({ format: 'jwk' });
      v = { priv: privateKey.export({ format: 'jwk' }), pub: b64u(Buffer.concat([Buffer.from([4]), unb64u(j.x), unb64u(j.y)])) };
      db.docs['push/vapid'] = v; save();
    }
    return v;
  }
  function encrypt(payload, uaPub, authSecret) {
    const ecdh = crypto.createECDH('prime256v1'), asPub = ecdh.generateKeys(), secret = ecdh.computeSecret(uaPub), salt = crypto.randomBytes(16);
    const ikm = Buffer.from(crypto.hkdfSync('sha256', secret, authSecret, Buffer.concat([Buffer.from('WebPush: info\0'), uaPub, asPub]), 32));
    const cek = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16));
    const nonce = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12));
    const c = crypto.createCipheriv('aes-128-gcm', cek, nonce);
    const ct = Buffer.concat([c.update(Buffer.concat([Buffer.from(payload), Buffer.from([2])])), c.final(), c.getAuthTag()]);
    const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
    return Buffer.concat([salt, rs, Buffer.from([asPub.length]), asPub, ct]);
  }
  function jwt(aud) {
    const v = vapid(), key = crypto.createPrivateKey({ key: v.priv, format: 'jwk' });
    const data = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64u(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject }));
    return data + '.' + b64u(crypto.sign('sha256', Buffer.from(data), { key, dsaEncoding: 'ieee-p1363' }));
  }
  /* resolves the HTTP status (201 = queued; 404 or 410 = the device is gone) */
  async function send(sub, payload, opt) {
    opt = opt || {};
    if (!sub || !okEndpoint(sub.endpoint) || !sub.keys) return 400;
    const body = encrypt(payload, unb64u(sub.keys.p256dh), unb64u(sub.keys.auth)), ac = new AbortController(), t = setTimeout(() => ac.abort(), 12000);
    try {
      const res = await fetch(sub.endpoint, { method: 'POST', signal: ac.signal, body, headers: { Authorization: 'vapid t=' + jwt(new URL(sub.endpoint).origin) + ', k=' + vapid().pub, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(opt.ttl || 43200), Urgency: opt.urgency || 'normal' } });
      return res.status;
    } catch (e) { return 0; } finally { clearTimeout(t); }
  }
  return { send, publicKey: () => vapid().pub, okEndpoint, encrypt };
}
module.exports = { createPush, okEndpoint };
