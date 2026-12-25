// يفحص التطبيق الحقيقي على محاكي أندرويد: WebView والجسر والحساسات والبلاطات من النت
import { execFileSync as X } from 'node:child_process'; import { writeFileSync, mkdirSync } from 'node:fs';
const P = 'com.feras.bosla', adb = (...a) => X('adb', a, { maxBuffer: 64 << 20 }).toString(), W = ms => new Promise(r => setTimeout(r, ms)); mkdirSync('shots', { recursive: true });
const shot = n => writeFileSync(`shots/${n}.png`, X('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 64 << 20 })); let bad = 0; const ok = (n, c, x = '') => { console.log(c ? 'OK  ' : 'BAD ', n, x); if (!c) bad++; };
adb('logcat', '-c'); for (const p of ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION']) adb('shell', 'pm', 'grant', P, 'android.permission.' + p); adb('shell', 'settings', 'put', 'secure', 'location_mode', '3');
adb('shell', 'am', 'start', '-W', '-n', P + '/.MainActivity'); await W(8000);
async function conn() { const pid = adb('shell', 'pidof', P).trim(); adb('forward', 'tcp:9333', 'localabstract:webview_devtools_remote_' + pid); const l = await (await fetch('http://127.0.0.1:9333/json')).json(); const s = new WebSocket(l.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise((r, j) => { s.onopen = r; s.onerror = j; }); let id = 0; const q = {}; s.onmessage = m => { const d = JSON.parse(m.data); if (q[d.id]) { q[d.id](d.result); delete q[d.id]; } }; return e => new Promise((r, j) => { const i = ++id; q[i] = v => { if (v.exceptionDetails) { console.log('JS', JSON.stringify(v.exceptionDetails).slice(0, 400)); r(undefined); } else r(v.result.value); }; s.send(JSON.stringify({ id: i, method: 'Runtime.evaluate', params: { expression: e, awaitPromise: true, returnByValue: true } })); setTimeout(() => r('TIMEOUT'), 40000); }); }
const up = async j => { for (let i = 0; i < 40; i++) { if (await j("typeof DB!=='undefined'&&!!document.querySelector('#tabs button')") === true) return; await W(1500); } console.log('BAD  الصفحة ما فتحت'); };
let J = await conn(); await up(J); shot('a_first'); ok('معلومات الجهاز', await J('INFO.ver+" "+INFO.sdk+" mag="+INFO.mag')); console.log('webview', await J('navigator.userAgent'));
await J(`DB.pts=[{id:'test1',n:'برج الشمال',k:'t',la:35.36,lo:40.141,m:20},{id:'test2',n:'برج الشرق',k:'t',la:35.33,lo:40.2,m:25}];save();draw()`); ok('الحفظ بملف', (await J("N.load('db')")).includes('test2'));
const el = await J('dshElev(35.33,40.14).catch(e=>String(e))'); ok('ارتفاع حقيقي لدير الزور (180-260 م)', el > 180 && el < 260, el); ok('محفوظ بالموبايل', await J('N.used()>10000'));
ok('خريطة OSM', await J("fetch('/map/14/10018/6464.png').then(r=>r.status)") === 200); ok('مسار غلط ممنوع', await J("fetch('/../../x').then(r=>r.status)") === 404);
const sen = (a, m) => { adb('emu', 'sensor', 'set', 'acceleration', a); adb('emu', 'sensor', 'set', 'magnetic-field', m); };
sen('0:0:9.81', '0:26:-39'); await J('dshGo()'); for (let i = 0; i < 6; i++) { adb('emu', 'geo', 'fix', '40.15', '35.33'); await W(1500); }
ok('GPS واصل', await J('DSH.pos&&Math.abs(DSH.pos[0]-35.33)<.001&&Math.abs(DSH.pos[1]-40.15)<.001'), JSON.stringify(await J('DSH.pos')));
const hd = async () => { await W(22000); return J('DSH.hdAt&&Date.now()-DSH.hdAt<1500?DSH.mag:null'); }, near = (a, b) => a != null && Math.abs(((a - b + 540) % 360) - 180) < 12;
let h = await hd(); ok('رأس الموبايل شمال', near(h, 0), h); console.log('field', await J('JSON.stringify([DSH.mg,DSH.mac,DSH.mode,DSH.pit])')); shot('b_north');
sen('0:0:9.81', '-26:0:-39'); h = await hd(); ok('رأس الموبايل شرق = 90', near(h, 90), h); shot('c_east');
sen('0:9.81:0', '0:-39:-26'); h = await hd(); ok('واقف وضهره للشمال = 0', near(h, 0), h + ' ' + await J('DSH.mode+" pit="+DSH.pit')); shot('d_cam');
sen('0:0:9.81', '0:26:-39'); await J("dshPick('test2');dshTab('path')"); await W(6000); ok('الطريق انحسب من أرض حقيقية', await J("!!DSH.path&&$('#pt_o').innerText.length>40"), await J("$('#pt_o').innerText.slice(-200)")); shot('e_path');
await J("dshTab('best')"); await J('dshBest()'); ok('ترتيب الأبراج', await J("$('#bs_o').innerText.includes('برج')")); shot('f_best');
await J("dshTab('job')"); await W(1500); shot('g_job'); await J("dshTab('aim');dshPosMap()"); await W(6000); ok('الخريطة رسمت', await J("document.querySelectorAll('#pm_m img.leaflet-tile-loaded').length>1")); shot('h_map');
adb('shell', 'input', 'keyevent', '4'); await W(800); ok('رجوع سكّر الخريطة', await J("$('#cmp_pm').innerHTML===''"));
adb('shell', 'input', 'keyevent', '3'); await W(2500); adb('shell', 'am', 'start', '-n', P + '/.MainActivity'); await W(3500); ok('رجع الحساس بعد الخلفية', await J('Date.now()-DSH.hdAt<1500'));
adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', "'geo:0,0?q=35.4,40.3(Tower)'", P); await W(2500); ok('موقع من تطبيق تاني', await J('PE&&PE.la===35.4&&PE.lo===40.3')); shot('i_geo');
adb('shell', 'input', 'keyevent', '4'); await J("dshTab('more')"); await W(800); shot('j_more'); await J("dshGo()");
adb('shell', 'am', 'force-stop', P); adb('shell', 'am', 'start', '-W', '-n', P + '/.MainActivity'); await W(6000); J = await conn(); await up(J); ok('البيانات باقية بعد الإغلاق', await J('DB.pts.length') === 2); ok('بلا أعطال', await J('ERR.length') === 0, JSON.stringify(await J('ERR')));
const lg = adb('logcat', '-d'); const er = lg.split('\n').filter(l => /BOSLA_JS|FATAL EXCEPTION|AndroidRuntime.*com\.feras/.test(l)); ok('سجل أندرويد نظيف', !er.length, er.slice(0, 8).join('\n')); console.log(bad ? `BAD total ${bad}` : 'EMU ALL OK'); process.exit(bad ? 1 : 0);
