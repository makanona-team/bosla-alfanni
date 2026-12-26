/* بوصلة الفني: البيانات والصفحات وطبقة التحكم */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"'`]/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const parse=(s,d)=>{try{return JSON.parse(s)||d;}catch(e){return d;}};
const INFO=parse(N.info(),{});
const API=(INFO.api||'').replace(/\/$/,'');
const fin=(x,a,b)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b;

/* ---------- البيانات (ملف محفوظ بالموبايل) ---------- */
const str=(x,n)=>x==null?'':String(x).replace(/[\u0000-\u0008\u000b-\u001f]/g,'').slice(0,n);
const sid=x=>/^[a-z0-9]{3,24}$/i.test(x||'')?x:uid();
function cleanPt(p){if(!p||!fin(p.la,-85,85)||!fin(p.lo,-180,180))return null;const o={id:sid(p.id),n:str(p.n,50).trim()||'بلا اسم',k:p.k==='l'?'l':'t',la:p.la,lo:p.lo};
  for(const[k,a,b]of[['m',0,300],['g',-450,6000],['tx',-10,40],['ag',0,60],['dr',0,360],['bw',1,360]])if(fin(p[k],a,b))o[k]=p[k];if(p.a)o.a=str(p.a,40);if(p.nt)o.nt=str(p.nt,200);return o;}
function cleanDb(d){d=d||{};const A=x=>Array.isArray(x)?x:[];
  return {v:1,pts:A(d.pts).map(cleanPt).filter(Boolean),obs:A(d.obs).filter(o=>o&&fin(o.la,-85,85)&&fin(o.lo,-180,180)&&fin(o.h,0,500)).map(o=>({id:sid(o.id),la:o.la,lo:o.lo,h:o.h,n:str(o.n,30)})),
    jobs:A(d.jobs).filter(j=>j&&fin(j.la,-85,85)&&fin(j.lo,-180,180)&&fin(j.br,0,360)&&fin(j.dm,0,1e8)).map(j=>({id:sid(j.id),t:fin(j.t,0,1e14)?j.t:0,n:str(j.n,40),tid:sid(j.tid),tn:str(j.tn,50),la:j.la,lo:j.lo,br:j.br,dm:j.dm,tl:fin(j.tl,-90,90)?j.tl:null,mh:fin(j.mh,0,300)?j.mh:null,sg:fin(j.sg,-120,0)?j.sg:null,ct:str(j.ct,40),nt:str(j.nt,200)}))};}
const rawDb=N.load('db');
let DB=cleanDb(parse(rawDb,{}));
if(rawDb&&!parse(rawDb,null))N.save('dbbad',rawDb);   // ملف معطوب: نحتفظ بنسخة منه بدل ما نمسحه
function save(){const ok=N.save('db',JSON.stringify(DB));if(!ok)toast('⚠️ ما انحفظ! تأكد من مساحة الموبايل');return ok;}
const PR=Object.assign({theme:'auto',adv:false},parse(N.load('pref'),{}));
const savePr=()=>N.save('pref',JSON.stringify(PR));
const DSH={sel:null,snd:false,on:false,pos:null,acc:null,hd:null,ac:null,beepAt:0,ok:false,tab:'aim',my:4,ghz:5.5,ct:'LiteBeam 5AC-23',man:null,zero:0,raw:[],fs:null,sl:null,mode:'top',jit:0,pit:null,cal:null,lock:null,fix:null,rot:{},dem:{},path:null,pk:'',lv:false,cap:null};
const DK=['sel','snd','my','myg','mygAt','ghz','ct','cg','ctx','nz','man','zero'];
(o=>DK.forEach(k=>{if(o[k]!=null)DSH[k]=o[k];}))(PR.d||{});
function dshSave(){PR.d={};DK.forEach(k=>{if(DSH[k]!=null)PR.d[k]=DSH[k];});savePr();}
const dshMe=()=>DSH.man||DSH.pos;
function dshTargets(all){const me=dshMe();const L_=DB.pts.filter(p=>all||p.k==='t').map(p=>Object.assign({},p,{ic:p.k==='l'?'📍':'🗼'}));if(me)L_.forEach(x=>{x.dm=dshDist(me,[x.la,x.lo]);x.br=dshBear(me,[x.la,x.lo]);});return L_;}

/* ---------- نوافذ صغيرة ---------- */
let tT=0;function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(tT);tT=setTimeout(()=>{e.hidden=true;},3500);}
const buzz=ms=>{try{N.vibrate(ms);}catch(e){}};
let shut=null;
function sheet(t,h,onClose){closeSheet();shut=onClose||null;const M=$('#modal');M.innerHTML=`<div><h2>${esc(t)}</h2>${h}<button class="btn ghost w mt" onclick="closeSheet()">✕ سكّر</button></div>`;M.hidden=false;M.onclick=e=>{if(e.target===M)closeSheet();};}
function closeSheet(){const M=$('#modal'),f=shut;shut=null;M.hidden=true;M.innerHTML='';if(f)f();}
function ask(t,yes){return new Promise(r=>{let v=false;sheet('تأكيد',`<div style="font-size:15px;white-space:pre-line">${esc(t)}</div><button class="btn w mt" id="ask_y">${esc(yes||'نعم')}</button>`,()=>r(v));$('#ask_y').onclick=()=>{v=true;closeSheet();};});}
function goBack(){if(TW){if(TW.step!=='go')twClose();return true;}if(!$('#block').hidden)return false;if(!$('#modal').hidden){closeSheet();return true;}if($('#cmp_pm')&&$('#cmp_pm').innerHTML){$('#cmp_pm').innerHTML='';return true;}if(DSH.tab==='best'&&!off('map')){dshTab('map');return true;}if(MP&&MP.rot==='m'){mpMatchEnd();return true;}if(MP&&(MP.sel||MP.tap||MP.mv)){mpClose();return true;}if(DSH.tab!=='aim'){dshTab('aim');return true;}return false;}

/* ---------- 🔄 تصفير ---------- */
function resetSh(){const n=DB.pts.length,j=DB.jobs.length,o=parse(N.load('dbold'),null);sheet('🔄 ابدأ من جديد',`<button class="btn w" onclick="resetGo('job')">🔄 شغلة جديدة</button><div class="muted" style="font-size:12.5px;margin:4px 0 10px">بيصفّر موقعك والبرج المختار والتثبيت والإشارة. أبراجك وسجلك بيضلوا.</div>
  ${n||DB.obs.length?`<button class="btn ghost w" onclick="resetGo('pts')">🗼 امسح الأبراج والعوائق (${n+DB.obs.length})</button>`:''}${j?`<button class="btn ghost w mt" onclick="resetGo('jobs')">📒 امسح سجل التركيب (${j})</button>`:''}<button class="btn red w mt" onclick="resetGo('all')">🗑 صفّر كلشي</button>
  ${o?`<button class="btn ghost w mt" onclick="resetUndo()">↩️ رجّع آخر شي انمسح (${o.pts.length} برج، ${o.jobs.length} تركيب)</button>`:''}`);}
function resetJob(){Object.assign(DSH,{sel:null,man:null,cal:null,lock:null,path:null,pk:'',sg:'',myg:null,mygAt:null,lv:false,ob:null,my:4,fs:null,sl:null});Object.assign(GY,{psi:null,n:0,c:0,s:0,at:0,lock:0,src:'',sus:0});mpWant=false;if(MP){MP.sel=MP.tap=MP.mv=null;if(MP.rot==='m')mpMatchEnd();}dshSave();}
async function resetGo(k){if(k!=='job'){if(!await ask({pts:'مسح كل الأبراج والعوائق؟ سجل التركيب بيضل.',jobs:'مسح كل سجل التركيب؟ الأبراج بتضل.',all:'مسح كل الأبراج والعوائق والسجل والإعدادات؟'}[k]+'\nفيك ترجّعهم من نفس الزر إذا غيّرت رأيك.','🗑 امسح'))return;
    if((DB.pts.length||DB.jobs.length||DB.obs.length)&&!N.save('dbold',JSON.stringify(DB))){toast('⚠️ ما قدرت أحفظ نسخة للرجوع، فما مسحت شي');return;}
    if(k!=='jobs'){DB.pts=[];DB.obs=[];}if(k!=='pts')DB.jobs=[];if(!save())return;if(k==='all'){N.save('reads','[]');Object.assign(DSH,{ghz:5.5,ct:'LiteBeam 5AC-23',cg:null,ctx:null,nz:null,zero:0,snd:false});PR.adv=false;PR.theme='auto';PR.mv=null;PR.north='n';PR.sat=null;theme();}}
  closeSheet();if(k!=='jobs')resetJob();mpShut();DSH.tab=k==='jobs'?'job':'aim';scrollTo(0,0);draw();toast(k==='job'?'✅ بلّش من جديد':'✅ انمسح');}
function resetUndo(){const o=cleanDb(parse(N.load('dbold'),{})),h=x=>new Set(x.map(p=>p.id)),a=h(DB.pts),b=h(DB.obs),c=h(DB.jobs);DB.pts.push(...o.pts.filter(p=>!a.has(p.id)));DB.obs.push(...o.obs.filter(p=>!b.has(p.id)));DB.jobs=DB.jobs.concat(o.jobs.filter(p=>!c.has(p.id))).sort((x,y)=>y.t-x.t);if(!save())return;N.save('dbold','');closeSheet();draw();toast('✅ رجعوا');}

/* ---------- الخريطة ---------- */
let MAPS=[];
function mapIn(id,c,z){const B=document.getElementById(id);if(!B)return null;if(off('map')||!window.L){B.style.height='auto';B.innerHTML=OFFMSG;return null;}
  MAPS=MAPS.filter(m=>{if(document.body.contains(m.getContainer()))return true;try{m.remove();}catch(e){}return false;});
  const p=DB.pts[0];if(!c&&!p)z=6;c=c||(p?[p.la,p.lo]:[34.9,38.8]);const m=L.map(id,{zoomControl:true}).setView(c,z||15);MAPS.push(m);
  baseMap(m);
  DB.pts.forEach(x=>L.circleMarker([x.la,x.lo],{radius:6,color:'#fff',weight:2,fillColor:x.k==='l'?'#a855f7':'#2563eb',fillOpacity:1}).bindTooltip(esc(x.n)).addTo(m));
  setTimeout(()=>{try{m.invalidateSize();}catch(e){}},60);return m;}
function dshPosMap(){const F=$('#cmp_pm');if(F.innerHTML){F.innerHTML='';return;}F.innerHTML='<div id="pm_m" class="map"></div><div class="muted" style="font-size:12.5px">المس مكان الصحن. مفيد لتحضّر وإنت بالبيت.</div>';const m=mapIn('pm_m',dshMe(),14);if(m)m.on('click',e=>{DSH.man=[+e.latlng.lat.toFixed(6),+e.latlng.lng.toFixed(6)];dshMoved();});}

/* ---------- الصفحات ---------- */
const TABS=[['aim','🧭','توجيه'],['path','⛰','الطريق'],['map','🗺','الخريطة'],['job','📒','التركيب'],['more','☰','المزيد']];
const OFFMSG='<div class="rec mt">🛠 هالميزة موقفة مؤقتاً للصيانة.</div>';
const off=k=>!!(HUB.off&&HUB.off.includes(k));
function dshTab(t){if(t==='path'&&off('path')&&DSH.tab!=='path'){toast('🛠 الطريق موقف مؤقتاً للصيانة');return;}if(t==='map'&&off('map'))t='best';if(t!=='map')mpWant=false;if(DSH.tab!==t)scrollTo(0,0);DSH.tab=t;draw();}
function draw(){const t=DSH.tab,V=$('#view');DSH.rot={};DSH.tk='';
  $('#tabs').innerHTML=TABS.map(([k,i,l])=>`<button class="${k===t||k==='map'&&t==='best'?'on':''}" onclick="dshTab('${k}')"><em>${i}</em>${l}</button>`).join('');
  if(t==='map'&&MP&&$('#mp')){if(off('sat')===!$('#mp_s')){mpRef();return;}}
  mpShut();if(t==='map'){V.innerHTML=mapH();mpOpen();mpRef();return;}
  V.innerHTML=(t==='more'?'':topH(t))+`<div id="cmp_body">${t==='aim'?(DB.pts.some(p=>p.k==='t')?dshAimH():''):t==='path'?(off('path')?OFFMSG:dshPathH()):t==='best'?dshBestH():t==='job'?dshJobH():moreH()}</div>`;
  if(t!=='more'){dshFill();dshChips();dshWarn();}
  if(t==='aim'&&$('#cmp_cal')){dshCalBar();dshTiltUi();dshLockUi();}if(t==='path'&&!off('path'))dshPathGo();if(t==='best')ptList();if(t==='job'){dshSig();dshJobs();}
  dshDraw();}
function topH(t){if(!DB.pts.some(p=>p.k==='t'))return t==='best'?'':`<div class="card"><h2>👋 أهلاً فيك</h2><div>ضيف أول برج، وبعدها البوصلة بتوجّه صحنك عليه وبتحسبلك الطريق والميلان.</div><button class="btn w mt" onclick="dshTab('map')">🗺 حدده على الخريطة</button><button class="btn ghost w mt" onclick="ptEdit()">➕ ضيف أول برج</button><button class="btn ghost w mt" onclick="doImport()">📥 عندي ملف أبراج (KML أو CSV)</button></div>`;
  return `<div class="card"><label><span class="muted" style="font-size:12.5px">🎯 الهدف (البرج البعيد اللي بدك توجّه عليه):</span><select class="ipt" id="cmp_sel" onchange="dshPick(this.value)"></select></label>
    <div class="g2 mt"><button class="btn" id="cmp_go" onclick="dshGo()"></button><button class="btn ghost" id="cmp_pos"></button></div>
    <div id="cmp_pm"></div><div id="cmp_warn"></div><button class="btn ghost sm w mt" onclick="resetSh()">🔄 ابدأ من جديد</button></div>`;}
function dshFill(){const S_=$('#cmp_sel');if(!S_)return;const A=dshTargets();if(dshMe())A.sort((a,b)=>a.dm-b.dm);else A.sort((a,b)=>a.n.localeCompare(b.n,'ar'));if(!A.some(x=>x.id===DSH.sel)){DSH.sel=A[0]?A[0].id:null;}
  S_.innerHTML=A.map(x=>`<option value="${x.id}"${x.id===DSH.sel?' selected':''}>🗼 ${esc(x.n)}${x.dm!=null?' — '+dshKm(x.dm):''}</option>`).join('');}
function dshChips(){const g=$('#cmp_go'),p=$('#cmp_pos');if(g){g.textContent=DSH.on?'⏹ إيقاف':'▶️ شغّل';g.className='btn'+(DSH.on?' ghost':'');}if(p){p.textContent=DSH.man?'📍 ارجع للـ GPS':'📌 من الخريطة';p.onclick=DSH.man?()=>{DSH.man=null;if(!DSH.on)dshGo();dshMoved();}:dshPosMap;}}
function dshMoved(){DSH.path=null;DSH.pk='';DSH.lock=null;dshSave();draw();}
const GEM={off:['الـ GPS مسكّر بالموبايل','gps','افتح إعدادات الموقع'],perm:['لازم تسمح للتطبيق يعرف موقعك، وإلا ما بيعرف اتجاه البرج','ask','اسمح'],never:['الموقع ممنوع عن التطبيق. اسمحله من الإعدادات','app','افتح الإعدادات'],coarse:['الموقع «التقريبي» ما بيكفي للتوجيه. اختار «دقيق»','app','افتح الإعدادات']};
function dshWarn(){const W=$('#cmp_warn');if(!W)return;let h='';if(!INFO.mag)h+='<div class="rec bad mt">هالموبايل ما فيه حساس بوصلة. فيك تستعمل الطريق والأبراج، والاتجاه بتاخدو من بوصلة تانية.</div>';
  const g=GEM[DSH.ge];if(DSH.on&&g&&!DSH.man)h+=`<div class="rec mt" style="border-color:var(--warn)">⚠️ ${g[0]}<button class="btn sm w mt" onclick="${g[1]==='ask'?'N.start()':`N.settings('${g[1]}')`}">${g[2]}</button></div>`;
  if(dshFar())h+=`<div class="rec bad mt"><b>⚠️ موقعك محطوط من الخريطة، وهو بعيد ${dshKm(dshDist(DSH.man,DSH.pos))} عن مكانك هلق.</b> الاتجاه رح يطلع غلط.<button class="btn sm w mt" onclick="DSH.man=null;dshMoved()">📍 استعمل الـ GPS</button></div>`;
  if(DSH.on&&DSH.mock)h+='<div class="rec bad mt">⚠️ في تطبيق موقع وهمي شغّال، فالاتجاه رح يطلع غلط.</div>';W.innerHTML=h;}
function dshGo(){if(DSH.on)dshStop();else{DSH.on=true;DSH.ge='';dshAudio();N.start();}draw();}
function dshStop(){DSH.on=false;N.stop();Object.assign(DSH,{hd:null,fs:null,sl:null,hdAt:null,raw:[],fix:null,pos:null,acc:null,pit:null,mg:null,mac:null,iron:0,ge:'',mock:false});}
function dshAudio(){if(!DSH.snd)return;try{DSH.ac=DSH.ac||new AudioContext();if(DSH.ac.state==='suspended')DSH.ac.resume();}catch(e){}}
/* من التطبيق: موقع وأخطاء الموقع */
function G(la,lo,ac,mock){if(!DSH.on)return;const first=!DSH.pos,f0=dshFar();dshGps(la,lo,ac);const ch=f0!==dshFar()||DSH.ge!=='coarse'&&DSH.ge!==''||DSH.mock!==!!mock;DSH.mock=!!mock;if(DSH.ge!=='coarse')DSH.ge='';if(ch)dshWarn();
  if(first&&!DSH.man){busy()?dshFill():draw();}else if(DSH.tab==='best')ptList(1);if(DSH.tab==='map')mpLive();}
function GE(k){DSH.ge=k;dshWarn();}
const busy=()=>!!TW||!$('#modal').hidden||(document.activeElement&&/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName));
function onShow(){hub();theme();twShow();}

/* ---------- 🗼 قائمة الأبراج ---------- */
let plH='';
function ptList(live){const B=$('#pl');if(!B)return;const q=($('#pl_q')?$('#pl_q').value:'').trim().toLowerCase();const A=dshTargets(1).filter(x=>!q||x.n.toLowerCase().includes(q));if(dshMe())A.sort((a,b)=>a.dm-b.dm);
  const h=A.slice(0,100).map(x=>`<div class="row"><div class="nm" onclick="${x.k==='t'?`dshPick('${x.id}');dshTab('aim')`:`ptEdit('${x.id}')`}"><b>${x.ic} ${esc(x.n)}</b><span>${x.dm!=null?`${dshKm(x.dm)} • ${dshDirN(x.br)} ${Math.round(x.br)}°`:x.la.toFixed(5)+', '+x.lo.toFixed(5)}${x.m!=null?' • ارتفاع '+x.m+' م':''}</span></div>${off('map')?'':`<button class="btn ghost sm" onclick="mpGo('${x.id}')">🗺</button>`}<button class="btn ghost sm" onclick="ptEdit('${x.id}')">✏️</button></div>`).join('')+(A.length>100?`<div class="muted" style="font-size:12px">أول 100 من ${A.length}، ابحث لتلاقي الباقي.</div>`:'')||`<div class="muted mt">${DB.pts.length?'ما في نتيجة.':'لسا ما ضفت أي برج.'}</div>`;
  if(live&&h===plH&&B.innerHTML)return;plH=h;B.innerHTML=h;}
let PE=null;
function ptEdit(id,pre){const p=id?dshH(id):{};PE={id:id||null,la:p.la,lo:p.lo,...(pre||{})};const A=PR.adv;
  sheet(id?'✏️ '+p.n:'➕ برج جديد',`<div class="frm"><label><span>الاسم</span><input class="ipt" id="pe_n" maxlength="50" value="${esc(pre&&pre.n||p.n||'')}" placeholder="مثلاً برج الشمالي"></label>
    <div><span style="font-size:13.5px">الموقع</span><div class="g2" style="margin-top:4px"><button class="btn ghost" onclick="peMap()">🗺 من الخريطة</button><button class="btn ghost" onclick="peGps()">📍 أنا عند البرج</button></div>
    <input class="ipt mt" id="pe_l" placeholder="أو الصق رابط الموقع أو الإحداثيات" oninput="pePaste()"><div id="pe_p" class="mt" style="font-weight:700"></div><div id="pe_mm"></div></div>
    <label class="inl"><span>ارتفاع الصحن عن الأرض (متر)</span><input class="ipt" id="pe_m" inputmode="decimal" value="${p.m!=null?p.m:''}" placeholder="12"></label>
    <div class="seg"><button id="pe_kt" onclick="PE.k='t';peK()">🗼 برج</button><button id="pe_kl" onclick="PE.k='l';peK()">📍 معلم للمعايرة بس</button></div>
    ${A?`<label class="inl"><span>اتجاه البث (0-360)</span><input class="ipt" id="pe_dr" inputmode="decimal" value="${p.dr!=null?p.dr:''}" placeholder="كل الجهات"></label>
    <label class="inl"><span>عرض البث (درجة)</span><input class="ipt" id="pe_bw" inputmode="decimal" value="${p.bw!=null?p.bw:''}" placeholder="90"></label>
    <label><span>ملاحظة</span><input class="ipt" id="pe_nt" maxlength="200" value="${esc(p.nt||'')}"></label>`:''}
    <button class="btn" onclick="peSave()">💾 احفظ</button>${id?`<button class="btn red" onclick="peDel()">🗑 احذف البرج</button>`:''}<div id="pe_e" style="color:var(--bad)"></div></div>`,()=>{PE=null;});
  PE.k=p.k||pre&&pre.k||'t';peK();peShow();}
function peK(){$('#pe_kt').className=PE.k==='t'?'on':'';$('#pe_kl').className=PE.k==='l'?'on':'';}
function peShow(){const e=$('#pe_p');if(e)e.innerHTML=PE.la!=null?`✅ <bdi dir="ltr">${PE.la.toFixed(6)}, ${PE.lo.toFixed(6)}</bdi>`:'<span class="muted" style="font-weight:400">لسا ما حددت الموقع</span>';}
function peSet(p){if(!PE)return;PE.la=+p[0].toFixed(7);PE.lo=+p[1].toFixed(7);peShow();}
function peMap(){const B=$('#pe_mm');if(B.innerHTML){B.innerHTML='';return;}B.innerHTML='<div id="pe_map" class="map"></div>';const at=PE.la!=null?[PE.la,PE.lo]:null,m=mapIn('pe_map',at||dshMe(),14);if(!m)return;let k=at?L.circleMarker(at,{radius:10,color:'#fff',fillColor:'#f59e0b',fillOpacity:1}).addTo(m):null;m.on('click',e=>{peSet([e.latlng.lat,e.latlng.lng]);if(k)k.setLatLng(e.latlng);else k=L.circleMarker(e.latlng,{radius:10,color:'#fff',fillColor:'#f59e0b',fillOpacity:1}).addTo(m);});}
function peGps(){const e=$('#pe_e');if(!DSH.pos){if(!DSH.on){DSH.on=true;DSH.ge='';N.start();dshChips();}e.textContent='⏳ عم يلقط الـ GPS… اضغط مرة تانية بعد شوي';return;}if(DSH.acc>25){e.textContent=`دقة الـ GPS لسا ± ${Math.round(DSH.acc)} م، استنى شوي بمكان مكشوف واضغط مرة تانية`;return;}e.textContent='';peSet(DSH.pos);}
function pePaste(){const v=$('#pe_l').value.trim(),e=$('#pe_e');e.textContent='';if(!v)return;const p=readPlace(v);if(p){peSet(p.p);if(p.n&&!$('#pe_n').value)$('#pe_n').value=p.n;return;}const u=shortUrl(v);if(u){e.textContent='⏳ عم أفتح الرابط…';LINK=q=>{const x=$('#pe_e');if(!PE||!x)return;const r=q&&readPlace(q);if(r){peSet(r.p);x.textContent='';if(r.n&&!$('#pe_n').value)$('#pe_n').value=r.n;}else x.textContent='ما قدرت أطلّع الموقع من الرابط. انسخ الإحداثيات (أرقام) من الخريطة والصقها';};N.resolve(u);}else if(v.length>8)e.textContent='ما عرفت الموقع. مثال: 35.3301, 40.1402';}
function peSave(){const e=$('#pe_e'),n=$('#pe_n').value.trim(),v=(id,a,b)=>{const x=$('#'+id);return x?dshNum(x.value,a,b):undefined;},m=v('pe_m',0,300),dr=v('pe_dr',0,360),bw=v('pe_bw',1,360);
  if(!n){e.textContent='اكتب اسم البرج';return;}if(PE.la==null){e.textContent='حدد موقع البرج';return;}if([m,dr,bw].some(Number.isNaN)){e.textContent='في رقم مو صحيح';return;}
  const old=PE.id?dshH(PE.id):{id:uid()},o=Object.assign({},old,{n,la:PE.la,lo:PE.lo,k:PE.k});for(const[k,x]of[['m',m],['dr',dr],['bw',bw]])if(x!==undefined){if(x==null)delete o[k];else o[k]=x;}const nt=$('#pe_nt');if(nt)o.nt=nt.value.trim();
  const c=cleanPt(o);if(PE.id)DB.pts=DB.pts.map(p=>p.id===PE.id?c:p);else{DB.pts.push(c);if(c.k==='t')DSH.sel=c.id;}if(!save())return;dshSave();DSH.path=null;DSH.pk='';closeSheet();if(MP){MP.tap=null;MP.sel=c.id;}draw();toast('✅ انحفظ '+c.n);}
async function peDel(){const id=PE.id,n=dshH(id).n;if(!await ask(`حذف «${n}»؟\nسجل التركيب ما بينحذف.`,'🗑 احذف'))return;DB.pts=DB.pts.filter(p=>p.id!==id);save();draw();}

/* ---------- قراءة المواقع (رابط، إحداثيات، درجات ودقائق) ---------- */
const arD=s=>s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g,'.').replace(/،/g,',');
function readPlace(s){s=arD(String(s));try{s=decodeURIComponent(s.replace(/\+/g,' '));}catch(e){}s=arD(s);const NUM='(-?\\d{1,3}\\.\\d+|-?\\d{1,3})',FL='(-?\\d{1,3}\\.\\d{3,})',ok=(a,b)=>{a=+a;b=+b;return fin(a,-85,85)&&fin(b,-180,180)&&!(a===0&&b===0)?[a,b]:null;};
  let n='',m=s.match(/\/place\/([^/@?]+)/)||s.match(/geo:[^(]*\(([^)]{1,50})\)/);if(m&&!/^[-\d.,°'" NSEW]+$/i.test(m[1]))n=m[1].trim().slice(0,50);let p=null;
  for(const r of[`!3d${NUM}!4d${NUM}`,`[?&](?:q|query|ll|destination|daddr|center|mlat)=(?:loc:)?\\s*${NUM}\\s*,\\s*${NUM}`,`geo:${NUM},${NUM}`,`@${NUM},${NUM}`]){m=s.match(new RegExp(r));if(m&&(p=ok(m[1],m[2])))return {p,n};}
  m=s.match(/[?&]mlat=(-?[\d.]+)&mlon=(-?[\d.]+)/);if(m&&(p=ok(m[1],m[2])))return {p,n};
  m=s.match(/(\d{1,2})\s*°\s*(\d{1,2})\s*['′’]\s*([\d.]+)\s*(?:["″”]|'')?\s*([NS])[\s,]+(\d{1,3})\s*°\s*(\d{1,2})\s*['′’]\s*([\d.]+)\s*(?:["″”]|'')?\s*([EW])/i);
  if(m&&(p=ok((+m[1]+m[2]/60+m[3]/3600)*(/s/i.test(m[4])?-1:1),(+m[5]+m[6]/60+m[7]/3600)*(/w/i.test(m[8])?-1:1))))return {p,n};
  m=s.match(new RegExp(`${FL}\\s*[,;\\s]\\s*${FL}`))||s.match(new RegExp(`^\\s*${NUM}\\s*,\\s*${NUM}\\s*$`));if(m&&(p=ok(m[1],m[2])))return {p,n};return null;}
const shortUrl=s=>(s.match(/https:\/\/(?:maps\.app\.goo\.gl|goo\.gl|g\.co|(?:www\.|maps\.)?google\.[a-z.]{2,6})\/\S+/i)||[])[0];
let LINK=null;function gotLink(u){const f=LINK;LINK=null;if(f)f(u);}
/* موقع واصل من واتساب أو الخرائط */
function gotPlace(t){const p=readPlace(t),u=shortUrl(t);if(p){ptEdit(null,{la:p.p[0],lo:p.p[1],n:p.n});return;}if(u){ptEdit();$('#pe_l').value=u;pePaste();return;}toast('ما لقيت موقع بالنص اللي وصلني');}

/* ---------- استيراد وتصدير ---------- */
const nnum=x=>{x=arD(String(x==null?'':x)).trim();if(/^-?\d+,\d+$/.test(x))x=x.replace(',','.');return x===''?NaN:Number(x);};
function readKml(s){const d=new DOMParser().parseFromString(s,'text/xml');if(d.querySelector('parsererror'))throw 'ملف KML مو سليم';const o=[];for(const m of d.getElementsByTagNameNS('*','Placemark')){const P=m.getElementsByTagNameNS('*','Point')[0],c=P&&P.getElementsByTagNameNS('*','coordinates')[0];if(!c)continue;const [lo,la]=c.textContent.trim().split(/[\s,]+/).map(Number),nm=[...m.children].find(x=>x.localName==='name');o.push({n:nm?nm.textContent:'',la,lo});}return o;}
function csvRows(s,sep){const R=[];let r=[],c='',q=false;for(let i=0;i<s.length;i++){const h=s[i];if(q){if(h==='"'){if(s[i+1]==='"'){c+='"';i++;}else q=false;}else c+=h;}else if(h==='"'&&!c)q=true;else if(h===sep){r.push(c);c='';}else if(h==='\n'){r.push(c);R.push(r);r=[];c='';}else if(h!=='\r')c+=h;}if(c||r.length){r.push(c);R.push(r);}return R.filter(x=>x.some(y=>y.trim()));}
function readCsv(s){const l=s.split('\n')[0],sep=[';','\t',','].sort((a,b)=>l.split(b).length-l.split(a).length)[0],R=csvRows(s,sep);if(!R.length)throw 'الملف فاضي';const H=R[0].map(x=>x.trim().toLowerCase()),f=re=>H.findIndex(x=>re.test(x));
  let a=f(/^(lat|latitude|y|خط العرض|العرض|عرض)$/),b=f(/^(lon|lng|long|longitude|x|خط الطول|الطول|طول)$/),n=f(/^(name|title|الاسم|اسم|اسم البرج|البرج)$/),m=f(/^(height|mast|الارتفاع|ارتفاع)$/),k=f(/^(type|النوع)$/),i0=1;
  if(a<0||b<0){if(R[0].length>=3&&!Number.isNaN(nnum(R[0][1]))){n=0;a=1;b=2;m=3;k=-1;i0=0;}else throw 'لازم الملف يكون فيه أعمدة: name, lat, lon';}
  return R.slice(i0).map(r=>({n:(n<0?'':r[n]||'').replace(/^'(?=[=+@-])/,''),la:nnum(r[a]),lo:nnum(r[b]),m:m<0?NaN:nnum(r[m]),k:k>=0&&/^(l|معلم)/i.test(r[k]||'')?'l':'t'}));}
function doImport(){if(off('imp')){toast('🛠 الاستيراد موقف مؤقتاً للصيانة');return;}N.importFile();}
function doExport(){N.exportFile('bosla-backup.json','application/json',JSON.stringify({app:'bosla',ver:INFO.ver,t:Date.now(),...DB}));}
function doCsv(){const q=x=>{x=String(x==null?'':x);if(/^[=+@-]/.test(x)&&Number.isNaN(Number(x)))x="'"+x;return /[",\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x;};N.exportFile('bosla-towers.csv','text/csv','\ufeffname,lat,lon,height,type\n'+DB.pts.map(p=>[p.n,p.la,p.lo,p.m,p.k==='l'?'معلم':'برج'].map(q).join(',')).join('\n'));}
async function fileDone(k,t){if(!k)return;if(k==='saved'){toast('✅ انحفظ الملف');return;}if(k==='err'){toast('❌ '+t);return;}
  try{t=t.replace(/^\ufeff/,'').trim();let d;if(t[0]==='{'){const j=parse(t,null);if(!j||j.app!=='bosla')throw 'هاد مو ملف نسخة من بوصلة الفني';d=cleanDb(j);}
    else d=cleanDb({pts:(t[0]==='<'?readKml(t):readCsv(t)).map(p=>({...p,k:p.k||'t'}))});
    const has=new Set(DB.pts.map(p=>p.id)),near=p=>DB.pts.find(x=>x.n===p.n&&dshDist([x.la,x.lo],[p.la,p.lo])<15),add=d.pts.filter(p=>!has.has(p.id)&&!near(p)),nj=d.jobs.filter(j=>!DB.jobs.some(x=>x.id===j.id)),no=d.obs.filter(o=>!DB.obs.some(x=>x.id===o.id));
    if(!d.pts.length&&!d.jobs.length)throw 'ما لقيت أبراج بالملف';if(DB.pts.length+add.length>3000)throw 'العدد كبير كتير (الحد 3000 برج)';if(!add.length&&!nj.length&&!no.length){toast('كل اللي بالملف موجود عندك');return;}
    if(!await ask(`لقيت ${add.length} برج جديد${nj.length?` و${nj.length} تركيب`:''}${d.pts.length-add.length?`، و${d.pts.length-add.length} موجودين من قبل`:''}.\nبضيفهم على اللي عندك؟`,'📥 ضيفهم'))return;
    // تركيب بيشير لبرج موجود عندنا باسم ومكان نفسه
    const mp={};d.pts.forEach(p=>{const x=!has.has(p.id)&&near(p);if(x)mp[p.id]=x.id;});nj.forEach(j=>{if(mp[j.tid])j.tid=mp[j.tid];});
    DB.pts.push(...add);DB.jobs=DB.jobs.concat(nj).sort((a,b)=>b.t-a.t);DB.obs.push(...no);if(save())toast(`✅ انضاف ${add.length} برج`);if(add.length&&!off('map')&&(DSH.tab==='best'||DSH.tab==='map'||DSH.tab==='aim')){mpFit=true;dshTab('map');}else draw();
  }catch(e){toast('❌ '+(typeof e==='string'?e:'ما قدرت أقرأ الملف'));}}

/* ---------- ☰ المزيد ---------- */
function moreH(){const t=DB.pts.filter(p=>p.k==='t').length,u=upd();return `<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>👋 أهلاً يا فني</b><span class="tag">${DEV?'🛠 مطوّر':'🧰 فني'}</span></div><div class="muted" style="font-size:13px">🗼 ${t} برج • 📒 ${DB.jobs.length} تركيب</div></div>
  <div class="card"><h2>⬆️ التحديث <span class="m">نسختك ${esc(INFO.ver)}</span></h2><div id="mr_u">${u?`متوفر <b>${esc(u.ver)}</b>`:HUB.t?'عندك آخر نسخة':'لسا ما فحصت'}</div><button class="btn ${u?'':'ghost'} w mt" onclick="${u?'updGo()':'hub(1)'}">${u?'⬇️ حدّث الآن':'🔄 افحص التحديث'}</button><button class="btn ghost w mt" onclick="showNews()">✨ ما الجديد</button></div>
  <div class="card"><h2>⚙️ الإعدادات</h2><div class="muted" style="font-size:13px;margin-bottom:4px">المظهر</div><div class="seg">${[['auto','تلقائي'],['light','فاتح'],['dark','داكن']].map(([k,l])=>`<button class="${PR.theme===k?'on':''}" onclick="PR.theme='${k}';savePr();theme();draw()">${l}</button>`).join('')}</div>
    <label class="sw"><span>🔊 صوت كل ما قرّبت من البرج</span><input type="checkbox" ${DSH.snd?'checked':''} onchange="DSH.snd=this.checked;dshSave();dshAudio()"></label>
    <label class="sw"><span>🧪 الوضع المتقدم<br><span class="muted" style="font-size:12px">خانات إضافية: التردد، الطاقة، اتجاه البث، المعايرة اليدوية</span></span><input type="checkbox" ${PR.adv?'checked':''} onchange="PR.adv=this.checked;savePr()"></label></div>
  <div class="card"><h2>💾 أبراجك وسجلك</h2><div class="muted" style="font-size:12.5px">محفوظين بموبايلك بس. إذا مسحت التطبيق بيروحوا، فاعمل نسخة كل فترة.</div><div class="g2 mt"><button class="btn" onclick="doExport()">💾 نسخة احتياطية</button><button class="btn ghost" onclick="doImport()">📥 استرجاع أو استيراد</button></div><button class="btn ghost w mt" onclick="doCsv()">📤 صدّر الأبراج CSV (لإكسل)</button><button class="btn ghost w mt" onclick="resetSh()">🔄 ابدأ من جديد (تصفير)</button></div>
  <div class="card"><h2>🗺 الخرائط المحفوظة</h2><div class="muted" style="font-size:13px" id="mr_m">${(N.used()/1048576).toFixed(1)} ميغا</div><button class="btn ghost w mt" onclick="wipeM()">🧹 امسحها</button></div>
  <div class="card"><h2>❓ كيف بستعملها؟</h2><button class="btn ghost w" onclick="guide()">📖 الشرح خطوة خطوة</button></div>
  <div class="card"><h2>📝 بلّغ عن مشكلة أو اقتراح</h2><textarea class="ipt" id="fb_t" rows="3" maxlength="600" placeholder="اكتب شو صار معك"></textarea><button class="btn ghost w mt" onclick="fbSend()">📨 ابعت</button></div>
  <div class="card"><h2>🔒 الخصوصية</h2><div style="font-size:13.5px"><b>بيضل بموبايلك:</b> أبراجك، ومواقعك، وسجل التركيب.<br><b>بينبعت للمطوّر:</b> رقم عشوائي للتنصيب، ونوع الموبايل، ونسخة أندرويد والتطبيق، وتفاصيل العطل إذا صار. بلا أي موقع.<br><b>كلمة سر الصحن</b> (وضع البرج) ما بتنحفظ وما بتطلع من موبايلك إلا للصحن نفسه.<br><b>الخرائط:</b> بتنجلب من OpenStreetMap وEsri وAmazon، فبيوصلهم طلب قطع المنطقة اللي عم تشوفها.</div></div>
  ${DEV?`<div class="card"><h2>🛠 المطوّر</h2><button class="btn w" onclick="N.open(API+'/admin')">📊 لوحة الإدارة</button><button class="btn ghost w mt" onclick="DEV='';N.save('dev','');hub(1);draw()">خروج من وضع المطوّر</button></div>`:''}
  <div class="muted" style="text-align:center;font-size:12px;padding:6px" onclick="devTap()">بوصلة الفني ${esc(INFO.ver)}<br>الخرائط © OpenStreetMap • الارتفاعات Terrain Tiles (Mapzen/AWS) • Leaflet</div>`;}
async function wipeM(){if(!await ask('مسح الخرائط والارتفاعات المحفوظة؟ بترجع تنزل لحالها وقت يكون في نت.','🧹 امسح'))return;N.wipeMaps();DSH.dem={};draw();}
function guide(){sheet('📖 كيف بستعملها؟','<div style="font-size:14.5px;line-height:1.9"><b>🏠 قبل ما تطلع</b><br>1. من 🗺 الخريطة المس مكان البرج واختار «🗼 برج رئيسي»، أو جيب أبراجك من ملف. وبعدها «🔗 اربط عليه».<br>2. من ⛰ الطريق اكتب ارتفاع الصحنين، وشوف إذا مكشوف.<br>3. اضغط «⬇️ حضّر الموقع» ليشتغل بلا نت.<br><br><b>🪜 عالسطح</b><br>4. إذا كنت حاطط موقعك من الخريطة، اضغط «📍 ارجع للـ GPS». وبعدها «▶️ شغّل».<br>5. اضغط <b>«🗺 طابق الخريطة»</b>: الموبايل مسطّح على كفك، ولف لحتى تصير الشوارع والبيوت بالشاشة متل اللي قدامك. هيك رأس الموبايل على البرج، والحديد ما بيأثر.<br>6. اضغط «✅ طابقت» وكمّل مع السهم الأخضر وإنت عم تلف الصحن.<br>أو بلا مطابقة: شغّل وإنت بعيد 3 أمتار عن الصحن، وبعدها قرّب، والسهم بيضل ماسك الاتجاه.<br>7. اضبط الميلان من «📱 الميزان».<br><br><b>🎧 معلّق عالبرج أو بالليل؟</b><br>«🎧 وضع البرج»: الموبايل على ضهر الصحن، وبيحكيلك يمين ويسار وارفع ونزّل. وفيه ياخد الاتجاه من صحن شغّال على نفس البرج. كلو بلا نت.<br><br><b>📶 الآخر</b><br>8. حرّك الصحن شوي شوي على أقوى إشارة، واكتبها بـ 📒 التركيب لتعرف إذا التوجيه صح.<br><br><span class="muted">السهم بيقرّبك، والضبط الأخير دايماً عالإشارة.</span></div>');}
function showNews(){sheet('✨ ما الجديد',NEWS.map(n=>`<div style="margin-bottom:12px"><b>📌 ${esc(n.v)}</b> <span class="muted" style="font-size:12px">${esc(n.t)}</span>${(n.u.length?n.u:['تحسينات في الأداء والاستقرار']).map(x=>`<div>${esc(x)}</div>`).join('')}${DEV&&n.d.length?`<div class="rec mt"><b>🔧 للمطوّر</b>${n.d.map(x=>`<div style="font-size:13px">• ${esc(x)}</div>`).join('')}</div>`:''}</div>`).join(''));}
let taps=0,tapT=0;function devTap(){clearTimeout(tapT);tapT=setTimeout(()=>{taps=0;},1500);if(++taps<7||DEV)return;taps=0;sheet('🛠 وضع المطوّر','<input class="ipt" id="dv_k" type="password" placeholder="كلمة سر الإدارة"><button class="btn w mt" onclick="devIn()">دخول</button><div id="dv_e" class="mt" style="color:var(--bad)"></div>');}
async function devIn(){const e=$('#dv_e'),k=$('#dv_k').value;e.textContent='⏳ …';try{const r=await req('/a/login',{key:k});if(!r.tok)throw r.err||'كلمة السر غلط';DEV=r.tok;N.save('dev',DEV);closeSheet();hub(1);draw();toast('✅ أهلاً مطوّر');}catch(x){e.textContent=typeof x==='string'?x:'ما قدرت أوصل للسيرفر';}}
async function fbSend(){const t=$('#fb_t').value.trim();if(t.length<4){toast('اكتب شو المشكلة');return;}try{const r=await req('/fb',{id:INFO.id,ver:INFO.ver,model:dev1(),t});if(!r.ok)throw r.err||0;$('#fb_t').value='';toast('✅ وصلت، شكراً إلك');}catch(e){toast(typeof e==='string'&&e?e:'ما وصلت، تأكد من النت');}}

/* ---------- طبقة التحكم ---------- */
let HUB=parse(N.load('hub'),{}),DEV=N.load('dev')||'',hubAt=0,hubBusy=false,LIVE=false,updFail=0;
const dev1=()=>((INFO.brand||'')+' '+(INFO.model||'')).trim().slice(0,50);
async function req(p,b){if(!API)throw 'النسخة التجريبية بلا سيرفر';const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);try{const r=await fetch(API+p,{method:b?'POST':'GET',headers:Object.assign({},b?{'content-type':'application/json'}:{},DEV?{'x-tok':DEV}:{}),body:b?JSON.stringify(b):undefined,signal:c.signal,cache:'no-store'});const j=await r.json();if(r.status>=500)throw 'السيرفر مشغول';return j;}finally{clearTimeout(t);}}
async function hub(man){if(!API){if(man)toast('النسخة التجريبية بلا سيرفر');return;}if(hubBusy||(!man&&Date.now()-hubAt<3600e3))return;hubBusy=true;if(man)toast('⏳ عم أفحص…');
  try{const j=await req('/c?code='+INFO.code);if(!j||!j.ok)throw 0;hubAt=Date.now();LIVE=true;if(DEV&&j.dev===false){DEV='';N.save('dev','');}const o=JSON.stringify([HUB.off,HUB.pub,HUB.test,HUB.ann,HUB.min]);HUB=Object.assign(j,{t:Date.now(),ping:HUB.ping,map0:HUB.map0,sat0:HUB.sat0});
    if((HUB.map||'')!==(HUB.map0||'')){N.map(HUB.map||'');HUB.map0=HUB.map||'';}const su=HUB.sat&&HUB.sat.u||'';if(su!==(HUB.sat0||'')){N.sat(su);HUB.sat0=su;}N.save('hub',JSON.stringify(HUB));bars();force();if(man||(o!==JSON.stringify([HUB.off,HUB.pub,HUB.test,HUB.ann,HUB.min])&&!busy()))draw();if(man)toast(upd()?'⬆️ في نسخة جديدة':'✅ عندك آخر نسخة');
    const day=new Date().toISOString().slice(0,10);if(HUB.ping!==day){const r=await req('/ping',{id:INFO.id,code:INFO.code,ver:INFO.ver,brand:INFO.brand,model:INFO.model,sdk:INFO.sdk});if(r.ok){HUB.ping=day;N.save('hub',JSON.stringify(HUB));}}
    flush();
  }catch(e){if(man)toast('ما قدرت أوصل للسيرفر، تأكد من النت');}finally{hubBusy=false;}}
/* النسخة المتاحة: المطوّر بيشوف التجريبية، والفني المنشورة بس */
function upd(){const u=DEV&&HUB.test&&(!HUB.pub||HUB.test.code>HUB.pub.code)?HUB.test:HUB.pub;return u&&u.code>INFO.code?u:null;}
function bars(){const u=upd(),B=$('#bars');let h='';if(u&&!(HUB.min>INFO.code)&&Date.now()-(PR.later||0)>864e5)h+=`<div class="rec"><b>⬆️ نسختك ${esc(INFO.ver)} • متوفر ${esc(u.ver)}</b>${u===HUB.test?' (تجريبية)':''}<div class="g2 mt"><button class="btn sm" onclick="updGo()">حدّث الآن</button><button class="btn ghost sm" onclick="PR.later=Date.now();savePr();bars()">لاحقاً</button></div></div>`;
  if(HUB.min>INFO.code&&$('#block').hidden)h+=`<div class="rec bad"><b>⚠️ نسختك قديمة ولازم تتحدّث</b> أول ما يصير عندك نت.${u?'<button class="btn sm w mt" onclick="updGo()">⬇️ حدّث الآن</button>':''}</div>`;
  if(HUB.msg)h+=`<div class="rec">${esc(HUB.msg)}</div>`;B.innerHTML=h;const n=(HUB.ann||[]).filter(a=>a.id>(PR.seen||0)).length,e=$('#h_n');e.hidden=!n;e.textContent=n;mpTop();}
/* تحديث إجباري: بيوقف التطبيق بس إذا السيرفر جاوب هلق والتحديث موجود، حتى ما ينقطع فني عالسطح بلا نت */
function force(){const u=upd(),B=$('#block');if(!(HUB.min>INFO.code)||!LIVE||!u||!N.online()){B.hidden=true;return;}
  B.innerHTML=`<div><div style="font-size:52px">⬆️</div><h2>لازم تحدّث التطبيق</h2><div class="muted">نسختك ${esc(INFO.ver)} وقفت، والجديدة ${esc(u.ver)}. أبراجك وسجلك بيضلوا متل ما هن.</div><button class="btn w mt" id="bl_b" onclick="updGo()">⬇️ حدّث الآن</button><div class="pbar" id="bl_p" hidden><i></i></div><div id="bl_e" class="mt" style="color:var(--bad)"></div></div>`;B.hidden=false;}
function skipForce(){LIVE=false;$('#block').hidden=true;bars();}
async function updGo(){const u=upd();if(!u)return;if($("#block").hidden){sheet('⬆️ تحديث '+u.ver,`<div style="white-space:pre-line">${esc(u.notes||'تحسينات في الأداء والاستقرار')}</div>${DEV&&u.dev?`<div class="rec mt" style="white-space:pre-line;font-size:13px"><b>🔧 للمطوّر</b>\n${esc(u.dev)}</div>`:''}<div class="muted mt" style="font-size:12.5px">الحجم ${(u.size/1048576).toFixed(1)} ميغا</div><button class="btn w mt" id="bl_b">⬇️ نزّل وثبّت</button><div class="pbar" id="bl_p" hidden><i></i></div><div id="bl_e" class="mt" style="color:var(--bad)"></div>`);$('#bl_b').onclick=()=>updDl(u);return;}updDl(u);}
function updDl(u){const b=$('#bl_b');if(b){b.disabled=true;b.textContent='⏳ 0%';}const p=$('#bl_p');if(p)p.hidden=false;$('#bl_e').textContent='';N.update(u.url,u.sha);}
function updPct(p){const b=$('#bl_b'),i=$('#bl_p i');if(b)b.textContent='⏳ '+p+'%';if(i)i.style.width=p+'%';}
function updDone(k,m){const b=$('#bl_b'),e=$('#bl_e');if(b){b.disabled=false;b.textContent='⬇️ حدّث الآن';}if(!e)return;if(k==='install'){e.innerHTML='<span style="color:var(--ok)">✅ نزل. وافق على التثبيت من شاشة أندرويد.</span>';return;}
  if(k==='perm'){e.innerHTML='أندرويد بدو إذن مرة وحدة: فعّل «السماح من هذا المصدر» وارجع اضغط حدّث.<button class="btn sm w mt" onclick="N.settings(\'install\')">افتح الإذن</button>';}
  else{e.textContent='❌ '+m;updFail++;}
  if(!$('#block').hidden&&(updFail>=2||k==='perm'))e.innerHTML+='<button class="btn ghost sm w mt" onclick="skipForce()">كمّل شغلك هلق وحدّث بعدين</button>';}
function openAnn(){const A=HUB.ann||[];sheet('🔔 الإعلانات',A.length?A.map(a=>`<div class="row"><div class="nm"><b style="white-space:normal">${esc(a.title)}</b><div style="white-space:pre-line">${esc(a.body)}</div><span>${new Date(a.t).toLocaleDateString('en-GB')}</span></div></div>`).join(''):'<div class="muted">ما في إعلانات.</div>');PR.seen=Math.max(PR.seen||0,...A.map(a=>a.id));savePr();bars();}

/* ---------- تسجيل الأعطال (بلا أي إحداثيات) ---------- */
const scrub=s=>String(s).replace(/-?\d+\.\d{3,}/g,'#').slice(0,4000);
let ERR=parse(N.load('err'),[]),errN=0;
function logErr(m,st){m=scrub(m);if(++errN>10||ERR.some(e=>e.m===m))return;ERR.push({m:m.slice(0,300),s:scrub(st||''),v:INFO.ver,t:Date.now()});ERR=ERR.slice(-10);N.save('err',JSON.stringify(ERR));}
addEventListener('error',e=>logErr(e.message||'error',(e.filename||'')+':'+e.lineno+'\n'+(e.error&&e.error.stack||'')));
addEventListener('unhandledrejection',e=>{const r=e.reason;logErr(r&&r.message||String(r),r&&r.stack||'');});
async function flush(){while(ERR.length){const e=ERR[0];const r=await req('/crash',{id:INFO.id,ver:e.v,model:dev1(),sdk:INFO.sdk,m:e.m,s:e.s});if(!r.ok)return;ERR.shift();N.save('err',JSON.stringify(ERR));}}

/* ---------- تشغيل ---------- */
function theme(){const d=PR.theme==='auto'?N.dark():PR.theme==='dark';document.documentElement.dataset.t=d?'dark':'light';N.bars(d?'#0f172a':'#f1f5f9',!d);}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
function dateH(){const d=new Date();$('#h_d').textContent=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][d.getDay()]+' '+d.getDate()+' '+['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'][d.getMonth()];}
(()=>{const c=N.crash();if(c)logErr('JAVA '+c.split('\n').slice(0,2).join(' '),c);theme();dateH();bars();draw();
  setInterval(()=>{dshDraw();mpTick();twTick();if(DSH.lv)dshLevel();},100);setInterval(dateH,60000);
  if(PR.ver&&PR.ver!==INFO.ver)setTimeout(()=>{if(!busy())showNews();},600);if(PR.ver!==INFO.ver){PR.ver=INFO.ver;savePr();}
  N.ready();hub();setInterval(()=>hub(),1800e3);})();
