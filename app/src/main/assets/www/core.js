/* بوصلة الفني: حساب التوجيه والطريق والإشارة.
   الحساس ← تنعيم مزدوج ← تصحيح الشمال (WMM2025) ← معايرة. الارتفاعات: Terrain Tiles z12 محفوظة بالموبايل. */
const R2D=180/Math.PI,D2R=Math.PI/180;
const n180=x=>((x+540)%360+360)%360-180,n360=x=>((x%360)+360)%360;
function dshBear(a,b){const f1=a[0]*D2R,f2=b[0]*D2R,dl=(b[1]-a[1])*D2R;const y=Math.sin(dl)*Math.cos(f2),x=Math.cos(f1)*Math.sin(f2)-Math.sin(f1)*Math.cos(f2)*Math.cos(dl);return (Math.atan2(y,x)*R2D+360)%360;}
function dshDist(a,b){const R=6371000,f1=a[0]*D2R,f2=b[0]*D2R,df=(b[0]-a[0])*D2R,dl=(b[1]-a[1])*D2R;const h=Math.sin(df/2)**2+Math.cos(f1)*Math.cos(f2)*Math.sin(dl/2)**2;return 2*R*Math.asin(Math.sqrt(h));}
const dshDirN=b=>['شمال','شمال شرق','شرق','جنوب شرق','جنوب','جنوب غرب','غرب','شمال غرب'][Math.round(b/45)%8];
const dshKm=m=>m==null?'—':m<1000?Math.round(m)+' م':(m/1000).toFixed(m<10000?2:1)+' كم';
const dshDg=(x,d=1)=>{const v=Math.abs(x).toFixed(d);return v+'°\u200e';};
/* انحراف الشمال المغناطيسي: WMM2025 (صالح لنهاية 2029) — مطابق لقيم الفحص الرسمية */
const WMMC=[[1,0,-29351.8,0,12,0],[1,1,-1410.8,4545.4,9.7,-21.5],[2,0,-2556.6,0,-11.6,0],[2,1,2951.1,-3133.6,-5.2,-27.7],[2,2,1649.3,-815.1,-8,-12.1],[3,0,1361,0,-1.3,0],[3,1,-2404.1,-56.6,-4.2,4],[3,2,1243.8,237.5,.4,-.3],[3,3,453.6,-549.5,-15.6,-4.1],[4,0,895,0,-1.6,0],[4,1,799.5,278.6,-2.4,-1.1],[4,2,55.7,-133.9,-6,4.1],[4,3,-281.1,212,5.6,1.6],[4,4,12.1,-375.6,-7,-4.4],[5,0,-233.2,0,.6,0],[5,1,368.9,45.4,1.4,-.5],[5,2,187.2,220.2,0,2.2],[5,3,-138.7,-122.9,.6,.4],[5,4,-142,43,2.2,1.7],[5,5,20.9,106.1,.9,1.9],[6,0,64.4,0,-.2,0],[6,1,63.8,-18.4,-.4,.3],[6,2,76.9,16.8,.9,-1.6],[6,3,-115.7,48.8,1.2,-.4],[6,4,-40.9,-59.8,-.9,.9],[6,5,14.9,10.9,.3,.7],[6,6,-60.7,72.7,.9,.9],[7,0,79.5,0,0,0],[7,1,-77,-48.9,0,0],[7,2,-8.8,-14.4,0,0],[7,3,59.3,-1,0,0],[7,4,15.8,23.4,0,0],[7,5,2.5,-7.4,0,0],[7,6,-11.1,-25.1,0,0],[7,7,14.2,-2.3,0,0],[8,0,23.2,0,0,0],[8,1,10.8,7.1,0,0],[8,2,-17.5,-12.6,0,0],[8,3,2,11.4,0,0],[8,4,-21.7,-9.7,0,0],[8,5,16.9,12.7,0,0],[8,6,15,0.7,0,0],[8,7,-16.8,-5.2,0,0],[8,8,0.9,3.9,0,0],[9,0,4.6,0,0,0],[9,1,7.8,-24.8,0,0],[9,2,3,12.2,0,0],[9,3,-0.2,8.3,0,0],[9,4,-2.5,-3.3,0,0],[9,5,-13.1,-5.2,0,0],[9,6,2.4,7.2,0,0],[9,7,8.6,-0.6,0,0],[9,8,-8.7,0.8,0,0],[9,9,-12.9,10,0,0],[10,0,-1.3,0,0,0],[10,1,-6.4,3.3,0,0],[10,2,0.2,0,0,0],[10,3,2,2.4,0,0],[10,4,-1,5.3,0,0],[10,5,-0.6,-9.1,0,0],[10,6,-0.9,0.4,0,0],[10,7,1.5,-4.2,0,0],[10,8,0.9,-3.8,0,0],[10,9,-2.7,0.9,0,0],[10,10,-3.9,-9.1,0,0],[11,0,2.9,0,0,0],[11,1,-1.5,0,0,0],[11,2,-2.5,2.9,0,0],[11,3,2.4,-0.6,0,0],[11,4,-0.6,0.2,0,0],[11,5,-0.1,0.5,0,0],[11,6,-0.6,-0.3,0,0],[11,7,-0.1,-1.2,0,0],[11,8,1.1,-1.7,0,0],[11,9,-1,-2.9,0,0],[11,10,-0.2,-1.8,0,0],[11,11,2.6,-2.3,0,0],[12,0,-2,0,0,0],[12,1,-0.2,-1.3,0,0],[12,2,0.3,0.7,0,0],[12,3,1.2,1,0,0],[12,4,-1.3,-1.4,0,0],[12,5,0.6,0,0,0],[12,6,0.6,0.6,0,0],[12,7,0.5,-0.1,0,0],[12,8,-0.1,0.8,0,0],[12,9,-0.4,0.1,0,0],[12,10,-0.2,-1,0,0],[12,11,-1.3,0.1,0,0],[12,12,-0.7,0.2,0,0]];
/* موقع الشمس (اتجاه وارتفاع) */
function dshSun(ms,la,lo){const d=ms/86400000+2440587.5-2451545,g=(357.529+.98560028*d)*D2R,q=280.459+.98564736*d,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*D2R,e=(23.439-.00000036*d)*D2R,ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dc=Math.asin(Math.sin(e)*Math.sin(L)),gm=(280.46061837+360.98564736629*d+lo)*D2R,H=gm-ra,f=la*D2R;
  const al=Math.asin(Math.sin(f)*Math.sin(dc)+Math.cos(f)*Math.cos(dc)*Math.cos(H)),az=Math.atan2(-Math.sin(H),Math.tan(dc)*Math.cos(f)-Math.sin(f)*Math.cos(H));return {az:n360(az*R2D),al:al*R2D};}
/* الأهداف والارتفاعات المحفوظة */
const dshT=()=>dshTargets().find(x=>x.id===DSH.sel);
/* ---------- 🧭 التوجيه ---------- */
function dshAimH(){return `<div class="card"><div id="cmp_q" style="text-align:center;font-size:12.5px;min-height:1.7em"></div>
    <div style="display:flex;justify-content:center;margin:8px 0 6px">${dshDialSvg()}</div>
    <div id="cmp_big" style="text-align:center;font-size:17px;font-weight:700;min-height:1.7em"></div>
    <div id="cmp_on" style="text-align:center;font-size:13px"></div><div id="cmp_md" class="muted" style="text-align:center;font-size:12px;min-height:1.6em"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">
      ${[['az','زاوية الهدف'],['dm','المسافة للهدف'],['hd','اتجاه الموبايل الآن'],['ac','دقة موقعك']].map(([k,l])=>`<div class="kpi" style="padding:9px;margin-bottom:0;height:68px;overflow:hidden"><div class="l nw">${l}</div><div class="v nw tn" id="cmp_${k}" style="font-size:18px">—</div></div>`).join('')}</div>
    ${off('map')?'':`<button class="btn" style="width:100%;margin-top:10px" onclick="mpMatch()">🗺 طابق الخريطة (بالنهار، جنب الصحن)</button>`}${off('tw')?'':`<button class="btn" style="width:100%;margin-top:8px" onclick="twOpen()">🎧 وضع البرج (بالصوت، وبيشتغل بالليل)</button>`}<button class="btn ghost" id="cmp_nv" style="width:100%;margin-top:8px" onclick="nvGo()"></button><div id="cmp_nvm" class="muted" style="text-align:center;font-size:12.5px"></div><button class="btn ghost" id="cmp_rn" style="width:100%;margin-top:8px" onclick="dshRenew()" hidden>🔄 أنا بعيد عن الحديد، جدّد الاتجاه</button>
    <button class="btn ghost" style="width:100%;margin-top:8px" onclick="dshLock()" id="cmp_lk">📌 ثبّت القراءة (متوسط 5 ثواني)</button><div id="cmp_lkr"></div><button class="btn ghost" style="width:100%;margin-top:8px" onclick="rdSh()">📝 افحص دقة موبايلك وسجّلها</button></div>
  ${PR.adv?`<div class="card"><h2>🎯 المعايرة <span class="m">أهم خطوة للدقة</span></h2><div id="cmp_cal"></div></div>`:''}
  <div class="card"><h2>📐 ميلان الصحن</h2><div id="cmp_tl"></div>
    <button class="btn ghost" style="width:100%;margin-top:8px" onclick="DSH.lv=!DSH.lv;dshTiltUi()" id="cmp_lvb">📱 افتح الميزان</button><div id="cmp_lv"></div></div>`;}
function dshDialSvg(){const t=[];for(let a=0;a<360;a+=10){const L=a%90===0?14:a%30===0?9:5,r1=118,r2=r1-L;t.push(`<line x1="${130+r1*Math.sin(a*D2R)}" y1="${130-r1*Math.cos(a*D2R)}" x2="${130+r2*Math.sin(a*D2R)}" y2="${130-r2*Math.cos(a*D2R)}" style="stroke:var(--mut)" stroke-width="${a%90?1:2.5}"/>`);}
  const lb=[['ش',0,'#ef4444'],['شرق',90],['ج',180],['غرب',270]].map(([s,a,c])=>`<text x="${130+92*Math.sin(a*D2R)}" y="${136-92*Math.cos(a*D2R)}" text-anchor="middle" font-size="${a?13:17}" font-weight="800" style="fill:${c||'var(--ink)'}">${s}</text>`).join('');
  return `<svg viewBox="0 0 260 260" width="250" height="250" style="max-width:82vw;height:auto"><circle cx="130" cy="130" r="124" style="fill:var(--card2,rgba(255,255,255,.03));stroke:var(--line)" stroke-width="2"/>
    <g id="cmp_rose" style="transition:transform .12s linear;transform-origin:130px 130px">${t.join('')}${lb}</g>
    <polygon points="130,4 122,20 138,20" style="fill:#f59e0b"/>
    <g id="cmp_arr" style="transition:transform .12s linear;transform-origin:130px 130px;opacity:.25"><line x1="130" y1="130" x2="130" y2="40" id="cmp_al" stroke-width="7" stroke-linecap="round" style="stroke:var(--turk)"/><polygon id="cmp_ah" points="130,26 115,52 145,52" style="fill:var(--turk)"/></g>
    <circle cx="130" cy="130" r="9" style="fill:var(--ink)"/></svg>`;}
// يدوّر بأقصر طريق (بلا لفّة كاملة عند 359→0)
function dshRot(id,deg){const e=$('#'+id);if(!e)return;const p=DSH.rot[id],v=p==null?deg:p+n180(deg-p);if(p!=null&&Math.abs(v-p)<.05)return;DSH.rot[id]=v;e.style.transform=`rotate(${v}deg)`;}
function dshChip(on,l,f){return `<span class="tag" style="cursor:pointer;padding:6px 11px;${on?'background:var(--acc,#38bdf8);color:#fff':''}" onclick="${f}">${l}</span>`;}
function dshPick(v){DSH.sel=v;DSH.lock=null;dshSave();dshFill();dshTab(DSH.tab);}
function dshBeep(f,ms){const ac=DSH.ac;if(!ac)return;try{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(.0001,ac.currentTime);g.gain.exponentialRampToValueAtTime(.25,ac.currentTime+.01);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+ms/1000);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+ms/1000+.02);}catch(e){}}
/* الحساس: α/β/γ ← متجه الاتجاه. مسطّح = رأس الموبايل، واقف = ضهر الموبايل (الكاميرا) */
function dshFeed(h,now){const R=DSH.raw;R.push([now,h]);while(R.length&&now-R[0][0]>6000)R.shift();
  if(DSH.fs==null){DSH.fs=DSH.sl=h;}else{const dt=Math.min(.5,Math.max(.001,(now-DSH.hdAt)/1000));DSH.fs=n360(DSH.fs+n180(h-DSH.fs)*(1-Math.exp(-dt/.22)));
    const gap=Math.abs(n180(DSH.fs-DSH.sl)),tau=GY.on?(gap>5?.08:.3):gap>12?.12:gap>5?.3:gap>2.2?.6:1.2;DSH.sl=n360(DSH.sl+n180(DSH.fs-DSH.sl)*(1-Math.exp(-dt/tau)));
    const j=n180(h-DSH.fs);DSH.jit=DSH.jit*.97+j*j*.03;}
  DSH.mag=DSH.sl;DSH.hdAt=now;DSH.hd=n360(DSH.sl+dshDecNow()+dshOff());
  if(DSH.cap){DSH.cap.v.push(h);}}
// متوسط قراءات فترة: {h,sd}
function dshMean(L){let s=0,c=0;L.forEach(x=>{s+=Math.sin(x*D2R);c+=Math.cos(x*D2R);});const h=n360(Math.atan2(s,c)*R2D),sd=Math.sqrt(L.reduce((t,x)=>t+n180(x-h)**2,0)/Math.max(1,L.length));return {h,sd,n:L.length};}
async function dshTake(sec,el){if(!DSH.on||DSH.hdAt==null||Date.now()-DSH.hdAt>2000)throw 'شغّل البوصلة أول';if(DSH.cap)throw 'في قراءة شغّالة';if(dshFar())throw 'موقعك محطوط من الخريطة ومو مكانك هلق. اضغط «📍 ارجع للـ GPS»';if(!GY.on&&Date.now()-(DSH.ironAt||0)<12000&&Date.now()-(DSH.force||0)>30000){DSH.force=Date.now();throw dshIron()?'في حديد أو مغناطيس قريب. ابعد متر، وشيل كفر الموبايل إذا فيه مغناطيس. إذا ضل التنبيه اضغط مرة تانية':'هلق بعدت عن الحديد، استنى 12 ثانية ليهدا الحساس وأعد';}DSH.cap={v:[]};
  try{for(let i=sec;i>0;i--){if(el)el.textContent='⏳ ثبّت إيدك… '+i;await new Promise(r=>setTimeout(r,1000));if(DSH.tab!=='aim')throw 'توقفت';}
    if(DSH.cap.v.length<4)throw 'الحساس ما عم يعطي قراءات كفاية';const m=dshMean(DSH.cap.v);if(m.sd>8)throw 'القراءة مو ثابتة (± '+Math.round(m.sd)+'°). ثبّت إيدك أو ابعد عن الحديد وأعد';return m;}finally{DSH.cap=null;}}
async function dshLock(){const b=$('#cmp_lk'),r=$('#cmp_lkr');try{const m=await dshTake(5,b);DSH.lock={h:n360(m.h+dshDecNow()+dshOff()),sd:m.sd};}catch(e){DSH.lock=null;if(r)r.innerHTML=`<div class="rec bad" style="margin-top:8px">${esc(String(e))}</div>`;if(b)b.textContent='📌 ثبّت القراءة (متوسط 5 ثواني)';return;}buzz(120);dshLockUi();}
function dshLockUi(){const b=$('#cmp_lk'),r=$('#cmp_lkr'),T=dshT(),k=DSH.lock;if(b)b.textContent='📌 ثبّت القراءة (متوسط 5 ثواني)';if(!r)return;if(!k){r.innerHTML='';return;}const df=T&&T.br!=null?n180(T.br-k.h):null;
  r.innerHTML=`<div class="rec ${df!=null&&Math.abs(df)<=3?'ok':''}" style="margin-top:8px">الاتجاه المتوسط: <b>${k.h.toFixed(1)}°</b> (ثبات ± ${k.sd.toFixed(1)}°)${df==null?'':Math.abs(df)<=1?'<br>✅ على الهدف تماماً':`<br>لازم تلف <b>${df>0?'يمين':'يسار'} ${dshDg(df)}</b>`}</div>`;}
/* المعايرة */
/* شدة المجال تغيّرت عن وقت المعايرة = حديد قرّب أو بعد، فالتصحيح ما عاد يصلح */
const dshShift=()=>{const c=DSH.cal;return !!(c&&c.f>0&&DSH.mg>0&&Math.abs(DSH.mg/c.f-1)>.18);};
const dshOff=()=>!GY.on&&dshCalOk()?DSH.cal.o:0;
function dshCalOk(){if(GY.on)return gyOk();const c=DSH.cal;if(!c)return false;if(c.mode!==DSH.mode)return false;if(dshShift())return false;if(Date.now()-c.t>30*60000)return false;return !(DSH.pos&&c.pos&&dshDist(DSH.pos,c.pos)>50+(DSH.acc||0));}
function dshCalWhy(){const c=DSH.cal;if(!c)return '';if(dshShift())return 'المجال حواليك تغيّر عن وقت المعايرة، أعدها';if(Date.now()-c.t>30*60000)return 'مرّت نص ساعة على المعايرة، أعدها';if(DSH.pos&&c.pos&&dshDist(DSH.pos,c.pos)>50+(DSH.acc||0))return 'بعدت عن مكان المعايرة، أعدها';if(c.mode!==DSH.mode)return c.mode==='top'?'المعايرة كانت والموبايل مسطّح، رجّعه مسطّح':'المعايرة كانت والموبايل واقف، وقّفه';return '';}
function dshCalBar(){const B=$('#cmp_cal');if(!B)return;const c=DSH.cal;
  B.innerHTML=`<div class="muted" style="font-size:12.5px">وجّه الموبايل على شي <b>شايفه بعينك</b> وبعيد 300 متر أو أكتر، والبوصلة بتصلّح انحرافها. ما لازم يكون نفس البرج اللي بدك ياه.</div>
    ${c?`<div class="rec ok" style="margin-top:8px">آخر معايرة على ${esc(c.n)}، التصحيح ${c.o>=0?'+':'−'}${dshDg(c.o)} <a style="cursor:pointer;text-decoration:underline" onclick="DSH.cal=null;dshCalBar()">إلغاء</a></div>`:''}
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn ghost" onclick="dshCalT()">🗼 على برج شايفه</button><button class="btn ghost" onclick="dshCalM()">🗺 على معلم بالخريطة</button><button class="btn ghost" onclick="dshCalS()">☀️ على الشمس</button></div><div id="cmp_cf"></div>`;}
function dshCalT(){const F=$('#cmp_cf');if(!DSH.pos){F.innerHTML='<div class="rec bad" style="margin-top:8px">شغّل الـ GPS أول</div>';return;}const L=dshTargets(1).filter(x=>x.dm>=150).sort((a,b)=>a.dm-b.dm).slice(0,60);if(!L.length){F.innerHTML='<div class="rec bad" style="margin-top:8px">ما في برج بعيد كفاية، استعمل معلم أو الشمس</div>';return;}
  DSH.cl=L;F.innerHTML=`<div class="frm" style="margin-top:10px"><label><span>أي برج شايفه هلق؟</span><select class="ipt" id="cc_s">${L.map((x,i)=>`<option value="${i}">${x.ic} ${esc(x.n)} — ${dshKm(x.dm)}</option>`).join('')}</select></label><button class="btn" id="cc_b" onclick="dshCalDo(DSH.cl[+$('#cc_s').value].br,DSH.cl[+$('#cc_s').value].n,DSH.cl[+$('#cc_s').value].dm)">🎯 موجّه عليه، عاير</button></div><div id="cc_m"></div>`;}
async function dshCalDo(br,n,dm){const b=$('#cc_b'),M=$('#cc_m'),t0=b.textContent;const bad=t=>{if(M)M.innerHTML=`<div class="rec bad" style="margin-top:8px">${esc(t)}</div>`;b.textContent=t0;};
  if(br!=='sun'){const er=Math.atan((DSH.acc||10)/dm)*R2D;if(er>3)return bad(`قريب كتير بالنسبة لدقة الـ GPS (± ${Math.round(DSH.acc||0)} م). اختار شي أبعد أو استنى الـ GPS يتحسن`);}
  if(br==='sun'&&DSH.mode!=='top')return bad('خلّي الموبايل مسطّح للمعايرة على الشمس');
  let m;const md=DSH.mode;try{m=await dshTake(4,b);}catch(e){return bad(String(e));}if(md!==DSH.mode)return bad('غيّرت وضعية الموبايل بنص القراءة، أعد');
  if(br==='sun'){const p=DSH.pos||DSH.man;br=dshSun(Date.now()-2000,p[0],p[1]).az;}
  const o=n180(br-m.h-dshDecNow());if(!GY.on&&Math.abs(o)>35)return bad(`الفرق ${Math.round(Math.abs(o))}° وهاد كبير كتير. يا إما موجّه على شي تاني، يا إما في حديد قريب`);
  if(GY.on){GY.psi=n360((GY.psi!=null?GY.psi:GY.live)-o);GY.lock=Date.now();GY.src=n;DSH.fs=DSH.sl=null;DSH.raw=[];buzz(120);DSH.cal={o,t:Date.now(),n,mode:md};}else{buzz(120);DSH.cal={o,f:DSH.mg,t:Date.now(),pos:DSH.pos?DSH.pos.slice():null,n,mode:md};}DSH.lock=null;dshCalBar();dshLockUi();}
/* GPS: متوسط موزون بالدقة طول ما إنت واقف */
function dshGps(la,lo,ac){const f=DSH.fix,w=1/Math.max(3,ac)**2;if(!f||dshDist([f.la,f.lo],[la,lo])>Math.max(25,2*Math.max(ac,f.a)))DSH.fix={la,lo,w,a:ac,n:1};
  else{const W=Math.min(f.w,40/9)+w;f.la+=(la-f.la)*w/W;f.lo+=(lo-f.lo)*w/W;f.w=W;f.a=Math.min(f.a,ac);f.n++;}
  DSH.pos=[DSH.fix.la,DSH.fix.lo];DSH.acc=Math.max(2,DSH.fix.a/Math.min(2,Math.sqrt(1+DSH.fix.n/10)));}
function dshSet(id,t){t=t.replace(/°(?!\u200e)/g,'°\u200e');const e=$('#'+id);if(e&&e.textContent!==t)e.textContent=t;}
function dshDraw(){const rose=$('#cmp_rose'),arr=$('#cmp_arr');if(!rose)return;const T=dshT(),hd=DSH.hd,stale=!DSH.hdAt||Date.now()-DSH.hdAt>3000,cal=dshCalOk(),js=Math.sqrt(DSH.jit||0);
  nvUi();if(hd!=null&&!stale)dshRot('cmp_rose',-hd);
  dshSet('cmp_hd',hd==null||stale?'غير متوفر':`${Math.round(hd)}° ${dshDirN(hd)}`);
  dshSet('cmp_ac',DSH.man?'من الخريطة':DSH.acc==null?'—':'± '+Math.round(DSH.acc)+' م');
  const dc=dshDecNow(),why=dshCalWhy(),rn=$('#cmp_rn');if(rn){rn.hidden=!(GY.on&&DSH.on&&(GY.lock||GY.n>=2&&(GY.sus&&GY.clean||!gyOk())));const tx=GY.lock?'↺ ألغي التثبيت وارجع للبوصلة':'🔄 أنا بعيد عن الحديد، جدّد الاتجاه';if(rn.textContent!==tx)rn.textContent=tx;}
  dshSet('cmp_q',!DSH.on||stale?`تصحيح الشمال ${dc>=0?'+':'−'}${dshDg(dc)} تلقائي`:dshFar()?'🔴 موقعك من الخريطة مو مكانك':GY.on?gyTx():DSH.iron&&!cal?'🧲 في حديد أو مغناطيس قريب: ابعد متر':!cal&&Date.now()-(DSH.ironAt||0)<12000?'⏳ استنى شوي ليهدا الحساس بعد الحديد':js>5?'🔴 في تشويش: ابعد عن الحديد والصحن':DSH.mac===0||DSH.mac===1?'🟡 دقة الحساس ضعيفة: حرّك الموبايل برسم رقم 8':cal?`🟢 معاير على ${DSH.cal.n}`:why?'🟡 '+why:'🟡 الخطأ ممكن يوصل 10°، طابق الخريطة لتزبط');
  dshSet('cmp_md',!DSH.on||stale?'':DSH.mode==='top'?'الموبايل مسطّح: وجّه رأسه على الهدف':'الموبايل واقف: وجّه ضهره (الكاميرا) على الهدف');
  if(!T||T.br==null){dshSet('cmp_az','—');dshSet('cmp_dm','—');dshSet('cmp_big',DSH.on?(dshMe()?'اختار برج':'⏳ بانتظار الـ GPS…'):'اضغط «▶️ شغّل البوصلة والـ GPS»');if(arr)arr.style.opacity=.25;dshTiltUi(1);return;}
  dshSet('cmp_az',`${T.br.toFixed(1)}° ${dshDirN(T.br)}`);dshSet('cmp_dm',dshKm(T.dm));dshSet('cmp_on',mpAlongTx(T));dshTiltUi(1);
  if(hd==null||stale){dshRot('cmp_arr',T.br);arr.style.opacity=.6;dshSet('cmp_big',`الهدف باتجاه ${dshDirN(T.br)} (${Math.round(T.br)}°)`);return;}
  const df=n180(T.br-hd),ad=Math.abs(df),far=dshFar(),ok=!far&&(DSH.ok?ad<=3.5:ad<=2.5),near=ad<=15;DSH.ok=ok;
  dshRot('cmp_arr',T.br-hd);arr.style.opacity=1;
  const c=ok?'var(--ok)':near?'var(--warn)':'var(--turk)';$('#cmp_al').style.stroke=c;$('#cmp_ah').style.fill=c;
  dshSet('cmp_big',far?'⚠️ صحّح موقعك أول':ok?(cal&&(!GY.on||GY.lock)?'✅ الموبايل موجّه على الهدف':'✅ قريب من الهدف (الشمال ما تأكد)'):df>0?`↻ لف يمين ${Math.round(ad)}°`:`↺ لف يسار ${Math.round(ad)}°`);
  const big=$('#cmp_big');if(big)big.style.color=ok?'var(--ok)':'';
  if(DSH.snd&&DSH.ac&&!TW&&!off('beep')){const now=Date.now(),gap=ok?140:near?120+ad*30:ad<60?500+ad*15:0;if(gap&&now-DSH.beepAt>gap){DSH.beepAt=now;dshBeep(ok?1320:near?990:660,ok?110:70);}}}
/* ---------- ⛰ التضاريس ---------- */
const DZ=12,DKR=4/3*6371000;
async function dshElev(la,lo){const n=256*2**DZ,X=(lo+180)/360*n-.5,s=Math.sin(la*D2R),Y=(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n-.5,x0=Math.floor(X),y0=Math.floor(Y),fx=X-x0,fy=Y-y0;
  const at=async(x,y)=>(await dshTile(x>>8,y>>8))[(y&255)*256+(x&255)];const a=await at(x0,y0),b=await at(x0+1,y0),c=await at(x0,y0+1),d=await at(x0+1,y0+1);return a*(1-fx)*(1-fy)+b*fx*(1-fy)+c*(1-fx)*fy+d*fx*fy;}
/* يحسب الطريق: أرض + انحناء الأرض + عوائق يدوية، وخط النظر ومنطقة فرينل */
async function dshCalcPath(me,T,my){const to=[T.la,T.lo],D=dshDist(me,to),n=Math.max(24,Math.min(400,Math.round(D/25))),g=[];
  for(let i=0;i<=n;i++){const t=i/n;g.push(await dshElev(me[0]+(to[0]-me[0])*t,me[1]+(to[1]-me[1])*t));}
  const X=dshH(T.id),g1=dshMyg()!=null?dshMyg():g[0],g2=X.g!=null?X.g:g[n],h1=g1+my,h2=g2+dshMast(T.id);
  const ob=dshX().o.map(o=>{const p=[o.la,o.lo],a=dshDist(me,p),th=n180(dshBear(me,p)-dshBear(me,to))*D2R,al=a*Math.cos(th),x=Math.abs(a*Math.sin(th));return x<=(o.w||15)&&al>5&&al<D-5?{t:al/D,h:o.h,n:o.n}:null;}).filter(Boolean);
  return dshEval(D,g,h1,h2,ob,DSH.ghz);}
function dshEval(D,g,h1,h2,ob,ghz){const n=g.length-1,P=[],one=(t,gr,o)=>{const d1=t*D,d2=D-d1,bu=d1*d2/(2*DKR),ln=h1+(h2-h1)*t,F=17.32*Math.sqrt(d1/1000*d2/1000/(ghz*D/1000)),top=gr+bu+(o?o.h:0);return {t,d:d1,gr:gr+bu,top,ln,F,need:.6*F,cl:ln-top,o:o?o.n||'عائق':''};};
  const skip=Math.min(.12,40/D);for(let i=0;i<=n;i++)P.push(one(i/n,g[i]));
  const O=ob.map(o=>{const f=o.t*n,i=Math.min(n-1,Math.floor(f));return one(o.t,g[i]+(g[i+1]-g[i])*(f-i),o);});
  const C=P.filter(p=>p.t>skip&&p.t<1-skip).concat(O);let w=null,up=0,upT=0;C.forEach(p=>{const m=p.cl-p.need;if(!w||m<w.cl-w.need)w=p;if(m<0){up=Math.max(up,-m/(1-p.t));upT=Math.max(upT,-m/p.t);}});
  const st=!w?'ok':w.cl<0?'bad':w.cl<w.need?'warn':'ok';return {D,P,O,w,st,up,upT,h1,h2,g1:g[0],g2:g[n],tilt:(Math.atan((h2-h1)/D)-D/(2*DKR))*R2D};}
function dshKey(T){const m=dshMe();return m&&T?[m[0].toFixed(4),m[1].toFixed(4),T.id,DSH.my,dshMyg(),DSH.ghz,JSON.stringify(dshH(T.id)),dshX().o.length].join('|'):'';}
async function dshNeed(){const T=dshT(),me=dshMe();if(!T||!me)return null;const k=dshKey(T);if(DSH.path&&DSH.pk===k)return DSH.path;if(DSH.pw===k)return null;DSH.pw=k;try{const p=await dshCalcPath(me,T,DSH.my);DSH.path=p;DSH.pk=k;DSH.perr='';return p;}catch(e){DSH.perr='ما قدرت أجيب خريطة الارتفاعات. لازم نت لأول مرة';DSH.perrAt=Date.now();return null;}finally{DSH.pw='';}}
function dshTiltTx(p){const a=p.tilt;return Math.abs(a)<.15?'الصحن مستوي تماماً (0°)':`${a>0?'ارفع':'نزّل'} الصحن ${dshDg(a)}`;}
function dshTiltUi(q){const B=$('#cmp_tl'),T=dshT();if(!B)return;const k=dshKey(T);if(q&&DSH.tk===k+'|'+DSH.pk+'|'+(DSH.perr||'')&&B.innerHTML)return;
  if(!q){const L=$('#cmp_lv'),b=$('#cmp_lvb');if(b)b.textContent=DSH.lv?'✕ سكّر الميزان':'📱 افتح الميزان';if(L)L.innerHTML=DSH.lv?`<div class="rec" style="margin-top:8px">حط <b>ضهر الموبايل</b> على ضهر الصحن (سطح عمودي على اتجاه البث)، والشاشة لعندك.</div><div id="lv_n" style="text-align:center;font-size:26px;font-weight:800;margin-top:8px" class="tn">—</div><div id="lv_t" style="text-align:center;font-weight:700;min-height:1.6em"></div><button class="btn ghost" style="width:100%;margin-top:6px" onclick="dshZero()">📏 صفّر على حيط عمودي${DSH.zero?` (الآن ${DSH.zero.toFixed(1)}°)`:''}</button><div class="muted" style="font-size:12px;margin-top:4px">التصفير مرة وحدة، لأن غطا الموبايل أو الكاميرا بيميّلوه.</div>`:'';}
  if(!T||!dshMe()){B.innerHTML='<div class="muted">لازم موقعك أول، من الـ GPS أو من الخريطة.</div>';DSH.tk='';return;}
  if(DSH.path&&DSH.pk===k){const p=DSH.path,dh=p.h2-p.h1;B.innerHTML=`<div style="text-align:center;font-size:19px;font-weight:800">${dshTiltTx(p)}</div><div class="muted" style="text-align:center;font-size:12.5px">صحن البرج ${Math.abs(dh)<1?'على نفس مستواك':(dh>0?'أعلى':'أوطى')+' منك بـ '+Math.round(Math.abs(dh))+' م'}${dshH(T.id).m==null?' • ⚠️ ارتفاع صحن البرج تقديري':''} <a style="cursor:pointer;text-decoration:underline" onclick="dshTab('path')">عدّل الارتفاعات</a></div>`;}
  else if(DSH.perr&&Date.now()-(DSH.perrAt||0)<15000)B.innerHTML=`<div class="rec bad">${esc(DSH.perr)}</div>`;
  else{if(!B.innerHTML)B.innerHTML='<div class="muted">⏳ أحسب الارتفاعات…</div>';dshNeed().then(p=>{if(p)dshTiltUi();});}
  DSH.tk=k+'|'+DSH.pk+'|'+(DSH.perr||'');}
function dshLevel(){const N=$('#lv_n');if(!N)return;if(DSH.pit==null){dshSet('lv_n','—');dshSet('lv_t',DSH.on?'الحساس ما عم يعطي قراءة':'شغّل البوصلة أول');return;}const a=DSH.pit-DSH.zero,p=DSH.path,w=p&&DSH.pk===dshKey(dshT())?p.tilt:null;
  dshSet('lv_n',`${a>=0?'⬆':'⬇'} ${dshDg(a)}`);if(Math.abs(a)>50){dshSet('lv_t','حط ضهر الموبايل على ضهر الصحن');N.style.color='';return;}if(w==null){dshSet('lv_t','');return;}const d=w-a,ok=Math.abs(d)<=.5;N.style.color=ok?'var(--ok)':'var(--warn)';dshSet('lv_t',ok?'✅ الميلان مزبوط':`${d>0?'ارفع':'نزّل'} ${dshDg(d)}`);}
function dshZero(){if(DSH.pit==null||Math.abs(DSH.pit)>12){dshSet('lv_t','حط الموبايل على حيط عمودي أول');return;}DSH.zero=Math.round(DSH.pit*10)/10;dshSave();dshTiltUi();}
const dshNum=(v,a,b)=>{v=String(v).trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[،,٫]/,'.');if(v==='')return null;const x=Number(v);return Number.isFinite(x)&&x>=a&&x<=b?x:NaN;};
async function dshPathGo(){dshObs();const B=$('#pt_o');if(!B)return;const T=dshT();if(!T||!dshMe()){B.innerHTML='<div class="muted">لازم موقعك أول: شغّل الـ GPS، أو «📌 من الخريطة» وإنت بالبيت.</div>';return;}
  const p=await dshNeed(),E=$('#pt_o');if(!E)return;if(!p){E.innerHTML=DSH.perr?`<div class="rec bad">${esc(DSH.perr)} <a style="cursor:pointer;text-decoration:underline" onclick="dshPathGo()">أعد</a></div>`:'<div class="muted">⏳ …</div>';if(!DSH.perr)setTimeout(()=>{if($('#pt_o'))dshPathGo();},700);return;}E.innerHTML=dshPathSvg(p)+dshPathTx(p,T);}
function dshPathTx(p,T){const w=p.w,at=w?`على بُعد ${dshKm(w.d)} منك${w.o?' ('+esc(w.o)+')':''}`:'';let t;
  if(p.st==='ok')t=`<div class="rec ok">✅ <b>الطريق مكشوف.</b> أضيق نقطة ${at}، والخط فوقها بـ ${Math.round(w?w.cl:0)} م.</div>`;
  else{const mine=Math.ceil(p.up),his=Math.ceil(p.upT);t=`<div class="rec ${p.st==='bad'?'bad':''}" ${p.st==='warn'?'style="border-color:var(--warn)"':''}>${p.st==='bad'?`🔴 <b>الطريق مسكّر</b> ${at}. الخط بيمر تحت العائق بـ ${Math.ceil(-w.cl)} م.`:`🟡 <b>مكشوف بس ضيّق</b> ${at}. الخط فوقها بـ ${Math.max(0,w.cl).toFixed(0)} م، ولازم ${Math.ceil(w.need)} م، فالإشارة ممكن تضعف.`}<br>الحل: ارفع صحنك <b>${mine} م</b>${mine>25?' (كتير، جرّب برج تاني)':''}، أو ارفع صحن البرج ${his} م.</div>`;}
  return t+`<div class="muted" style="font-size:12.5px;margin-top:8px">📐 ${dshTiltTx(p)} • أرضك ${Math.round(p.g1)} م • أرض البرج ${Math.round(p.g2)} م عن سطح البحر</div><div class="muted" style="font-size:11px;margin-top:4px">الارتفاعات تقريبية (± كم متر) • Terrain Tiles (Mapzen/AWS)</div>`;}
function dshPathSvg(p){const W=340,H=170,l=30,r=6,t=10,b=22,A=p.P.concat(p.O),lo=Math.min(...p.P.map(x=>x.gr)),hi=Math.max(...A.map(x=>Math.max(x.top,x.ln+x.F))),pd=Math.max(4,(hi-lo)*.08),y0=lo-pd,y1=hi+pd,X=d=>l+(1-d/p.D)*(W-l-r),Y=v=>t+(1-(v-y0)/(y1-y0))*(H-t-b),pt=(L,f)=>L.map(x=>X(x.d).toFixed(1)+','+Y(f(x)).toFixed(1)).join(' ');
  const c=p.st==='ok'?'var(--ok)':p.st==='warn'?'var(--warn)':'var(--bad)',tk=[y0+pd,(y0+y1)/2,y1-pd].map(v=>`<text x="${l-4}" y="${Y(v)+3}" text-anchor="end" font-size="9" style="fill:var(--mut)">${Math.round(v)}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;direction:ltr"><polygon points="${X(0)},${H-b} ${pt(p.P,x=>x.gr)} ${X(p.D)},${H-b}" style="fill:#a16207;opacity:.55"/>
    <polygon points="${pt(p.P,x=>x.ln+x.F*.6)} ${pt(p.P.slice().reverse(),x=>x.ln-x.F*.6)}" style="fill:${c};opacity:.18"/>
    ${p.O.map(o=>`<line x1="${X(o.d)}" x2="${X(o.d)}" y1="${Y(o.gr)}" y2="${Y(o.top)}" style="stroke:var(--ink)" stroke-width="4"/>`).join('')}
    <line x1="${X(0)}" y1="${Y(p.h1)}" x2="${X(p.D)}" y2="${Y(p.h2)}" style="stroke:${c}" stroke-width="2"/>
    <line x1="${X(0)}" x2="${X(0)}" y1="${Y(p.P[0].gr)}" y2="${Y(p.h1)}" style="stroke:var(--ink)" stroke-width="2.5"/><line x1="${X(p.D)}" x2="${X(p.D)}" y1="${Y(p.P[p.P.length-1].gr)}" y2="${Y(p.h2)}" style="stroke:var(--ink)" stroke-width="2.5"/>
    ${p.w&&p.st!=='ok'?`<circle cx="${X(p.w.d)}" cy="${Y(p.w.top)}" r="5" style="fill:${c}"/>`:''}${tk}
    <text x="${X(0)-2}" y="${H-7}" text-anchor="end" font-size="11" style="fill:var(--ink)">إنت</text><text x="${X(p.D)+2}" y="${H-7}" text-anchor="start" font-size="11" style="fill:var(--ink)">البرج</text><text x="${(l+W-r)/2}" y="${H-7}" text-anchor="middle" font-size="10" style="fill:var(--mut)">${dshKm(p.D)}</text></svg>`;}
/* ---------- 🏆 اختيار البرج ---------- */
async function dshBest(){const B=$('#bs_o'),b=$('#bs_b'),me=dshMe();if(!me){B.innerHTML='<div class="rec bad" style="margin-top:8px">حدد موقعك أول</div>';return;}const T=dshTargets().filter(x=>(x.k==='t')&&x.dm<25000&&x.dm>20).sort((a,c)=>a.dm-c.dm).slice(0,15);if(!T.length){B.innerHTML='<div class="muted" style="margin-top:8px">ما في أبراج إلها موقع ضمن 25 كم</div>';return;}
  const R=[];for(const x of T){b.textContent=`⏳ ${R.length+1}/${T.length}`;try{const p=await dshCalcPath(me,x,DSH.my);R.push(Object.assign({x,p},dshScore(x,p)));}catch(e){B.innerHTML='<div class="rec bad" style="margin-top:8px">ما قدرت أجيب خريطة الارتفاعات. لازم نت لأول مرة</div>';b.textContent='🔎 قارن الأبراج';return;}}
  if(!$('#bs_o'))return;b.textContent='🔎 قارن الأبراج';R.sort((a,c)=>c.s-a.s);$('#bs_o').innerHTML=R.map((r,i)=>`<div class="row" style="cursor:pointer" onclick="dshPick('${esc(r.x.id)}');dshTab('path')"><div class="nm"><b>${i?'':'🏆 '}${esc(r.x.n)}</b><span>${r.y.join(' • ')}${r.p.st!=='ok'?' • ارفع '+Math.ceil(r.p.up)+' م':''}</span></div><div class="val"><b class="tn" style="color:${r.s>=70?'var(--ok)':r.s>=40?'var(--warn)':'var(--bad)'}">${r.s}</b></div></div>`).join('')+'<div class="muted" style="font-size:12px;margin-top:6px">اضغط على برج لتشوف طريقه. العلامة من 100.</div>';}
/* ---------- 📒 التركيب ---------- */
const dshNeg=v=>{const x=dshNum(String(v).replace(/[−–-]/g,''),20,110);return x==null||Number.isNaN(x)?null:-x;};
/* ======================= الجزء الخاص بالتطبيق ======================= */
/* المجال المغناطيسي الطبيعي بالمكان: الانحراف (درجة) والشدة (ميكروتسلا) */
function dshField(lat,lon,yr){const D=D2R,a=6378.137,b=6356.7523142,s=Math.sin(lat*D),c=Math.cos(lat*D),N=a*a/Math.sqrt(a*a*c*c+b*b*s*s),x=N*c,z=N*(b*b)/(a*a)*s,r=Math.hypot(x,z),gl=Math.atan2(z,x),ct=Math.sin(gl),st=Math.cos(gl),l=lon*D,t=yr-2025,P={0:1},Q={0:0},K=(n,m)=>n*20+m;
  for(let n=1;n<=12;n++)for(let m=0;m<=n;m++){let p,d;if(n===m){const f=n===1?1:Math.sqrt((2*n-1)/(2*n)),p1=P[K(n-1,n-1)],d1=Q[K(n-1,n-1)];p=f*st*p1;d=f*(st*d1+ct*p1);}
    else{const q=Math.sqrt(n*n-m*m),e=n-1>=m?Math.sqrt((n-1)*(n-1)-m*m):0,p1=P[K(n-1,m)]||0,d1=Q[K(n-1,m)]||0,p2=P[K(n-2,m)]||0,d2=Q[K(n-2,m)]||0;p=((2*n-1)*ct*p1-e*p2)/q;d=((2*n-1)*(ct*d1-st*p1)-e*d2)/q;}
    P[K(n,m)]=p;Q[K(n,m)]=d;}
  let X=0,Y=0,Z=0;for(const[n,m,g0,h0,dg,dh]of WMMC){const g=g0+dg*t,h=h0+dh*t,R=Math.pow(6371.2/r,n+2),cs=g*Math.cos(m*l)+h*Math.sin(m*l);X+=R*cs*Q[K(n,m)];Y+=R*m*(g*Math.sin(m*l)-h*Math.cos(m*l))*P[K(n,m)]/st;Z-=(n+1)*R*cs*P[K(n,m)];}
  const psi=gl-lat*D;return {d:Math.atan2(Y,X*Math.cos(psi)-Z*Math.sin(psi))/D,f:Math.hypot(X,Y,Z)/1000,i:Math.atan2(Z,Math.hypot(X,Y))/D};}
function dshFld(){const p=DSH.pos||DSH.man||(DB.pts[0]?[DB.pts[0].la,DB.pts[0].lo]:null);if(!p)return null;const k=p[0].toFixed(1)+','+p[1].toFixed(1);if(DSH.dk!==k){const n=new Date();DSH.dk=k;DSH.fld=dshField(p[0],p[1],n.getFullYear()+n.getMonth()/12);}return DSH.fld;}
const dshDecNow=()=>{const f=dshFld();return f?f.d:0;};
/* 🧲 حديد قريب: الشدة المقاسة بعيدة عن الطبيعي بأكثر من 20% (مع هامش رجوع) */
function dshIron(){const f=dshFld();if(!f||!(DSH.mg>0)){DSH.iron=0;return null;}const r=Math.abs(DSH.mg/f.f-1);DSH.iron=DSH.iron?r>.15:r>.2;return DSH.iron?DSH.mg/f.f:null;}
/* ---------- السهم التلقائي ----------
   حساس الدوران (بلا مغناطيس) بيعطي زاوية ثابتة وناعمة بس شمالها مجهول. psi = وين الشمال المغناطيسي بإطاره:
   منتعلّمه من البوصلة لما المجال نضيف، ومنمسكه جنب الحديد، أو منثبّته من مطابقة الخريطة. */
const GY={};function GR(){const l=GY.lock;nvReset();Object.assign(GY,{on:false,psi:null,n:0,c:0,s:0,at:0,lock:0,src:'',sus:0,live:null,az:null,t:0});if(l)toast('انفقد التثبيت لأن التطبيق وقف، أعده');}
const gyAge=()=>Math.round((Date.now()-(GY.lock||GY.at||Date.now()))/1000);
/* فينا نوثق بالاتجاه؟ */
const gyOk=()=>GY.lock?Date.now()-GY.lock<6e5:GY.n>=2&&Date.now()-GY.at<12e4;
function dshRenew(){nvReset();Object.assign(GY,{psi:null,n:0,c:0,s:0,at:0,lock:0,src:'',sus:0});DSH.cal=null;DSH.lock=null;DSH.fs=DSH.sl=null;draw();}
/* تثبيت: رأس الموبايل موجّه هلق على زاوية حقيقية معروفة */
function gyRef(br,src){GY.psi=n360(GY.az+dshDecNow()-br);GY.lock=Date.now();GY.src=src;GY.sus=0;DSH.fs=DSH.sl=null;DSH.lock=null;DSH.raw=[];buzz(120);}
function S2(tx,ty,tz,bx,by,bz,ac,Bx,By,Bz){const now=Date.now(),dt=Math.min(.3,Math.max(.001,(now-(GY.t||now-40))/1000)),mg=Math.hypot(Bx,By,Bz),H=Math.hypot(Bx,By);GY.t=now;GY.on=true;DSH.mac=ac;DSH.mg=mg;dshPose(tz,bz,now);
  const E=DSH.mode==='cam'?bx:tx,N_=DSH.mode==='cam'?by:ty;if(Math.hypot(E,N_)<.25)return;const az=n360(Math.atan2(E,N_)*R2D),md=GY.md!==DSH.mode;GY.md=DSH.mode;GY.az=GY.az==null||md?az:n360(GY.az+n180(az-GY.az)*(1-Math.exp(-dt/.15)));
  if(H>4){const p=n360(Math.atan2(Bx,By)*R2D),f=dshFld(),dip=Math.atan2(-Bz,H)*R2D;GY.live=GY.live==null?p:n360(GY.live+n180(p-GY.live)*(1-Math.exp(-dt/.6)));
    GY.clean=ac!==0&&(f?Math.abs(mg/f.f-1)<.2&&Math.abs(dip-f.i)<12:mg>22&&mg<68);
    if(NV.on)nvFeed(p,dt,now);
    if(!GY.lock&&GY.clean){if(GY.n<2){GY.c+=Math.cos(p*D2R)*dt;GY.s+=Math.sin(p*D2R)*dt;GY.n+=dt;GY.psi=n360(Math.atan2(GY.s,GY.c)*R2D);GY.at=now;}
      else{const d=n180(GY.live-GY.psi);if(Math.abs(d)<8){GY.psi=n360(GY.psi+d*(1-Math.exp(-dt/15)));GY.at=now;GY.sus=0;}else GY.sus=d;}}}
  const ps=GY.psi!=null?GY.psi:GY.live;if(ps==null)return;dshFeed(n360(az-ps),now);}
/* سطر الحالة */
function gyTx(){const a=gyAge(),t=a<90?a+' ث':Math.round(a/60)+' د';
  if(GY.lock)return gyOk()?`🟢 ثابت على ${GY.src} (من ${t})`:'🟡 مرّت 10 دقايق على التثبيت، أعد المطابقة';
  if(GY.n<2)return GY.clean===false?'🧲 في حديد قريب: ابعد كم متر ليلقط الشمال، أو طابق الخريطة':'⏳ عم يلقط الشمال… خليك بعيد عن الحديد';
  if(!gyOk())return '🟡 صرلك زمان جنب الحديد. ابعد 3 أمتار كم ثانية ليتجدد';
  if(GY.sus&&GY.clean)return `🔒 البوصلة انحرفت ${Math.round(Math.abs(GY.sus))}°، غالباً من حديد. ماسك الاتجاه (${t})`;
  return a>2?`🔒 حديد قريب، ماسك الاتجاه بحساس الدوران (${t})`:'🟡 لقط الشمال تلقائي، بس لسا ما تأكد. اضغط 👣 تحت';}
/* ---------- 👣 التأكد من الشمال من مكانين ----------
   حديد من الجنب بيحرف الشمال 15° وأكتر، والشدة والميل بيضلوا طبيعيين. فمناخد الشمال مرتين: المكان التاني بيكشف حديد
   المكان، ونص اللفة بتكشف مغناطيس عالموبايل نفسه (كفر). إذا تطابقوا منثبّت المتوسط. */
const NV={st:0,on:false,m:''};
function nvReset(){Object.assign(NV,{st:0,on:false,m:''});}
function nvGo(){const n=Date.now();if(NV.on)return;if(!DSH.on){toast('شغّل البوصلة أول');return;}if(!GY.on){toast('موبايلك بلا حساس دوران، طابق الخريطة بدالها');return;}
  if(NV.st&&n-NV.t>12e4){nvReset();NV.m='طوّلت بين المكانين، منعيد من الأول';}
  if(NV.st&&(Math.abs(n180(GY.az-NV.az))<90||n-NV.t<3000)){NV.m='⚠️ لسا ما لفّيت. امشي 5 خطوات ولف حالك نص لفة، وبعدها اضغط';buzz(60);nvUi();return;}
  Object.assign(NV,{on:true,c:0,s:0,d:0,t0:n,m:''});nvUi();}
function nvFeed(p,dt,now){if(GY.clean){NV.c+=Math.cos(p*D2R)*dt;NV.s+=Math.sin(p*D2R)*dt;NV.d+=dt;}
  if(NV.d<2){if(now-NV.t0>7000){NV.on=false;NV.m='🧲 في حديد قريب هون. ابعد كم متر واضغط مرة تانية';buzz(300);}return;}
  const a=n360(Math.atan2(NV.s,NV.c)*R2D);NV.on=false;NV.t=now;buzz(120);if(!NV.st){Object.assign(NV,{st:1,a,az:GY.az,m:'✅ أول مكان تمام'});return;}
  const d=n180(a-NV.a);NV.st=0;NV.df=Math.abs(d);if(NV.df>4){NV.m=`🔴 الشمال فرق ${Math.round(NV.df)}° بين المكانين: في حديد حواليك أو كفر مغناطيس. ابعد أكتر وعيد، أو طابق الخريطة`;buzz(500);return;}
  Object.assign(GY,{psi:n360(NV.a+d/2),lock:now,n:Math.max(2,GY.n),at:now,sus:0,src:'شمال متأكد من مكانين'});DSH.fs=DSH.sl=null;DSH.lock=null;DSH.raw=[];NV.m=`✅ المكانين متفقين (فرق ${NV.df.toFixed(1)}°)`;}
const nvTx=()=>NV.on?'⏳ خليك ثابت ثانيتين…':NV.st?'👣 2 من 2: امشي 5 خطوات، لف نص لفة، واضغط':'👣 تأكد من الشمال (1 من 2)';
function nvUi(){dshSet('cmp_nv',nvTx());dshSet('cmp_nvm',NV.m);dshSet('tw_nm',NV.m);}

/* من التطبيق: متجه رأس الموبايل (t) ومتجه ضهره (b) = شرق، شمال مغناطيسي، أعلى */
function dshPose(tz,bz,now){const cl=x=>Math.max(-1,Math.min(1,x)),p=Math.asin(cl(bz))*R2D,dt=Math.min(.5,(now-(DSH.pitAt||now))/1000);DSH.pit=DSH.pit==null?p:DSH.pit+(p-DSH.pit)*(1-Math.exp(-dt/(Math.abs(p-DSH.pit)>5?.12:.5)));DSH.pitAt=now;
  if(DSH.fcam){if(DSH.mode!=='cam'){DSH.mode='cam';DSH.fs=DSH.sl=null;DSH.raw=[];}return;}   // وضع البرج: ضهر الموبايل دايماً، كيف ما كان مربوط
  const el=Math.asin(cl(tz))*R2D,flip=bz>0;if(DSH.mode==='top'?(el>58||flip):(el<46&&!flip)){DSH.mode=DSH.mode==='top'?'cam':'top';DSH.fs=DSH.sl=null;DSH.raw=[];}}
/* موبايل بلا حساس دوران: البوصلة العادية */
function S(tx,ty,tz,bx,by,bz,ac,mg){const now=Date.now();DSH.mac=ac;DSH.mg=mg;if(dshIron())DSH.ironAt=now;dshPose(tz,bz,now);
  const E=DSH.mode==='cam'?bx:tx,N_=DSH.mode==='cam'?by:ty;if(Math.hypot(E,N_)<.25)return;dshFeed(n360(Math.atan2(E,N_)*R2D),now);}

/* ---------- ⛰ الارتفاعات ---------- */
const demKeys={};
async function dshTile(x,y){const k=x+'_'+y;if(DSH.dem[k])return DSH.dem[k];
  return DSH.dem[k]=(async()=>{const r=await fetch(`/dem/${x}/${y}.png`);if(!r.ok)throw 'dem';
    const bm=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(bm,0,0);const p=g.getImageData(0,0,256,256).data,H=new Float32Array(65536);for(let i=0;i<65536;i++)H[i]=p[i*4]*256+p[i*4+1]+p[i*4+2]/256-32768;return H;})().catch(e=>{delete DSH.dem[k];throw e;});}
/* ارتفاع أرضك المكتوب بإيدك صالح لنفس المكان وبالوضع المتقدم بس */
function dshMyg(){const m=dshMe();return PR.adv&&DSH.myg!=null&&DSH.mygAt&&m&&dshDist(m,DSH.mygAt)<60?DSH.myg:null;}
/* الموقع المأخوذ من الخريطة بعيد عن مكانك الحقيقي؟ */
const dshFar=()=>!!(DSH.man&&DSH.pos&&dshDist(DSH.man,DSH.pos)>Math.max(50,2*(DSH.acc||0)));
const dshX=()=>({o:DB.obs,j:DB.jobs});
const dshH=id=>DB.pts.find(p=>p.id===id)||{};
const dshMast=id=>dshH(id).m!=null?dshH(id).m:12;
function dshPathH(){const T=dshT(),X=T?dshH(T.id):{},A=PR.adv;return `<div class="card"><h2>⛰ الطريق بينك وبين البرج</h2><div id="pt_o"><div class="muted">⏳ …</div></div></div>
  <div class="card"><h2>📏 الارتفاعات</h2><div class="frm">
    <label class="inl"><span>صحنك عن الأرض (متر)</span><input class="ipt" id="pt_m" inputmode="decimal" value="${DSH.my}"></label>
    <label class="inl"><span>صحن البرج عن الأرض (متر)${X.m==null?'<br><span style="font-size:12px;color:var(--warn)">تقديري، اكتبه مرة وبينحفظ</span>':''}</span><input class="ipt" id="pt_t" inputmode="decimal" value="${X.m!=null?X.m:''}" placeholder="12"></label>
    <div>${dshBandH()}</div>
    ${A?`<label class="inl"><span>أرض البرج عن سطح البحر<br><span style="font-size:12px" class="muted">فاضي = من الخريطة</span></span><input class="ipt" id="pt_g" inputmode="decimal" value="${X.g!=null?X.g:''}" placeholder="تلقائي"></label>
    <label class="inl"><span>أرضك عن سطح البحر<br><span style="font-size:12px" class="muted">فاضي = من الخريطة</span></span><input class="ipt" id="pt_mg" inputmode="decimal" value="${dshMyg()!=null?dshMyg():''}" placeholder="تلقائي"></label>
    <label class="inl"><span>التردد (GHz)</span><input class="ipt" id="pt_f" inputmode="decimal" value="${DSH.ghz}"></label>`:''}</div>
    <button class="btn w mt" onclick="dshHSave()">💾 احفظ واحسب</button><div id="pt_s" style="font-size:12.5px;margin-top:6px"></div></div>
  <div class="card"><h2>🌳 عوائق تعرفها <span class="m">بناية أو شجرة</span></h2><div class="muted" style="font-size:12.5px">خريطة الأرض ما بتشوف البنايات والشجر. ضيف اللي واقف بالطريق.</div><div id="pt_ob"></div></div>
  <div class="card"><h2>📴 قبل ما تطلع عالسطح</h2><div class="muted" style="font-size:12.5px">بيحفظ ارتفاعات الأرض حواليك بالموبايل، وبعدها بيشتغل كلشي بلا نت.</div><button class="btn ghost w mt" id="pt_pr" onclick="dshPrep()">⬇️ حضّر الموقع</button></div>`;}
const BANDS=[[2.4,'2.4'],[5.5,'5'],[6.2,'6'],[60,'60']];
const dshBandH=()=>`<span style="font-size:13.5px">التردد (غيغا)</span><div class="seg" style="margin-top:4px">${BANDS.map(([f,l])=>`<button class="${Math.abs(DSH.ghz-f)<(f<3?.3:f<60?.45:8)?'on':''}" onclick="dshBand(${f})">${l}</button>`).join('')}</div>`;
function dshBand(f){DSH.ghz=f;dshSave();draw();}
async function dshHSave(){const T=dshT(),S_=$('#pt_s'),v=(id,a,b)=>{const e=$('#'+id);return e?dshNum(e.value,a,b):undefined;},m=v('pt_m',0,300),t=v('pt_t',0,300),g=v('pt_g',-450,6000),mg=v('pt_mg',-450,6000),f=v('pt_f',1,90);
  if([m,t,g,mg,f].some(Number.isNaN)||m==null||f===null){S_.textContent='❌ في رقم مو صحيح';return;}DSH.my=m;if(f!==undefined)DSH.ghz=f;if(mg!==undefined){DSH.myg=mg;DSH.mygAt=dshMe();}
  if(T){const p=dshH(T.id);if(t==null)delete p.m;else p.m=t;if(g!==undefined){if(g==null)delete p.g;else p.g=g;}}
  dshSave();save();dshTab('path');const s=$('#pt_s');if(s)s.textContent='✅ انحفظ';}
function dshObs(){const B=$('#pt_ob');if(!B)return;B.innerHTML=DB.obs.map(o=>`<div class="row"><div class="nm"><b>${esc(o.n||'عائق')}</b><span>${o.h} م</span></div><button class="btn ghost sm" onclick="dshObDel('${o.id}')">🗑</button></div>`).join('')+`<button class="btn ghost w mt" onclick="dshObAdd()">➕ ضيف عائق</button>`;}
async function dshObAdd(at){const T=dshT(),me=dshMe();DSH.ob=at||null;sheet('🌳 عائق جديد',`${at?'':'<div class="muted" style="font-size:13px">المس مكان العائق، قريب من الخط البرتقالي.</div><div id="ob_mm" class="map"></div>'}<div class="frm mt"><label><span>شو هو؟</span><input class="ipt" id="ob_n" maxlength="30" placeholder="بناية 4 طوابق"></label><label><span>ارتفاعه بالمتر (الطابق تقريباً 3.2)</span><input class="ipt" id="ob_h" inputmode="decimal"></label><button class="btn" onclick="dshObSave()">💾 احفظ العائق</button></div><div id="ob_m" class="mt" style="color:var(--bad)"></div>`);
  if(at)return;const m=mapIn('ob_mm',me||(T?[T.la,T.lo]:null),15);if(!m)return;if(me&&T){const l=L.polyline([me,[T.la,T.lo]],{color:'#f59e0b',weight:3}).addTo(m);m.fitBounds(l.getBounds().pad(.1));}let k=null;m.on('click',e=>{DSH.ob=[e.latlng.lat,e.latlng.lng];if(k)k.setLatLng(e.latlng);else k=L.circleMarker(e.latlng,{radius:9,color:'#fff',fillColor:'#dc2626',fillOpacity:1}).addTo(m);});}
function dshObSave(){const M=$('#ob_m'),h=dshNum($('#ob_h').value,1,300);if(!DSH.ob){M.textContent='المس مكانه على الخريطة أول';return;}if(h==null||Number.isNaN(h)){M.textContent='اكتب ارتفاعه بالمتر';return;}
  DB.obs.push({id:uid(),la:DSH.ob[0],lo:DSH.ob[1],h,n:$('#ob_n').value.trim()});save();closeSheet();if(MP)MP.tap=null;DSH.path=null;DSH.pk='';draw();}
async function dshObDel(id){if(!await ask('حذف العائق؟','🗑 احذف'))return;DB.obs=DB.obs.filter(o=>o.id!==id);save();DSH.path=null;DSH.pk='';draw();}
async function dshPrep(){const b=$('#pt_pr'),me=dshMe();if(!me){b.textContent='حدد موقعك أول (GPS أو خريطة)';return;}if(DSH.prep)return;DSH.prep=1;const st=new Set(),n=2**DZ,tx=(la,lo)=>{const s=Math.sin(la*D2R);st.add(Math.floor((lo+180)/360*n)+'_'+Math.floor((.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n));};
  dshTargets(1).filter(t=>t.dm<30000).sort((a,c)=>a.dm-c.dm).forEach(t=>{for(let i=0;i<=24;i++)tx(me[0]+(t.la-me[0])*i/24,me[1]+(t.lo-me[1])*i/24);});
  for(const a of[-.03,0,.03])for(const o of[-.03,0,.03])tx(me[0]+a,me[1]+o);const A=[...st].slice(0,80);let ok=0;const say=t=>{const e=$('#pt_pr');if(e)e.textContent=t;};
  for(const k of A){say(`⏳ ${ok}/${A.length}`);try{const[x,y]=k.split('_');await dshTile(+x,+y);ok++;}catch(e){}}DSH.prep=0;
  await poiAround(me);
  say(ok===A.length?`✅ جاهز بلا نت (${ok} قطعة)`:`⚠️ نزل ${ok} من ${A.length}، تأكد من النت واضغط مرة تانية`);}

/* ---------- 🎯 المعايرة ---------- */
function dshCalM(){const F=$('#cmp_cf');if(!DSH.pos){F.innerHTML='<div class="rec bad mt">شغّل البوصلة والـ GPS أول</div>';return;}DSH.lm=null;
  F.innerHTML=`<div id="cc_mm" class="map"></div><div class="muted" style="font-size:12.5px">المس المعلم اللي شايفه (خزان، مئذنة، برج…).</div><button class="btn w mt" id="cc_b" onclick="DSH.lm?dshCalDo(DSH.lm.br,'معلم الخريطة',DSH.lm.dm):($('#cc_m').innerHTML='<div class=\\'rec bad mt\\'>المس المعلم على الخريطة أول</div>')">🎯 موجّه عليه، عاير</button><div id="cc_m"></div>`;
  const m=mapIn('cc_mm',DSH.pos,15);if(!m)return;L.circleMarker(DSH.pos,{radius:7,color:'#fff',fillColor:'#22c55e',fillOpacity:1}).bindTooltip('أنا').addTo(m);let ln=null;
  m.on('click',e=>{const p=[e.latlng.lat,e.latlng.lng];DSH.lm={br:dshBear(DSH.pos,p),dm:dshDist(DSH.pos,p)};if(ln)ln.setLatLngs([DSH.pos,p]);else ln=L.polyline([DSH.pos,p],{color:'#f59e0b',weight:3}).addTo(m);$('#cc_m').innerHTML=`<div class="muted mt">على بُعد ${dshKm(DSH.lm.dm)} • ${DSH.lm.br.toFixed(1)}°</div>`;});}
function dshCalS(){const F=$('#cmp_cf'),p=dshMe();if(off('sun')){F.innerHTML=OFFMSG;return;}if(!p){F.innerHTML='<div class="rec bad mt">شغّل البوصلة والـ GPS أول</div>';return;}const s=dshSun(Date.now(),p[0],p[1]),e=t=>{F.innerHTML=`<div class="rec bad mt">${t}</div>`;};
  if(s.al<3)return e('الشمس غايبة أو واطية كتير هلق');if(s.al>65)return e('الشمس عالية كتير والظل قصير. استعمل برج أو معلم، أو جرّب قبل الظهر أو بعده.');
  F.innerHTML=`<div class="rec mt">1. خلّي الموبايل <b>مسطّح</b>، ووقّف قلم على طرف الشاشة <b>اللي فوق</b>.<br>2. لف الموبايل لحتى يصير ظل القلم نازل بالنص تماماً <b>لعندك</b>.<br>3. هيك رأس الموبايل على الشمس. اضغط عاير.<br><b>⚠️ لا تطّلع بالشمس بعينك.</b> ولازم ساعة الموبايل تكون مزبوطة.</div><button class="btn w mt" id="cc_b" onclick="dshCalDo('sun','الشمس',1e9)">☀️ الظل مزبوط، عاير</button><div id="cc_m"></div>`;}

/* ---------- 🏆 الأبراج ---------- */
function dshBestH(){const me=dshMe();return `${off('map')?'':'<button class="btn ghost w" style="margin-bottom:12px" onclick="dshTab(\'map\')">🗺 ارجع للخريطة</button>'}<div class="card"><h2>🗼 أبراجك <span class="m">${DB.pts.length}</span></h2>
    <div class="g2"><button class="btn" onclick="ptEdit()">➕ برج جديد</button><button class="btn ghost" onclick="doImport()">📥 استيراد</button></div>
    ${DB.pts.length>6?'<input class="ipt mt" id="pl_q" placeholder="🔍 بحث" oninput="ptList()">':''}<div id="pl"></div></div>
  <div class="card"><h2>🏆 أحسن برج لموقعك</h2><div class="muted" style="font-size:12.5px">بيقارن أبراجك لحد 25 كم: الطريق، والمسافة، واتجاه البث إذا كاتبه.</div>${off('best')?OFFMSG:`<button class="btn w mt" id="bs_b" onclick="dshBest()">🔎 قارن الأبراج</button>`}<div id="bs_o"></div>${me?'':'<div class="muted mt" style="font-size:12.5px">لازم موقعك أول، من الـ GPS أو من الخريطة.</div>'}</div>`;}
function dshNear(){ptList();}
function dshScore(x,p){let s=100;const y=[];if(p.st==='bad'){s-=60;y.push('🔴 مسكّر');}else if(p.st==='warn'){s-=20;y.push('🟡 ضيّق');}else y.push('🟢 مكشوف');s-=x.dm/1000*3;y.push(dshKm(x.dm));
  if(x.dr!=null){const o=Math.abs(n180(x.br+180-x.dr)),w=(x.bw||90)/2;if(x.bw!==360){if(o>w*1.5){s-=25;y.push('📡 برّا اتجاه بثه');}else if(o>w){s-=10;y.push('📡 على طرف بثه');}}}return {s:Math.max(0,Math.round(s)),y};}

/* ---------- 📒 التركيب ---------- */
/* الماركة، الاسم، الكسب dBi، الجيل (n = سلسلة M وما شابه، ac) */
const DANT=[
['Ubiquiti','NanoStation Loco M5',13,'n'],['Ubiquiti','NanoStation M5',16,'n'],['Ubiquiti','NanoStation 5AC Loco',13,'ac'],['Ubiquiti','NanoStation 5AC',16,'ac'],['Ubiquiti','NanoBeam M5-16',16,'n'],['Ubiquiti','NanoBeam 5AC-19',19,'ac'],['Ubiquiti','LiteBeam M5-23',23,'n'],['Ubiquiti','LiteBeam 5AC-23',23,'ac'],['Ubiquiti','PowerBeam M5-300',22,'n'],['Ubiquiti','PowerBeam M5-400',25,'n'],['Ubiquiti','PowerBeam 5AC Gen2',25,'ac'],['Ubiquiti','PowerBeam 5AC-500',27,'ac'],['Ubiquiti','LiteAP AC (LAP-120)',16,'ac'],['Ubiquiti','NanoStation Loco M2',8,'n'],['Ubiquiti','NanoStation M2',11,'n'],
['MikroTik','SXTsq 5 ac',16,'ac'],['MikroTik','SXT Lite5',16,'n'],['MikroTik','DISC Lite5',21,'n'],['MikroTik','LHG 5',24.5,'n'],['MikroTik','LHG XL 5',27,'n'],['MikroTik','QRT 5',24,'n'],['MikroTik','mANTBox 15s',15,'ac'],['MikroTik','mANTBox 19s',19,'ac'],['MikroTik','LHG 60G',42],
['TP-Link','CPE510',13,'n'],['TP-Link','CPE610',23,'n'],['TP-Link','CPE710',23,'ac'],
['Mimosa','C5x بلا هوائي',8,'ac'],['Mimosa','C5x + N5-X12',12,'ac'],['Mimosa','C5x + N5-X16',16,'ac'],['Mimosa','C5x + N5-X20',20,'ac'],['Mimosa','C5x + N5-X25',25,'ac'],['Mimosa','C5x + N5-X30',30,'ac'],
['عام','قطاعي 120°',19],['عام','قطاعي 90°',20],['عام','Omni',13],['عام','صحن 30 dBi',30]];
const CUS='غيره (اكتب الكسب)';
const C5C='C5c + صحن خارجي',isC=n=>n===CUS||n===C5C,isM=n=>/^C5[xc]/.test(n||''),dshGen=n=>n===C5C?'ac':(DANT.find(x=>x[1]===n)||[])[3];
const dshGain=(n,g)=>{if(isC(n))return g!=null?g:n===C5C?27:20;const a=DANT.find(x=>x[1]===n);return a?a[2]:null;};
const dshOpt=s=>{let h='',b='';DANT.forEach(a=>{if(a[0]!==b){h+=(b?'</optgroup>':'')+`<optgroup label="${a[0]}">`;b=a[0];}h+=`<option value="${esc(a[1])}"${a[1]===s?' selected':''}>${esc(a[1])} (${a[2]} dBi)</option>`;});return h+`</optgroup><optgroup label="Mimosa C5c"><option value="${C5C}"${s===C5C?' selected':''}>${C5C}</option></optgroup><option value="${CUS}"${s===CUS?' selected':''}>${CUS}</option>`;};
/* خسارة الفراغ + 2 dB كبلات وتوجيه + امتصاص الأوكسجين حوالين 60 غيغا (≈15 dB/كم) */
function dshRsl(D,ghz,tx,ga,gc){const km=Math.max(.02,D/1000);return tx+ga+gc-(20*Math.log10(km)+20*Math.log10(ghz*1000)+32.44)-2-(ghz>57&&ghz<66?15*km:0);}
/* ---------- حاسبة الربط ----------
   الحساسية: -93 dBm على قناة 20 لأبطأ سرعة (مواصفات Mimosa C5x)، +3 لكل مضاعفة للقناة، وفروق السرعات من معيار 802.11ac.
   السرعة الفعلية (تنزيل + رفع سوا) ≈ 65% من سرعة الهوا بـ Mimosa و55% بالباقي، ومع 3 dB احتياط. */
const MCSD=[0,3,5,8,12,16,17,18,23,25],PHY={20:[14.4,28.9,43.3,57.8,86.7,115.6,130,144.4,173.3],40:[30,60,90,120,180,240,270,300,360,400],80:[65,130,195,260,390,520,585,650,780,866.7]};
/* خسارة العائق (حافة السكين) من أضيق نقطة بالطريق */
function dshDiff(p){if(!p||!p.w||!(p.w.F>0))return 0;const v=-p.w.cl*Math.SQRT2/p.w.F;if(v<=-.78)return 0;return Math.min(60,6.9+20*Math.log10(Math.sqrt((v-.1)**2+1)+v-.1));}
function dshRate(sig,bw,gen,nz,ef){const base=-93+3*Math.log2(bw/20),mn=Math.max(base,nz!=null?nz+2:-200),mg=sig-mn,L=PHY[bw],mx=Math.min(L.length-1,gen==='n'?7:9);let k=-1;for(let i=0;i<=mx;i++)if(mg>=MCSD[i]+3)k=i;return {bw,mg,k,mb:k<0?0:Math.round(L[k]*(ef||.55)/5)*5||5};}
function dshLink(T){const X=dshH(T.id),ta=X.a||'قطاعي 120°',ga=dshGain(ta,X.ag)||19,gc=dshGain(DSH.ct,DSH.cg)||23,tx=X.tx!=null?X.tx:22,ct=DSH.ctx!=null?DSH.ctx:22,p=DSH.path&&DSH.pk===dshKey(T)?DSH.path:null,df=dshDiff(p),g=[dshGen(ta),dshGen(DSH.ct)],gen=g.includes('n')||DSH.ghz<3?'n':'ac',dn=dshRsl(T.dm,DSH.ghz,tx,ga,gc)-df,up=dshRsl(T.dm,DSH.ghz,ct,ga,gc)-df;
  const br=n=>isM(n)?'Mimosa':(DANT.find(x=>x[1]===n)||['عام'])[0],b1=br(ta),b2=br(DSH.ct);return {ta,ga,gc,tx,ct,p,df,gen,ef:b1==='Mimosa'&&b2==='Mimosa'?.65:.55,mix:b1!==b2&&b1!=='عام'&&b2!=='عام',dn:Math.round(dn),up:Math.round(up)};}
/* كل القنوات، والأنسب: أسرع قناة هامشها 15 dB أو أكتر */
function dshChans(sig,gen,ef){if(DSH.ghz>10)return null;const L=(gen==='n'?[20,40]:[20,40,80]).map(b=>dshRate(sig,b,gen,DSH.nz,ef)),ok=L.filter(x=>x.mg>=15&&x.k>=0);let b=null;ok.forEach(x=>{if(!b||x.mb>b.mb*1.1)b=x;});return {L,b:b||(L[0].k>=0?L[0]:null)};}
const mgTx=m=>m>=20?['🟢','متين','var(--ok)']:m>=10?['🟡','ممكن يقطع','var(--warn)']:['🔴','ضعيف','var(--bad)'];
function dshJobH(){const T=dshT(),X=T?dshH(T.id):{},A=PR.adv,ta=X.a||'قطاعي 120°',cv=(id,v)=>`<input class="ipt" id="${id}" inputmode="decimal" value="${v}" onchange="dshAnt()">`;return `<div class="card"><h2>📶 حاسبة الربط</h2>${off('sig')?OFFMSG:`<div class="frm">
    <label><span>صحن الزبون</span><select class="ipt" id="sg_c" onchange="dshAnt()">${dshOpt(DSH.ct)}</select></label>
    ${isC(DSH.ct)?`<label class="inl"><span>كسب صحن الزبون (dBi)</span>${cv('sg_cg',dshGain(DSH.ct,DSH.cg))}</label>`:''}
    <label><span>جهاز البرج</span><select class="ipt" id="sg_a" onchange="dshAnt()">${dshOpt(ta)}</select></label>
    ${isC(ta)?`<label class="inl"><span>كسب صحن البرج (dBi)</span>${cv('sg_ag',dshGain(ta,X.ag))}</label>`:''}
    ${A||isM(ta)?`<label class="inl"><span>طاقة إرسال البرج (dBm)${isM(ta)?'<br><span class="muted" style="font-size:12px">C5x لحد 27</span>':''}</span>${cv('sg_p',X.tx!=null?X.tx:22)}</label>`:''}
    ${A||isM(DSH.ct)?`<label class="inl"><span>طاقة إرسال الزبون (dBm)${isM(DSH.ct)?'<br><span class="muted" style="font-size:12px">C5x لحد 27</span>':''}</span>${cv('sg_ct',DSH.ctx!=null?DSH.ctx:22)}</label>`:''}
    ${A?`<label class="inl"><span>التشويش (Noise)<br><span class="muted" style="font-size:12px">من صفحة الجهاز، وفاضي = منطقة هادية</span></span><input class="ipt" id="sg_nz" inputmode="text" dir="ltr" placeholder="-90" value="${DSH.nz!=null?DSH.nz:''}" onchange="dshAnt()"></label>`:''}
    <div>${dshBandH()}</div>
    <label class="inl"><span>الإشارة اللي طلعت معك</span><input class="ipt" id="sg_r" inputmode="text" dir="ltr" placeholder="-58" oninput="DSH.sg=this.value;dshSig()" value="${esc(DSH.sg||'')}"></label></div>`}<div id="sg_o" class="mt"></div></div>
  <div class="card"><h2>🔁 للي واقف عند البرج</h2><div id="sg_b"></div></div>
  <div class="card"><h2>💾 احفظ هالتركيب</h2><div class="frm"><label><span>الزبون أو المكان</span><input class="ipt" id="jb_n" maxlength="40"></label><label><span>ملاحظة</span><input class="ipt" id="jb_t" maxlength="200"></label></div><button class="btn w mt" onclick="dshJobSave()">💾 احفظ</button><div id="jb_o" style="font-size:12.5px;margin-top:6px"></div></div>
  <div class="card"><h2>📒 سجل التركيب <span class="m" id="jb_c">${DB.jobs.length}</span></h2><input class="ipt" id="jb_q" placeholder="🔍 بحث" oninput="dshJobs()"><div id="jb_s"></div></div>`;}
function dshAnt(){const T=dshT(),v=(id,a,b)=>{const e=$('#'+id);return e?dshNum(e.value,a,b):undefined;},cg=v('sg_cg',0,60),ag=v('sg_ag',0,60),tx=v('sg_p',-10,40),ctx=v('sg_ct',-10,40),ne=$('#sg_nz'),nz=ne?(ne.value.trim()?dshNeg(ne.value):null):undefined;
  if([cg,ag,tx,ctx].some(Number.isNaN)||ne&&ne.value.trim()&&nz==null){toast('في رقم مو صحيح');return;}if(cg!=null&&$('#sg_c').value===DSH.ct)DSH.cg=cg;if($('#sg_c').value!==DSH.ct){DSH.ct=$('#sg_c').value;if(isC(DSH.ct))DSH.cg=null;}if(ctx!=null)DSH.ctx=ctx;if(nz!==undefined)DSH.nz=nz;if(T){const p=dshH(T.id);const na=$('#sg_a').value;if((p.a||'قطاعي 120°')!==na)delete p.ag;else if(ag!=null)p.ag=ag;p.a=na;if(tx!=null)p.tx=tx;save();}dshSave();draw();}
function dshSig(){const O=$('#sg_o'),T=dshT(),Bk=$('#sg_b');if(!O)return;if(!T||T.dm==null){O.innerHTML=Bk.innerHTML='<div class="muted">لازم موقعك والبرج أول.</div>';return;}
  if(!off('sig')){const K=dshLink(T),e=K.dn,r=dshNeg($('#sg_r').value),wk=Math.min(K.dn,K.up);
  let t=`<div class="rec">لازم تطلع معك حوالي <b dir="ltr">${e} dBm</b> على ${dshKm(T.dm)}${K.up<K.dn-2?`، وعند البرج <b dir="ltr">${K.up} dBm</b>`:''}${K.df>=1?`<br>⛰ محسوب معها ${Math.round(K.df)} dB خسارة من الطريق${K.p.st==='bad'?' المسكّر':''}`:''}</div>`;
  if(r!=null){const d=e-r;t+=d<=5?`<div class="rec ok mt">✅ التوجيه ممتاز${d<-6?' (أقوى من المتوقع، تأكد من نوع الأجهزة)':''}</div>`:d<=11?`<div class="rec mt" style="border-color:var(--warn)">🟡 ناقصك ${d} dB. حرّك الصحن شوي شوي يمين ويسار، وبعدها فوق وتحت.</div>`:`<div class="rec bad mt">🔴 ناقصك ${d} dB، وهاد كتير. غالباً ماسك <b>طرف الشعاع</b> مو نصه، أو في عائق. لف 10° لكل جهة ودوّر على قمة أقوى.</div>`;}
  if(K.mix)t+='<div class="rec mt" style="border-color:var(--warn)">⚠️ الطرفين من ماركتين مختلفتين. ما بيربطوا إلا إذا الجهازين على وضع WiFi العادي، والسرعة بتكون أقل.</div>';
  const C=dshChans(r!=null?Math.min(r,r+K.up-K.dn):wk,K.gen,K.ef);
  if(C)t+=`<div style="font-weight:700;margin-top:10px">السرعة المتوقعة ${r!=null?'بإشارتك':''}</div>${C.L.map(x=>{const m=mgTx(x.mg);return `<div class="row"><div class="nm"><b>${x===C.b?'⭐ ':''}قناة ${x.bw}</b><span>${m[0]} ${m[1]} • هامش ${Math.round(x.mg)} dB</span></div><b class="tn" style="color:${m[2]}">${x.k<0?'ما بتشتغل':'~'+x.mb+' ميغا'}</b></div>`;}).join('')}${C.b?`<div class="rec ${C.b.mg>=15?'ok':'bad'} mt">⭐ الأنسب <b>قناة ${C.b.bw}</b>${C.b.mg<15?'، بس الربط ضعيف: بدك صحن أقوى أو برج أقرب':C.L.some(x=>x.bw>C.b.bw&&x.k>=0)?'، والأعرض منها بيقطع أسرع':''}</div>`:'<div class="rec bad mt">🔴 الإشارة ما بتكفي. بدك صحن أقوى أو برج أقرب</div>'}<button class="btn ghost w mt" onclick="dshReport()">📄 ابعت تقرير الربط</button>`;
  O.innerHTML=t+`<div class="muted" style="font-size:12px;margin-top:6px">تقديري. السرعة = تنزيل + رفع سوا${K.gen==='n'?'، والأجهزة من جيل M':''}، وبلا حساب ${DSH.nz!=null?'التشويش المتغيّر':'تشويش المنطقة'}.</div>`;}
  const me=dshMe(),bb=dshBear([T.la,T.lo],me),mg=n360(bb-dshDecNow()),pp=DSH.path&&DSH.pk===dshKey(T)?DSH.path:null;if(!pp&&!off('path'))dshNeed().then(x=>{if(x&&$('#sg_o'))dshSig();});
  const tx=`توجيه ${T.n}\nالاتجاه: ${bb.toFixed(1)}° من الشمال الحقيقي (${dshDirN(bb)})\nعلى بوصلة عادية: ${mg.toFixed(1)}°\nالمسافة: ${dshKm(T.dm)}${pp?`\nالميلان: ${Math.abs(pp.tilt)<.15?'مستوي':(pp.tilt>0?'نزّل ':'ارفع ')+dshDg(pp.tilt)}`:''}\nمكان الطرف التاني: https://maps.google.com/?q=${me[0].toFixed(6)},${me[1].toFixed(6)}`;DSH.btx=tx;
  Bk.innerHTML=`<div style="white-space:pre-line;font-size:13.5px">${esc(tx)}</div><div class="g2 mt"><button class="btn" onclick="N.share(DSH.btx)">📤 ابعته</button><button class="btn ghost" onclick="N.copy(DSH.btx);this.textContent='✅ انتسخ'">📋 نسخ</button></div>`;}
/* تقرير الربط: الطرفين وكل الأرقام */
async function dshReport(){const T=dshT(),me=dshMe();if(!T||!me)return;await Promise.race([dshNeed(),new Promise(r=>setTimeout(r,4000))]);const K=dshLink(T),p=K.p,r=dshNeg(DSH.sg||''),C=dshChans(r!=null?Math.min(r,r+K.up-K.dn):Math.min(K.dn,K.up),K.gen,K.ef),bb=dshBear([T.la,T.lo],me),tl=a=>Math.abs(a)<.15?'مستوي':(a>0?'ارفع ':'نزّل ')+dshDg(a),ll=(a,b)=>`https://maps.google.com/?q=${a.toFixed(6)},${b.toFixed(6)}`;
  const back=p?(Math.atan((p.h1-p.h2)/p.D)-p.D/(2*DKR))*R2D:0,t=[`📡 تقرير ربط: ${T.n}`,`المسافة: ${dshKm(T.dm)} • التردد: ${DSH.ghz} غيغا`,'','🏠 طرف الزبون',`الجهاز: ${DSH.ct} (${K.gc} dBi)`,`الاتجاه: ${T.br.toFixed(1)}° ${dshDirN(T.br)}${p?' • '+tl(p.tilt):''}`,`الارتفاع عن الأرض: ${DSH.my} م`,ll(me[0],me[1]),'','🗼 طرف البرج',`الجهاز: ${K.ta} (${K.ga} dBi)`,`الاتجاه: ${bb.toFixed(1)}° ${dshDirN(bb)}${p?' • '+tl(back):''}`,`الارتفاع عن الأرض: ${dshMast(T.id)} م${dshH(T.id).m==null?' (تقديري)':''}`,ll(T.la,T.lo),'','📶 النتيجة',...(p?[`الطريق: ${p.st==='ok'?'مكشوف':p.st==='warn'?'مكشوف بس ضيّق':'مسكّر، ارفع الصحن '+Math.ceil(p.up)+' م'}`]:[]),`الإشارة المتوقعة: ${K.dn} dBm عند الزبون، ${K.up} dBm عند البرج`,...(r!=null?[`الإشارة الحقيقية: ${r} dBm`]:[]),...(C&&C.b?[`أنسب قناة: ${C.b.bw} ميغاهرتز • السرعة ~${C.b.mb} ميغا • هامش ${Math.round(C.b.mg)} dB`]:[]),'','الأرقام تقديرية • بوصلة الفني'].join('\n').replace(/\u200e/g,'');DSH.rep=t;N.share(t);}
async function dshJobSave(){const O=$('#jb_o'),n=$('#jb_n').value.trim(),nt=$('#jb_t').value.trim(),T=dshT(),me=dshMe();if(!n){O.textContent='اكتب اسم الزبون أو المكان';return;}if(!T||!me){O.textContent='لازم موقعك والبرج';return;}O.textContent='⏳ …';const p=await Promise.race([dshNeed(),new Promise(r=>setTimeout(()=>r(null),4000))]),X=dshH(T.id);
  DB.jobs.unshift({id:uid(),t:Date.now(),n,tid:T.id,tn:T.n,la:me[0],lo:me[1],br:T.br,dm:T.dm,tl:p?p.tilt:null,mh:DSH.my,sg:dshNeg(DSH.sg||''),ct:DSH.ct,nt});if(!save())return;DSH.sg='';dshTab('job');const o=$('#jb_o');if(o)o.textContent='✅ انحفظ';}
function dshJobs(){const B=$('#jb_s');if(!B)return;dshSet('jb_c',String(DB.jobs.length));const q=($('#jb_q').value||'').trim().toLowerCase(),A=DB.jobs.filter(j=>!q||(j.n+' '+j.tn+' '+(j.nt||'')).toLowerCase().includes(q)),K=A.slice(0,80);
  B.innerHTML=K.length?K.map(j=>`<div class="row"><div class="nm"><b>${esc(j.n)} ← ${esc(j.tn)}</b><span>${j.br.toFixed(1)}° ${dshDirN(j.br)}${j.tl!=null?' • ميلان '+(j.tl>=0?'⬆':'⬇')+dshDg(j.tl):''} • ${dshKm(j.dm)}${j.sg!=null?` • <bdi dir="ltr">${j.sg} dBm</bdi>`:''}</span><span>${new Date(j.t).toLocaleDateString('en-GB')} • ${esc(j.ct||'')}${j.nt?' • '+esc(j.nt):''}</span></div><button class="btn ghost sm" onclick="dshJobGo('${j.id}')">🧭</button><button class="btn ghost sm" onclick="dshJobDel('${j.id}')">🗑</button></div>`).join('')+(A.length>80?`<div class="muted" style="font-size:12px">أول 80 من ${A.length}، ابحث لتلاقي الباقي.</div>`:'')+'<div class="muted" style="font-size:12px;margin-top:6px">🧭 بيرجّع نفس الموقع والبرج لتعيد توجيه الصحن إذا تحرّك.</div>':'<div class="muted mt">ما في تركيبات محفوظة.</div>';}
function dshJobGo(id){const j=DB.jobs.find(x=>x.id===id);if(!j)return;if(!DB.pts.some(p=>p.id===j.tid)){toast('البرج محذوف من قائمتك');return;}DSH.man=[j.la,j.lo];if(j.mh!=null)DSH.my=j.mh;DSH.sel=j.tid;DSH.tab='aim';dshMoved();scrollTo(0,0);}
async function dshJobDel(id){if(!await ask('حذف التركيب من السجل؟','🗑 احذف'))return;DB.jobs=DB.jobs.filter(j=>j.id!==id);save();dshJobs();}
