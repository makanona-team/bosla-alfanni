/* 🗺 صفحة الخريطة: موقعك الحي، الأبراج، والربط عليها */
let MP=null,mpFit=false;
const SATAT='Powered by <a href="https://www.esri.com">Esri</a> | Esri, Maxar, Earthstar Geographics, and the GIS User Community';
let satBad=false;const satOn=()=>!!(PR.sat&&!off('sat')&&!satBad);
/* خرائط «مكاننا» المجانية: شوارع OpenStreetMap (بتنحفظ)، أو قمر صناعي Esri مع الأسماء (بدها نت) */
function baseMap(m){(m._base||[]).forEach(l=>m.removeLayer(l));const s=satOn();let bad=0;const y=s?L.tileLayer('/sat/{z}/{x}/{y}.jpg',{maxZoom:21,maxNativeZoom:19,attribution:SATAT}):L.tileLayer('/map/{z}/{x}/{y}.png',{maxZoom:21,maxNativeZoom:19,attribution:esc(HUB.mapAt||'© OpenStreetMap')});
  y.on('tileerror',e=>{if(s&&e.coords&&e.coords.z>17){if(y.options.maxNativeZoom>17){y.options.maxNativeZoom=17;setTimeout(()=>{try{y.redraw();}catch(x){}},0);}return;}   // منطقة بلا صور مكبّرة: منكبّر الموجود
    if(++bad!==3)return;if(!s){toast('الخريطة بدها نت بأول مرة');return;}toast('🛰 صور القمر بدها نت، رجعت للشوارع');satBad=true;setTimeout(()=>{satBad=false;},60000);if(m._base&&m._base[0]===y){baseMap(m);if(MP&&MP.m===m)mpBtn();}});
  m._base=s?[y,L.tileLayer('/lab/{z}/{x}/{y}.png',{maxZoom:21,maxNativeZoom:19})]:[y];m._base.forEach(l=>l.addTo(m).bringToBack());m._base[0].bringToBack();if(m.attributionControl)m.attributionControl.setPrefix('Leaflet');}

/* ---------- 🕌 أسماء المعالم (OpenStreetMap، بتنحفظ بالموبايل) ---------- */
const POIS={};let poiQ=Promise.resolve();
const poiT=(la,lo)=>{const s=Math.sin(la*D2R);return [Math.floor((lo+180)/360*16384),Math.floor((.5-Math.log((1+s)/(1-s))/(4*Math.PI))*16384)];};
const poiIc=k=>({place_of_worship:'🕌',mosque:'🕌',school:'🏫',university:'🎓',college:'🎓',kindergarten:'🏫',hospital:'🏥',clinic:'🏥',doctors:'🏥',pharmacy:'💊',fuel:'⛽',restaurant:'🍽',cafe:'☕',fast_food:'🍽',bank:'🏦',shop:'🛒',marketplace:'🛒',office:'🏢',townhall:'🏛',police:'🏛',courthouse:'🏛',stadium:'🏟',park:'🌳',water_tower:'💧',tower:'🗼',hotel:'🏨',museum:'🏛'})[k]||'📍';
/* بتجيب مربعات بالدور؛ الفاشل بيرجع يتجرّب بعد دقيقة */
function poiGet(x,y){const k=x+'_'+y,o=POIS[k];if(o&&(o.d||Date.now()-o.t<60000))return o.p;const e={t:Date.now(),d:null};POIS[k]=e;e.p=poiQ=poiQ.then(async()=>{try{const r=await fetch(`/poi/${x}/${y}.json`);if(!r.ok)throw 0;e.d=(await r.json()).filter(a=>Array.isArray(a)&&fin(a[1],-85,85)&&fin(a[2],-180,180)).map(a=>({n:str(a[0],40),la:a[1],lo:a[2],k:str(a[3],30)}));e.on=true;}catch(q){e.t=Date.now();}});return e.p;}
async function poiAround(p){if(off('poi')||!p)return;const [x,y]=poiT(p[0],p[1]);for(const a of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])await poiGet(x+a[0],y+a[1]);}
const poiAll=()=>Object.values(POIS).filter(e=>e.d).reduce((a,e)=>a.concat(e.d),[]);
/* شو بيمر عليه خط البرج قريب منك */
function mpAlong(T){const me=dshMe();if(!T||!me)return [];const br=dshBear(me,[T.la,T.lo]);return poiAll().map(p=>{const d=dshDist(me,[p.la,p.lo]),a=n180(dshBear(me,[p.la,p.lo])-br);return {p,d,a};}).filter(x=>x.d>25&&x.d<2000&&x.d<T.dm&&Math.abs(x.a)<4&&Math.abs(Math.sin(x.a*D2R)*x.d)<Math.max(15,x.d*.04)).sort((a,b)=>a.d-b.d).filter((x,i,A)=>!A.slice(0,i).some(y=>y.p.n===x.p.n)).slice(0,2);}
let alK='',alT='';function mpAlongTx(T){const me=dshMe();if(!T||!me)return '';if(!off('poi')){const [x,y]=poiT(me[0],me[1]);poiGet(x,y);}const k=T.id+me[0].toFixed(4)+me[1].toFixed(4)+Object.values(POIS).filter(e=>e.d).length;if(k!==alK){alK=k;const A=mpAlong(T);alT=A.length?'👀 على الخط: '+A.map(x=>`${poiIc(x.p.k)} ${x.p.n} (${dshKm(x.d)})`).join('، '):'';}return alT;}

function mapH(){const n=DB.pts.length;return `<div id="mp"><div id="mp_z"><div id="mp_m"></div></div><div id="mp_g" hidden></div>
  <div id="mp_t"><button onclick="dshTab('best')">📋 القائمة <span class="muted">${n}</span></button><button onclick="doImport()">📥 من ملف</button>${off('sat')?'':'<button onclick="mpSat()" id="mp_s"></button>'}</div>
  <div id="mp_w"><div id="cmp_warn"></div></div><div id="mp_h" hidden></div>
  <div id="mp_l"><button onclick="mpZoom(1)" aria-label="قرّب">＋</button><button onclick="mpZoom(-1)" aria-label="بعّد">－</button><button id="mp_n" onclick="mpNorth()" aria-label="اتجاه الخريطة"></button></div>
  <button id="mp_me" onclick="mpLocate()">📍 موقعي</button><div id="mp_at"></div><div id="mp_b"></div></div>`;}
function mpTop(){const e=$('#mp');if(e)e.style.top=Math.max($('header').getBoundingClientRect().bottom,$('#bars').children.length?$('#bars').getBoundingClientRect().bottom+8:0)+'px';}
function mpOpen(){scrollTo(0,0);mpTop();if(!window.L)return;const v=PR.mv,T=DB.pts,m=L.map('mp_m',{zoomControl:false,attributionControl:false});
  MP={m,mk:L.layerGroup().addTo(m),ln:L.layerGroup().addTo(m),poi:L.layerGroup().addTo(m),rot:'n',a:0,me:null,ci:null,sel:null,tap:null,mv:null,follow:false,cone:null};
  if(v&&fin(v[0],-85,85)&&fin(v[1],-180,180)&&fin(v[2],1,20))m.setView([v[0],v[1]],v[2]);else if(dshMe())m.setView(dshMe(),15);else if(T.length)m.fitBounds(L.latLngBounds(T.map(p=>[p.la,p.lo])).pad(.2),{maxZoom:15});else m.setView([34.9,38.8],6);
  baseMap(m);mpGest($('#mp_g'));m.on('click',e=>mpTap([e.latlng.lat,e.latlng.lng]));m.on('dragstart',()=>{MP.follow=false;mpBtn();});
  m.on('moveend',()=>{const c=m.getCenter();PR.mv=[+c.lat.toFixed(5),+c.lng.toFixed(5),m.getZoom()];clearTimeout(MP.sv);MP.sv=setTimeout(savePr,800);mpMk();mpPoi();});
  setTimeout(()=>{try{m.invalidateSize();}catch(e){}},80);}
function mpShut(){if(!MP)return;clearTimeout(MP.sv);savePr();try{MP.m.remove();}catch(e){}MP=null;}
/* تحديث بلا إعادة رسم الخريطة */
function mpRef(){if(!MP)return;mpTop();mpBtn();mpMk();mpLine();mpLive();mpPanel();dshWarn();const n=$('#mp_t .muted');if(n)n.textContent=DB.pts.length;if(PR.north==='h'&&MP.rot==='n')mpRot('h');mpPoi();if(mpFit){mpFit=false;if(DB.pts.length)MP.m.fitBounds(L.latLngBounds(DB.pts.map(p=>[p.la,p.lo])).pad(.2),{maxZoom:16});}}
function mpBtn(){if(!MP)return;const s=$('#mp_s'),b=$('#mp_me'),n=$('#mp_n');if(s)s.textContent=satOn()?'🛣 شوارع':'🛰 قمر صناعي';if(b)b.className=MP.follow?'on':'';if(n){n.innerHTML=`<svg viewBox="0 0 40 40" width="34" height="34" style="transform:rotate(${MP.a}deg)"><path d="M20 4L27 20H13Z" fill="#ef4444"/><path d="M20 36L13 20H27Z" fill="#94a3b8"/></svg>`;n.className=MP.rot==='h'?'on':'';}
  $('#mp_at').innerHTML=satOn()?SATAT+' • © OpenStreetMap':'Leaflet • '+esc(HUB.mapAt||'© OpenStreetMap');}
function mpSat(){PR.sat=!satOn();satBad=false;savePr();baseMap(MP.m);mpBtn();mpPoi();}
function mpZoom(d){const m=MP.m;m.setZoom(Math.max(3,Math.min(21,Math.round(m.getZoom()+d))));}

/* ---------- 🧭 تدوير الخريطة ----------
   n = الشمال فوق. h = بتدور مع الموبايل وشمالها على الشمال الحقيقي. m = مطابقة: خط البرج دايماً لفوق. */
function mpSize(){const p=$('#mp'),z=$('#mp_z');if(!p||!z)return;const w=p.clientWidth,h=p.clientHeight;if(MP.rot==='n'){z.style.cssText='left:0;top:0;width:100%;height:100%';}else{const d=Math.ceil(Math.hypot(w,h));z.style.width=z.style.height=d+'px';z.style.left=(w-d)/2+'px';z.style.top=(h-d)/2+'px';}}
function mpRot(k){if(!MP)return;const m=MP.m,c=m.getCenter(),z=m.getZoom();MP.rot=k;MP.a=0;mpSize();$('#mp_g').hidden=k==='n';m.options.zoomSnap=k==='n'?1:0;['dragging','touchZoom','doubleClickZoom','scrollWheelZoom'].forEach(x=>{if(m[x])k==='n'?m[x].enable():m[x].disable();});
  m.invalidateSize({pan:false,animate:false});m.setView(c,k==='n'?Math.round(z):z,{animate:false});mpTurn(1);mpBtn();mpPoi();}
function mpTurn(f){if(!MP)return;let a=MP.a;if(MP.rot==='h'){if(DSH.hd==null)return;a=MP.a+n180(-DSH.hd-MP.a);}else if(MP.rot==='m'){const T=dshT();if(T&&T.br!=null)a=-T.br;}else a=0;if(!f&&Math.abs(a-MP.a)<.25)return;MP.a=a;const z=$('#mp_z'),s=z.style;s.transform=MP.rot==='n'?'':`rotate(${a.toFixed(2)}deg)`;s.setProperty('--r',(-a).toFixed(2)+'deg');const n=$('#mp_n svg');if(n)n.style.transform=`rotate(${a.toFixed(1)}deg)`;}
function mpNorth(){if(MP.rot==='m')return;const on=MP.rot!=='h';PR.north=on?'h':'n';savePr();if(on&&!DSH.on)mpLocate();mpRot(PR.north);toast(on?'🧭 الخريطة بتدور معك، وشمالها على الشمال الحقيقي':'⬆️ الشمال ثابت فوق');}
/* لمس الخريطة وهي مدوّرة */
function mpGest(g){const P=new Map();let mv=0,t0=0,z0=0,d0=0,last=0,multi=false;const ctr=()=>{const r=g.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];},un=(x,y)=>{const t=-MP.a*D2R;return [x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)];},dist=()=>{const [a,b]=[...P.values()];return Math.hypot(a[0]-b[0],a[1]-b[1]);};
  g.onpointerdown=e=>{try{g.setPointerCapture(e.pointerId);}catch(x){}P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===1){mv=0;t0=Date.now();multi=false;}if(P.size===2){multi=true;d0=dist();z0=MP.m.getZoom();}};
  g.onpointermove=e=>{const o=P.get(e.pointerId);if(!o||!MP)return;const n=[e.clientX,e.clientY],dx=n[0]-o[0],dy=n[1]-o[1];P.set(e.pointerId,n);mv+=Math.hypot(dx,dy);if(P.size===1&&!multi&&mv>8){const v=un(dx,dy);if(MP.follow&&MP.rot!=='m'){MP.follow=false;mpBtn();}MP.m.panBy([-v[0],-v[1]],{animate:false});}else if(P.size===2&&d0>10&&Date.now()-last>50){last=Date.now();MP.m.setZoom(Math.max(3,Math.min(21,z0+Math.log2(dist()/d0))),{animate:false});}};
  g.onpointerup=g.onpointercancel=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(e.type==='pointerup'&&!multi&&mv<=8&&Date.now()-t0<700&&MP&&MP.rot!=='m'){const c=ctr(),v=un(e.clientX-c[0],e.clientY-c[1]),s=MP.m.getSize(),pt=L.point(s.x/2+v[0],s.y/2+v[1]);mpHit(pt);}};}
function mpHit(pt){const m=MP.m;let b=null,bd=30;DB.pts.forEach(p=>{const q=m.latLngToContainerPoint([p.la,p.lo]),d=Math.hypot(q.x-pt.x,q.y-pt.y);if(d<bd){bd=d;b=p;}});if(b&&!MP.mv)return mpSel(b.id);const l=m.containerPointToLatLng(pt);mpTap([l.lat,l.lng]);}

/* ---------- 🗺 مطابقة الخريطة ---------- */
let mpWant=false;
function mpMatch(){if(!dshT()){toast('اختار برج أول');return;}if(!DSH.on){DSH.on=true;DSH.ge='';dshAudio();N.start();}mpWant=true;if(PR.sat==null){PR.sat=true;savePr();}dshTab('map');if(!dshMe())toast('⏳ عم يلقط الـ GPS… أو المس مكان صحنك');}
function mpMatchGo(){const T=dshT(),me=dshMe();if(!MP||!T||!me)return false;mpWant=false;MP.sel=MP.tap=MP.mv=null;MP.follow=!DSH.man;MP.m.setView(me,18,{animate:false});mpRot('m');mpMk();mpLine();mpPanel();mpHint();poiAround(me).then(()=>{if(MP){mpPoi();mpPanel();}});return true;}
function mpMatchEnd(){if(!MP)return;MP.follow=false;mpRot(PR.north==='h'?'h':'n');mpHint();mpMk();mpPanel();}
function mpHint(){const h=$('#mp_h'),m=MP&&MP.rot==='m';if(!h)return;h.hidden=!m;$('#mp_t').hidden=!!m;$('#mp_n').hidden=!!m;$('#mp_me').hidden=!!m;if(m)h.innerHTML='<b>▲ الهدف لهون</b>';}
/* رأس الموبايل صار على البرج: منثبّت الاتجاه عليه */
function mpMatchOk(){const T=dshT();if(!T||T.br==null)return;if(dshFar()){toast('صحّح موقعك أول');return;}if(!DSH.hdAt||Date.now()-DSH.hdAt>2000){toast('الحساس ما عم يعطي قراءة');return;}if(DSH.mode!=='top'){toast('خلّي الموبايل مسطّح على كفك واضغط مرة تانية');return;}
  if(GY.on&&GY.az!=null)gyRef(T.br,'مطابقة الخريطة');else{DSH.cal={o:n180(T.br-DSH.mag-dshDecNow()),f:DSH.mg,t:Date.now(),pos:DSH.pos?DSH.pos.slice():null,n:'مطابقة الخريطة',mode:'top'};DSH.lock=null;DSH.raw=[];buzz(120);}
  dshTab('aim');toast('✅ انحفظ الاتجاه. وجّه الصحن مع السهم الأخضر');}

/* أسماء المعالم فوق القمر الصناعي أو الخريطة المدوّرة (الشوارع الثابتة أسماؤها مرسومة عليها) */
function mpPoi(){if(!MP)return;MP.poi.clearLayers();const m=MP.m,z=m.getZoom();if(off('poi')||z<15||(!satOn()&&MP.rot==='n'))return;const b=m.getBounds(),c=m.getCenter(),[x0,y0]=poiT(b.getNorth(),b.getWest()),[x1,y1]=poiT(b.getSouth(),b.getEast()),W=[];for(let x=x0;x<=x1&&W.length<6;x++)for(let y=y0;y<=y1&&W.length<6;y++)W.push([x,y]);
  W.forEach(([x,y])=>{const o=POIS[x+'_'+y];if(!o||!o.d&&Date.now()-o.t>=60000){const M=MP;poiGet(x,y).then(()=>{if(MP===M&&POIS[x+'_'+y].d)mpPoi();});}});
  const A=poiAll().filter(p=>b.contains([p.la,p.lo])).map(p=>({p,d:c.distanceTo([p.la,p.lo])})).sort((a,q)=>a.d-q.d),U=[];
  for(const {p} of A){if(U.length>=45)break;const q=m.latLngToContainerPoint([p.la,p.lo]);if(U.some(u=>Math.abs(u.x-q.x)<70&&Math.abs(u.y-q.y)<24))continue;U.push(q);L.marker([p.la,p.lo],{icon:L.divIcon({className:'mkw',iconSize:[0,0],html:`<div class="up pz"><span>${poiIc(p.k)} ${esc(p.n)}</span></div>`}),interactive:false,keyboard:false,zIndexOffset:-500}).addTo(MP.poi);}}
function mpMk(){if(!MP)return;const m=MP.m,b=m.getBounds().pad(.15),z=m.getZoom();MP.mk.clearLayers();const A=DB.pts.filter(p=>b.contains([p.la,p.lo])),K=A.slice(0,300),lb=z>=13||A.length<=15;
  if(DSH.sel&&!K.some(p=>p.id===DSH.sel)){const t=A.find(p=>p.id===DSH.sel);if(t)K.push(t);}
  K.forEach(p=>{const on=p.id===MP.sel||p.id===DSH.sel;L.marker([p.la,p.lo],{icon:L.divIcon({className:'mkw',iconSize:[44,44],iconAnchor:[22,34],html:`<div class="up"><div class="mk${on?' on':''}${p.k==='l'?' l':''}">${p.k==='l'?'📍':'🗼'}</div>${lb||on?`<span class="ml">${esc(p.n)}</span>`:''}</div>`}),keyboard:false,zIndexOffset:on?500:0}).on('click',()=>mpSel(p.id)).addTo(MP.mk);});
  DB.obs.filter(o=>b.contains([o.la,o.lo])).slice(0,100).forEach(o=>L.marker([o.la,o.lo],{icon:L.divIcon({className:'mkw',iconSize:[36,36],iconAnchor:[18,18],html:'<div class="up c"><div class="mk o">🌳</div></div>'}),keyboard:false}).on('click',()=>dshObDel(o.id)).addTo(MP.mk));
  if(DSH.man)L.marker(DSH.man,{icon:L.divIcon({className:'mkw',iconSize:[44,44],iconAnchor:[22,34],html:'<div class="up"><div class="mk d">📌</div><span class="ml">صحني</span></div>'}),keyboard:false}).on('click',()=>{MP.sel=null;MP.tap=DSH.man.slice();mpPanel();}).addTo(MP.mk);
  if(MP.tap)L.circleMarker(MP.tap,{radius:9,color:'#fff',weight:3,fillColor:'#f59e0b',fillOpacity:1,interactive:false}).addTo(MP.mk);}
/* الخط بينك وبين البرج المختار: أخضر مكشوف، برتقالي ضيّق، أحمر مسكّر */
const PCOL={ok:'#16a34a',warn:'#f59e0b',bad:'#dc2626'};
function mpLine(){if(!MP)return;const T=dshT(),me=dshMe();MP.ln.clearLayers();if(!T||!me)return;const p=DSH.path&&DSH.pk===dshKey(T)?DSH.path:null,to=[T.la,T.lo];
  L.polyline([me,to],{color:'#fff',weight:7,opacity:.8,interactive:false}).addTo(MP.ln);L.polyline([me,to],{color:p?PCOL[p.st]:'#2563eb',weight:4,dashArray:p?null:'8 8',interactive:false}).addTo(MP.ln);
  if(p&&p.w&&p.st!=='ok')L.circleMarker([me[0]+(to[0]-me[0])*p.w.t,me[1]+(to[1]-me[1])*p.w.t],{radius:8,color:'#fff',weight:2,fillColor:PCOL[p.st],fillOpacity:1,interactive:false}).addTo(MP.ln);
  if(!p&&!off('path')&&!(DSH.perr&&Date.now()-(DSH.perrAt||0)<15000)){const k=dshKey(T);dshNeed().then(x=>{if(!MP)return;if(x&&DSH.pk===k){mpLine();mpPanel();}else if(DSH.perr)mpPanel();else if(!x)setTimeout(()=>{if(MP)mpLine();},900);});}}
/* نقطتك الحية واتجاه الموبايل */
function mpLive(){if(!MP)return;const p=DSH.pos;if(!p){if(MP.me){MP.m.removeLayer(MP.me);MP.m.removeLayer(MP.ci);MP.me=MP.ci=MP.cone=null;}return;}
  if(!MP.me){MP.ci=L.circle(p,{radius:DSH.acc||10,color:'#2563eb',weight:1,fillOpacity:.12,interactive:false}).addTo(MP.m);MP.me=L.marker(p,{icon:L.divIcon({className:'mkw',iconSize:[60,60],iconAnchor:[30,30],html:'<svg viewBox="0 0 60 60" width="60" height="60"><g class="cone" style="transform-origin:30px 30px;display:none"><path d="M30 30L17 4A29 29 0 0 1 43 4Z" fill="#2563eb" opacity=".45"/></g><circle cx="30" cy="30" r="9" fill="#2563eb" stroke="#fff" stroke-width="3"/></svg>'}),interactive:false,keyboard:false,zIndexOffset:900}).addTo(MP.m);MP.cone=MP.me.getElement().querySelector('.cone');
    if(MP.follow&&MP.rot!=='m')MP.m.setView(p,Math.max(17,MP.m.getZoom()));}
  else{MP.me.setLatLng(p);MP.ci.setLatLng(p).setRadius(DSH.acc||10);if(MP.follow&&MP.m.distance(MP.m.getCenter(),p)>4)MP.m.panTo(p,{animate:MP.rot==='n'});}
  if(!DSH.man&&(!MP.at||dshDist(MP.at,p)>8)){MP.at=p.slice();mpLine();if(MP.sel||MP.tap)mpPanel();}}
function mpTick(){if(!MP)return;if(mpWant)mpMatchGo();mpTurn();if(!MP.cone)return;const h=DSH.hd,ok=h!=null&&DSH.hdAt&&Date.now()-DSH.hdAt<3000;MP.cone.style.display=ok&&MP.rot!=='m'?'':'none';if(ok)MP.cone.style.transform=`rotate(${h.toFixed(1)}deg)`;}
function mpLocate(){if(!DSH.on){DSH.on=true;DSH.ge='';dshAudio();N.start();}else if(GEM[DSH.ge]&&DSH.ge!=='coarse')N.start();MP.follow=true;mpBtn();if(DSH.pos)MP.m.setView(DSH.pos,Math.max(17,MP.m.getZoom()));else toast('⏳ عم يلقط الـ GPS…');}
/* لمسة على مكان أو على برج */
function mpTap(p){if(MP.mv)return mpMoveTo(p);if(MP.sel||MP.tap){MP.sel=null;}MP.tap=[+p[0].toFixed(7),+p[1].toFixed(7)];mpMk();mpPanel();}
function mpSel(id){if(!MP)return;MP.tap=null;MP.mv=null;MP.sel=id;mpMk();mpPanel();}
function mpClose(){MP.sel=MP.tap=MP.mv=null;mpMk();mpPanel();}
function mpPanel(){const B=$('#mp_b');if(!B||!MP)return;const X='<button class="x" onclick="mpClose()" aria-label="سكّر">✕</button>',me=dshMe(),far=p=>me?`${dshKm(dshDist(me,p))} • ${dshDirN(dshBear(me,p))} ${dshDg(dshBear(me,p),0)}`:'';let h='';
  if(MP.rot==='m'){const T=dshT(),t=T?mpAlongTx(T):'';h=`<b>🗺 طابق الخريطة على ${T?esc(T.n):''}</b><div style="font-size:13.5px;margin-top:4px">خلّي الموبايل <b>مسطّح</b>، ولف إنت وهو لحتى تصير الشوارع والبيوت بالشاشة <b>متل اللي قدامك</b>. هيك رأس الموبايل على البرج.</div>${t?`<div style="margin-top:6px">${esc(t)}</div>`:''}<div class="g2 mt"><button class="btn" onclick="mpMatchOk()">✅ طابقت، ثبّت</button><button class="btn ghost" onclick="mpMatchEnd()">✕ إلغاء</button></div><div class="g2 mt"><button class="btn ghost sm" onclick="mpSat();">${satOn()?'🛣 شوارع':'🛰 قمر صناعي'}</button><button class="btn ghost sm" onclick="MP.follow=!DSH.man;MP.m.setView(dshMe(),18,{animate:false})">📍 رجّعها لعندي</button></div>`;}
  else if(MP.mv){h=`${X}<b>↔️ المس المكان الجديد لـ «${esc(dshH(MP.mv).n)}»</b>`;}
  else if(MP.tap){h=`${X}<b>شو في هون؟</b> <span class="muted">${far(MP.tap)}</span><div class="g2 mt"><button class="btn" onclick="mpAdd('t')">🗼 برج رئيسي</button><button class="btn ghost" onclick="mpDish()">📌 صحني هون</button><button class="btn ghost" onclick="mpAdd('l')">📍 معلم للمعايرة</button><button class="btn ghost" onclick="dshObAdd(MP.tap)">🌳 عائق</button></div>`;}
  else if(MP.sel&&dshH(MP.sel).id){const p=dshH(MP.sel),on=p.id===DSH.sel,q=on&&DSH.path&&DSH.pk===dshKey(dshT())?DSH.path:null;
    h=`${X}<b>${p.k==='l'?'📍':'🗼'} ${esc(p.n)}</b><div class="muted">${me?far([p.la,p.lo]):'لازم موقعك: اضغط «📍 موقعي»، أو المس مكان صحنك واختار «📌 صحني هون»'}</div>`;
    if(p.k==='t'){if(on&&me)h+=`<div style="font-weight:700;margin-top:4px">${off('path')?'':q?(q.st==='ok'?'✅ الطريق مكشوف':q.st==='warn'?'🟡 مكشوف بس ضيّق':`🔴 مسكّر على بُعد ${dshKm(q.w.d)} منك`)+(q.st!=='ok'?` • ارفع صحنك ${Math.ceil(q.up)} م`:''):DSH.perr?esc(DSH.perr):'⏳ أحسب الطريق…'}</div>`;
      h+=`<div class="g2 mt">${on?`<button class="btn" onclick="mpMatch()">🗺 طابق ووجّه</button><button class="btn ghost" onclick="dshTab('aim')">🧭 السهم</button><button class="btn ghost" style="grid-column:1/3" onclick="dshTab('path')">⛰ الطريق</button>`:`<button class="btn" style="grid-column:1/3" onclick="mpLink('${p.id}')">🔗 اربط عليه</button>`}</div>`;}
    h+=`<div class="g2 mt"><button class="btn ghost sm" onclick="ptEdit('${p.id}')">✏️ عدّل</button><button class="btn ghost sm" onclick="MP.mv='${p.id}';mpPanel()">↔️ انقله</button></div>`;}
  else if(!DB.pts.length)h='<b>👆 المس مكان برجك على الخريطة</b><div class="muted">أو اضغط «📥 من ملف» وجيبهم كلهم سوا.</div>';
  B.innerHTML=h;B.hidden=!h;$('#mp').style.setProperty('--pb',h?B.offsetHeight+'px':'0px');}
function mpAdd(k){ptEdit(null,{la:MP.tap[0],lo:MP.tap[1],k});}
function mpDish(){DSH.man=[+MP.tap[0].toFixed(6),+MP.tap[1].toFixed(6)];MP.tap=null;MP.follow=false;MP.sel=DSH.sel;dshMoved();toast('📌 صار الحساب من هالمكان');}
function mpLink(id){MP.tap=MP.mv=null;dshPick(id);MP.sel=id;mpMk();mpPanel();const me=dshMe(),p=dshH(id);MP.follow=false;mpBtn();if(me)MP.m.fitBounds(L.latLngBounds([me,[p.la,p.lo]]).pad(.25),{maxZoom:17,...mpPad()});}
async function mpMoveTo(p){const id=MP.mv,o=dshH(id),d=dshDist([o.la,o.lo],p);if(!await ask(`نقل «${o.n}» مسافة ${dshKm(d)} لهون؟`,'↔️ انقله'))return;o.la=+p[0].toFixed(7);o.lo=+p[1].toFixed(7);save();DSH.path=null;DSH.pk='';if(MP){MP.mv=null;MP.sel=id;}draw();toast('✅ انتقل');}
function mpGo(id){const p=dshH(id);PR.mv=[p.la,p.lo,16];dshTab('map');mpSel(id);if(MP)MP.m.setView([p.la,p.lo],Math.max(16,MP.m.getZoom()));}
/* الخريطة المدوّرة أكبر من الشاشة، فمنحسب الهامش الزايد */
function mpPad(){const p=$('#mp'),b=$('#mp_b').offsetHeight;if(MP.rot==='n')return {paddingBottomRight:[0,b]};const d=Math.hypot(p.clientWidth,p.clientHeight),k=(d-Math.min(p.clientWidth,p.clientHeight-b))/2;return {padding:[k,k]};}
addEventListener('resize',()=>{if(MP){mpTop();mpSize();MP.m.invalidateSize({pan:false});}});
