/* خادم «بوصلة الفني»: النسخ والتحديث الإجباري، المفاتيح، الإعلانات، الإحصائيات، الأعطال.
   الأسرار (ADMIN_PASS, CI_KEY) في Cloudflare فقط. لا تصل هون أي مواقع أو أبراج. */
import { DurableObject } from 'cloudflare:workers';
import ADMIN from './admin.html';
import HOME from './home.html';

const enc = new TextEncoder();
const SAT = 'https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token=';
const FEAT = ['sun', 'map', 'best', 'path', 'sig', 'imp', 'beep', 'sat', 'poi', 'tw'];
const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type,x-tok', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...H, 'content-type': 'application/json; charset=utf-8' } });
const page = h => new Response(h, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src data:; base-uri 'none'; form-action 'none'" } });
const S = (x, n) => String(x == null ? '' : x).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').slice(0, n);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
async function same(a, b) { if (!a || !b) return false; const [x, y] = await Promise.all([sha(a), sha(b)]); let d = 0; for (let i = 0; i < 64; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i); return d === 0; }
async function mac(k, m) { const c = await crypto.subtle.importKey('raw', enc.encode(k), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', c, enc.encode(m))); }
async function token(env) { const e = Date.now() + 90 * 864e5; return e + '.' + await mac('tok:' + env.ADMIN_PASS, String(e)); }
async function isAdm(env, t) { const m = /^(\d{13})\.([0-9a-f]{64})$/.exec(t || ''); return !!(env.ADMIN_PASS && m && +m[1] > Date.now() && await same(m[2], await mac('tok:' + env.ADMIN_PASS, m[1]))); }
async function body(q, max = 16384) { const t = await q.text(); if (t.length > max) throw 'big'; const j = JSON.parse(t || '{}'); if (!j || typeof j !== 'object') throw 'bad'; return j; }
const day = (t = Date.now()) => new Date(t + 3 * 36e5).toISOString().slice(0, 10);

const nextDigest = () => { const d = new Date(); d.setUTCHours(17, 7, 0, 0); return d.getTime() <= Date.now() + 6e4 ? d.getTime() + 864e5 : d.getTime(); };
let mem = null, memAt = 0;   // الإعدادات العامة بالذاكرة دقيقة، حتى ما نقرا القاعدة مع كل فتحة

export default {
  async fetch(q, env) {
    const u = new URL(q.url), p = u.pathname, db = () => env.DB.get(env.DB.idFromName('main'));
    if (q.method === 'OPTIONS') return new Response(null, { headers: H });
    try {
      const adm = p === '/c' || p.startsWith('/a/') ? await isAdm(env, q.headers.get('x-tok')) : false;
      if (q.method === 'GET') {
        if (p === '/admin') return page(ADMIN);
        if (p === '/c') {
          if (!mem || Date.now() - memAt > 60000) { mem = await db().cfg(); memAt = Date.now(); }
          const o = { ok: true, ...mem.pub }; o.dev = adm;
          if (adm) { o.test = mem.test; }
          return J(o);
        }
        if (p === '/dl') { const l = await db().dl(); return l ? new Response(null, { status: 302, headers: { location: l, 'cache-control': 'no-store' } }) : page('<meta charset=utf-8><body dir=rtl style="font-family:system-ui;padding:40px">التطبيق لسا ما انتشر.'); }
        if (p === '/') { const c = await db().cfg(); return page(HOME.replaceAll('{{VER}}', c.pub.pub ? S(c.pub.pub.ver, 12).replace(/[^\d.]/g, '') : '').replaceAll('{{OFF}}', c.pub.pub ? '' : 'disabled')); }
        if (p === '/dem') return dem(u);
      }
      if (q.method === 'POST') {
        const ip = q.headers.get('cf-connecting-ip') || '';
        if (p === '/a/login') {
          if (!env.ADMIN_PASS) return J({ err: 'كلمة سر الإدارة مو مضبوطة بالسيرفر' });
          if (!await db().tryIp(await sha('ip' + ip))) return J({ err: 'محاولات كتيرة، جرّب بعد ربع ساعة' }, 429);
          const b = await body(q); if (!await same(S(b.key, 200), env.ADMIN_PASS)) return J({ err: 'كلمة السر غلط' }, 403);
          await db().okIp(await sha('ip' + ip)); return J({ ok: true, tok: await token(env) });
        }
        if (p === '/ping' || p === '/crash' || p === '/fb') {
          const r = await db()[p.slice(1)](await body(q));
          if (r.tg) await tg(env, r.tg); delete r.tg; return J(r, r.err ? 429 : 200);
        }
        if (p === '/ci/build') { if (!await same(q.headers.get('x-key'), env.CI_KEY)) return J({ err: 'key' }, 403); mem = null; return J(await db().build(await body(q, 60000))); }
        if (p.startsWith('/a/')) { if (!adm) return J({ err: 'login' }, 403); const f = p.slice(3); if (!/^(state|publish|min|off|msg|map|sat|annAdd|annDel|crDel|crFix|fbDel)$/.test(f)) return J({ err: '404' }, 404); const r = await db()['a_' + f](await body(q)); mem = null; return J(r); }
      }
      return J({ err: '404' }, 404);
    } catch (e) { return J({ err: e === 'big' || e === 'bad' || e instanceof SyntaxError ? 'bad' : 'server' }, e === 'big' || e === 'bad' || e instanceof SyntaxError ? 400 : 500); }
  }
};

/* احتياط لخريطة الارتفاعات إذا أمازون محجوب عند المستخدم */
async function dem(u) {
  const x = +u.searchParams.get('x'), y = +u.searchParams.get('y');
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x > 4095 || y > 4095) return J({ err: 'bad' }, 400);
  const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/${x}/${y}.png`, { cf: { cacheEverything: true, cacheTtl: 2592000 } });
  return r.ok ? new Response(r.body, { headers: { ...H, 'content-type': 'image/png', 'cache-control': 'public,max-age=2592000' } }) : J({ err: 'dem' }, 502);
}
async function tg(env, t) { if (!env.TG_BOT_TOKEN || !env.TG_CHAT_ID) return; try { await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: env.TG_CHAT_ID, text: t.slice(0, 3500) }) }); } catch (e) { } }

export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.q = ctx.storage.sql;
    if (env.TG_BOT_TOKEN && ctx.storage.getAlarm) ctx.blockConcurrencyWhile(async () => { if (await ctx.storage.getAlarm() == null) await ctx.storage.setAlarm(nextDigest()); });
    this.q.exec(`CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY,v TEXT);
      CREATE TABLE IF NOT EXISTS builds(code INTEGER PRIMARY KEY,ver TEXT,url TEXT,sha TEXT,size INTEGER,notes TEXT,dev TEXT,t INTEGER);
      CREATE TABLE IF NOT EXISTS dev(id TEXT PRIMARY KEY,first INTEGER,last INTEGER,code INTEGER,ver TEXT,model TEXT,sdk INTEGER) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS days(d TEXT PRIMARY KEY,new INTEGER DEFAULT 0,act INTEGER DEFAULT 0,dl INTEGER DEFAULT 0,cr INTEGER DEFAULT 0,fb INTEGER DEFAULT 0) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS crash(sig TEXT PRIMARY KEY,n INTEGER,first INTEGER,last INTEGER,said INTEGER,ver TEXT,model TEXT,sdk INTEGER,m TEXT,s TEXT,fix TEXT) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS ann(id INTEGER PRIMARY KEY AUTOINCREMENT,t INTEGER,title TEXT,body TEXT);
      CREATE TABLE IF NOT EXISTS fb(id INTEGER PRIMARY KEY AUTOINCREMENT,t INTEGER,ver TEXT,model TEXT,m TEXT);
      CREATE TABLE IF NOT EXISTS ip(h TEXT PRIMARY KEY,n INTEGER,t INTEGER) WITHOUT ROWID;`);
  }
  /* ملخص يومي الساعة 8 مساءً بتوقيت سوريا (منبّه داخلي، ما بيستهلك من حد الـ cron المشترك) */
  async alarm() { const t = this.digest(); if (t) await tg(this.env, t); await this.ctx.storage.setAlarm(nextDigest()); }
  all(s, ...a) { return this.q.exec(s, ...a).toArray(); }
  one(s, ...a) { return this.all(s, ...a)[0]; }
  get(k, d) { const r = this.one('SELECT v FROM kv WHERE k=?', k); return r ? JSON.parse(r.v) : d; }
  put(k, v) { this.q.exec('INSERT INTO kv VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, JSON.stringify(v)); }
  inc(c, n = 1) { this.q.exec(`INSERT INTO days(d,${c}) VALUES(?,?) ON CONFLICT(d) DO UPDATE SET ${c}=${c}+excluded.${c}`, day(), n); }
  today(c) { const r = this.one(`SELECT ${c} v FROM days WHERE d=?`, day()); return r ? r.v : 0; }
  bld(code) { const r = code ? this.one('SELECT ver,code,url,sha,size,notes,dev FROM builds WHERE code=?', code) : null; return r || null; }
  cfg() {
    const b = this.bld(this.get('pub', 0)), t = this.one('SELECT ver,code,url,sha,size,notes,dev FROM builds ORDER BY code DESC LIMIT 1') || null; if (b) delete b.dev;
    return { pub: { pub: b, min: this.get('min', 0), off: this.get('off', []), msg: this.get('msg', ''), map: this.get('map', {}).u || '', mapAt: this.get('map', {}).a || '', sat: this.get('sat', {}).k ? { u: SAT + encodeURIComponent(this.get('sat', {}).k) } : null, ann: this.all('SELECT id,t,title,body FROM ann ORDER BY id DESC LIMIT 20') }, test: t };
  }
  dl() { const b = this.bld(this.get('pub', 0)); if (!b) return null; this.inc('dl'); return b.url; }
  tryIp(h) { const n = Date.now(); this.q.exec('DELETE FROM ip WHERE t<?', n - 9e5); const r = this.one('SELECT n FROM ip WHERE h=?', h); if (r && r.n >= 8) return false; this.q.exec('INSERT INTO ip VALUES(?,1,?) ON CONFLICT(h) DO UPDATE SET n=n+1', h, n); return true; }
  okIp(h) { this.q.exec('DELETE FROM ip WHERE h=?', h); }
  ping(b) {
    if (!/^[0-9a-f]{32}$/.test(b.id || '')) return { ok: false }; const n = Date.now(), r = this.one('SELECT last FROM dev WHERE id=?', b.id);
    if (r && day(r.last) === day(n)) return { ok: true }; if (!r && this.today('new') >= 1000) return { err: 'busy' };
    this.q.exec('INSERT INTO dev VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET last=excluded.last,code=excluded.code,ver=excluded.ver,model=excluded.model,sdk=excluded.sdk', b.id, n, n, (b.code | 0), S(b.ver, 12), S((b.brand || '') + ' ' + (b.model || ''), 50).trim(), (b.sdk | 0));
    if (!r) this.inc('new'); this.inc('act'); return { ok: true };
  }
  async crash(b) {
    if (this.today('cr') >= 300) return { ok: true }; const m = S(b.m, 300).replace(/-?\d+\.\d{3,}/g, '#'), s = S(String(b.s || '').replace(/-?\d+\.\d{3,}/g, '#').replace(/\r/g, ''), 4000), n = Date.now(); if (!m) return { ok: true };
    const sig = (await sha(m + '|' + S(b.ver, 12))).slice(0, 16), r = this.one('SELECT n,said,fix FROM crash WHERE sig=?', sig); this.inc('cr');
    if (!r && this.one('SELECT COUNT(*) n FROM crash').n >= 300) return { ok: true };
    const say = !r || (!r.fix && n - r.said > 432e5);
    this.q.exec('INSERT INTO crash VALUES(?,1,?,?,?,?,?,?,?,?,NULL) ON CONFLICT(sig) DO UPDATE SET n=n+1,last=excluded.last,said=?,model=excluded.model,sdk=excluded.sdk', sig, n, n, n, S(b.ver, 12), S(b.model, 50), (b.sdk | 0), m, s, say ? n : (r ? r.said : n));
    return say ? { ok: true, tg: `🧭 بوصلة الفني • عطل${r ? ` تكرر ${r.n + 1} مرة` : ' جديد'}\nالنسخة ${S(b.ver, 12)} • ${S(b.model, 50)} • Android SDK ${b.sdk | 0}\n${m}` } : { ok: true };
  }
  fb(b) { const m = S(b.t, 600).trim(); if (m.length < 4) return { ok: false }; if (this.today('fb') >= 100) return { err: 'في رسائل كتيرة اليوم، جرّب بكرا' }; this.inc('fb'); this.q.exec('INSERT INTO fb(t,ver,model,m) VALUES(?,?,?,?)', Date.now(), S(b.ver, 12), S(b.model, 50), m); this.q.exec('DELETE FROM fb WHERE id<=(SELECT MAX(id)-500 FROM fb)'); return { ok: true, tg: `🧭 بوصلة الفني • رسالة من فني\n${S(b.ver, 12)} • ${S(b.model, 50)}\n${m}` }; }
  build(b) {
    const c = b.code | 0; if (c < 1 || !/^\d+(\.\d+)*$/.test(b.ver || '') || !/^https:\/\/github\.com\/makanona-team\/bosla-alfanni\/releases\/download\//.test(b.url || '') || !/^[0-9a-f]{64}$/.test(b.sha || '') || !(b.size > 0)) return { ok: false, err: 'bad' };
    const o = this.one('SELECT sha FROM builds WHERE code=?', c); if (o) return { ok: o.sha === b.sha, err: o.sha === b.sha ? undefined : 'نفس رقم النسخة ببصمة مختلفة' };
    const mx = this.one('SELECT MAX(code) c FROM builds').c || 0; if (c < mx) return { ok: false, err: 'رقم النسخة أقل من الموجود' };
    this.q.exec('INSERT INTO builds VALUES(?,?,?,?,?,?,?,?)', c, b.ver, b.url, b.sha, b.size, S(String(b.notes || '').replace(/\n/g, '\u2028'), 3000).replace(/\u2028/g, '\n'), S(String(b.dev || '').replace(/\n/g, '\u2028'), 3000).replace(/\u2028/g, '\n'), Date.now()); return { ok: true };
  }
  /* ===== الإدارة ===== */
  a_state() {
    const n = Date.now(), g = (c, l = 12) => this.all(`SELECT ${c} k,COUNT(*) n FROM dev GROUP BY 1 ORDER BY 2 DESC LIMIT ${l}`), s = this.one('SELECT COUNT(*) all_,SUM(last>?) d1,SUM(last>?) d7,SUM(last>?) d30 FROM dev', n - 864e5, n - 7 * 864e5, n - 30 * 864e5), min = this.get('min', 0);
    return { ok: true, pub: this.get('pub', 0), min, off: this.get('off', []), msg: this.get('msg', ''), map: this.get('map', {}), sat: { t: this.get('sat', {}).t || 0 }, feat: FEAT, builds: this.all('SELECT code,ver,url,size,notes,dev,t FROM builds ORDER BY code DESC LIMIT 20'), st: { ...s, old: this.one('SELECT COUNT(*) n FROM dev WHERE code<? AND last>?', min, n - 30 * 864e5).n, dl: this.one('SELECT COALESCE(SUM(dl),0) n FROM days').n }, vers: g('ver'), models: g('model'), sdks: g('sdk'), days: this.all('SELECT * FROM days ORDER BY d DESC LIMIT 30').reverse(), crash: this.all('SELECT * FROM crash ORDER BY last DESC LIMIT 60'), ann: this.all('SELECT * FROM ann ORDER BY id DESC LIMIT 50'), fb: this.all('SELECT * FROM fb ORDER BY id DESC LIMIT 60') };
  }
  a_publish(b) { const x = this.bld(b.code | 0); if (!x) return { err: 'النسخة مو موجودة' }; if (x.code < this.get('min', 0)) return { err: 'هالنسخة أقل من الحد الأدنى الإجباري. نزّل الحد الأدنى أول' }; this.put('pub', x.code); return { ok: true }; }
  a_min(b) { const c = b.code | 0, p = this.get('pub', 0); if (c && !p) return { err: 'انشر نسخة أول' }; if (c > p) return { err: 'ما بيصير الحد الأدنى أعلى من النسخة المنشورة' }; this.put('min', Math.max(0, c)); return { ok: true }; }
  a_off(b) { this.put('off', (Array.isArray(b.off) ? b.off : []).filter(x => FEAT.includes(x))); return { ok: true }; }
  a_msg(b) { this.put('msg', S(b.msg, 200).trim()); return { ok: true }; }
  a_map(b) { const u = S(b.u, 300).trim(); if (u && !(/^https:\/\/[a-zA-Z0-9.-]+\/\S*$/.test(u) && ['{z}', '{x}', '{y}'].every(k => u.includes(k)))) return { err: 'الرابط لازم يبدأ بـ https ويكون فيه {z} و{x} و{y}' }; if (u && !S(b.a, 80).trim()) return { err: 'اكتب اسم مصدر الخريطة (حقوقها)' }; this.put('map', u ? { u, a: S(b.a, 80).trim() } : {}); return { ok: true }; }
  /* مفتاح ArcGIS: منجرّبه على صورة حقيقية قبل ما نحفظه */
  async a_sat(b) {
    const k = S(b.key, 1200).trim(); if (!k) { this.put('sat', {}); return { ok: true }; } if (!/^[\w.|~+\/=-]{20,1200}$/.test(k)) return { err: 'المفتاح مو صحيح، انسخه كامل بلا فراغات' };
    let r; try { r = await fetch(SAT.replace('{z}', '12').replace('{y}', '1616').replace('{x}', '2504') + encodeURIComponent(k)); } catch (e) { return { err: 'ما قدرت أوصل لـ ArcGIS، جرّب بعد شوي' }; }
    if (!r.ok || !/^image\//.test(r.headers.get('content-type') || '')) return { err: `ArcGIS رفض المفتاح (${r.status}). تأكد إنك فعّلت صلاحية Static basemap tiles` };
    this.put('sat', { k, t: Date.now() }); return { ok: true };
  }
  a_annAdd(b) { const t = S(b.title, 80).trim(); if (!t) return { err: 'اكتب عنوان' }; this.q.exec('INSERT INTO ann(t,title,body) VALUES(?,?,?)', Date.now(), t, String(b.body || '').slice(0, 1000).trim()); return { ok: true }; }
  a_annDel(b) { this.q.exec('DELETE FROM ann WHERE id=?', b.id | 0); return { ok: true }; }
  a_crDel(b) { this.q.exec('DELETE FROM crash WHERE sig=?', S(b.sig, 16)); return { ok: true }; }
  a_crFix(b) { this.q.exec('UPDATE crash SET fix=? WHERE sig=?', S(b.fix, 300).trim() || null, S(b.sig, 16)); return { ok: true }; }
  a_fbDel(b) { this.q.exec('DELETE FROM fb WHERE id=?', b.id | 0); return { ok: true }; }
  digest() { const d = this.one('SELECT * FROM days WHERE d=?', day()); if (!d) return ''; const s = this.one('SELECT COUNT(*) n FROM dev').n; return `🧭 بوصلة الفني • ملخص اليوم\n📲 تنصيبات جديدة: ${d.new}\n👥 نشطين: ${d.act}\n⬇️ تنزيلات: ${d.dl}\n🐞 أعطال: ${d.cr}\n📝 رسائل: ${d.fb}\nالمجموع: ${s} تنصيب`; }
}
