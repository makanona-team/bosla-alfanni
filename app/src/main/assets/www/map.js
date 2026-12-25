/* 🗺 صفحة الخريطة: موقعك الحي، الأبراج، والربط عليها */
let MP=null,mpFit=false;
const SATAT='Powered by <a href="https://www.esri.com">Esri</a> | Esri, Maxar, Earthstar Geographics, and the GIS User Community';
const satOn=()=>!!(PR.sat&&HUB.sat&&!satBad);let satBad=false;
/* طبقة الأرض: شوارع (بتنحفظ) أو قمر صناعي (بدها نت) */
function baseMap(m){const s=satOn();let bad=0;const y=s?L.tileLayer('/sat/{z}/{x}/{y}.jpg',{maxZoom:20,maxNativeZoom:19,attribution:SATAT}):L.tileLayer('/map/{z}/{x}/{y}.png',{maxZoom:20,maxNativeZoom:19,attribution:esc(HUB.mapAt||'© OpenStreetMap')});
  y.on('tileerror',e=>{if(s&&e.coords&&e.coords.z>17){if(y.options.maxNativeZoom>17){y.options.maxNativeZoom=17;setTimeout(()=>{try{y.redraw();}catch(x){}},0);}return;}   // منطقة بلا صور مكبّرة: بنكبّر الموجود
    if(++bad!==3)return;if(!s){toast('الخريطة بدها نت بأول مرة');return;}toast('🛰 صور القمر ما وصلت، رجعت للشوارع');satBad=true;setTimeout(()=>{satBad=false;},60000);if(m._base===y){m.removeLayer(y);baseMap(m);}});
  m._base=y;if(m.attributionControl)m.attributionControl.setPrefix('Leaflet');return y.addTo(m);}
function mapH(){const n=DB.pts.length;return `<div id="mp"><div id="mp_m"></div>
  <div id="mp_t"><button onclick="dshTab('best')">📋 القائمة <span class="muted">${n}</span></button><button onclick="doImport()">📥 من ملف</button>${HUB.sat?`<button onclick="mpSat()" id="mp_s"></button>`:''}</div>
  <div id="mp_w"><div id="cmp_warn"></div></div><button id="mp_me" onclick="mpLocate()">📍 موقعي</button><div id="mp_b"></div></div>`;}
function mpTop(){const e=$('#mp');if(e)e.style.top=Math.max($('header').getBoundingClientRect().bottom,$('#bars').children.length?$('#bars').getBoundingClientRect().bottom+8:0)+'px';}
function mpOpen(){scrollTo(0,0);mpTop();if(!window.L)return;const v=PR.mv,T=DB.pts,m=L.map('mp_m',{zoomControl:false});L.control.zoom({position:'topleft'}).addTo(m);
  MP={m,mk:L.layerGroup().addTo(m),ln:L.layerGroup().addTo(m),me:null,ci:null,sel:null,tap:null,mv:null,follow:false,cone:null};
  if(v&&fin(v[0],-85,85)&&fin(v[1],-180,180)&&fin(v[2],1,20))m.setView([v[0],v[1]],v[2]);else if(dshMe())m.setView(dshMe(),15);else if(T.length)m.fitBounds(L.latLngBounds(T.map(p=>[p.la,p.lo])).pad(.2),{maxZoom:15});else m.setView([34.9,38.8],6);
  baseMap(m);m.on('click',e=>mpTap([e.latlng.lat,e.latlng.lng]));m.on('dragstart',()=>{MP.follow=false;mpBtn();});
  m.on('moveend',()=>{const c=m.getCenter();PR.mv=[+c.lat.toFixed(5),+c.lng.toFixed(5),m.getZoom()];clearTimeout(MP.sv);MP.sv=setTimeout(savePr,800);mpMk();});
  setTimeout(()=>{try{m.invalidateSize();}catch(e){}},80);}
function mpShut(){if(!MP)return;clearTimeout(MP.sv);savePr();try{MP.m.remove();}catch(e){}MP=null;}
/* تحديث بلا إعادة رسم الخريطة */
function mpRef(){if(!MP)return;mpTop();mpBtn();mpMk();mpLine();mpLive();mpPanel();dshWarn();const n=$('#mp_t .muted');if(n)n.textContent=DB.pts.length;if(mpFit){mpFit=false;if(DB.pts.length)MP.m.fitBounds(L.latLngBounds(DB.pts.map(p=>[p.la,p.lo])).pad(.2),{maxZoom:16});}}
function mpBtn(){const s=$('#mp_s'),b=$('#mp_me');if(s)s.textContent=satOn()?'🛣 شوارع':'🛰 قمر صناعي';if(b)b.className=MP&&MP.follow?'on':'';}
function mpSat(){PR.sat=!satOn();satBad=false;savePr();MP.m.removeLayer(MP.m._base);baseMap(MP.m).bringToBack();mpBtn();}
function mpMk(){if(!MP)return;const m=MP.m,b=m.getBounds().pad(.15),z=m.getZoom();MP.mk.clearLayers();const A=DB.pts.filter(p=>b.contains([p.la,p.lo])),K=A.slice(0,300),lb=z>=13||A.length<=15;
  if(DSH.sel&&!K.some(p=>p.id===DSH.sel)){const t=A.find(p=>p.id===DSH.sel);if(t)K.push(t);}
  K.forEach(p=>{const on=p.id===MP.sel||p.id===DSH.sel;L.marker([p.la,p.lo],{icon:L.divIcon({className:'mkw',iconSize:[44,44],iconAnchor:[22,34],html:`<div class="mk${on?' on':''}${p.k==='l'?' l':''}">${p.k==='l'?'📍':'🗼'}</div>${lb||on?`<span class="ml">${esc(p.n)}</span>`:''}`}),keyboard:false,zIndexOffset:on?500:0}).on('click',()=>mpSel(p.id)).addTo(MP.mk);});
  DB.obs.filter(o=>b.contains([o.la,o.lo])).slice(0,100).forEach(o=>L.marker([o.la,o.lo],{icon:L.divIcon({className:'mkw',iconSize:[36,36],iconAnchor:[18,18],html:'<div class="mk o">🌳</div>'}),keyboard:false}).on('click',()=>dshObDel(o.id)).addTo(MP.mk));
  if(DSH.man)L.marker(DSH.man,{icon:L.divIcon({className:'mkw',iconSize:[44,44],iconAnchor:[22,34],html:'<div class="mk d">📌</div><span class="ml">صحني</span>'}),keyboard:false}).on('click',()=>{MP.sel=null;MP.tap=DSH.man.slice();mpPanel();}).addTo(MP.mk);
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
    if(MP.follow)MP.m.setView(p,Math.max(17,MP.m.getZoom()));}
  else{MP.me.setLatLng(p);MP.ci.setLatLng(p).setRadius(DSH.acc||10);if(MP.follow&&MP.m.distance(MP.m.getCenter(),p)>4)MP.m.panTo(p);}
  if(!DSH.man&&(!MP.at||dshDist(MP.at,p)>8)){MP.at=p.slice();mpLine();if(MP.sel||MP.tap)mpPanel();}}
function mpTick(){if(!MP||!MP.cone)return;const h=DSH.hd,ok=h!=null&&DSH.hdAt&&Date.now()-DSH.hdAt<3000;MP.cone.style.display=ok?'':'none';if(ok)MP.cone.style.transform=`rotate(${h.toFixed(1)}deg)`;}
function mpLocate(){if(!DSH.on){DSH.on=true;DSH.ge='';dshAudio();N.start();}else if(GEM[DSH.ge]&&DSH.ge!=='coarse')N.start();MP.follow=true;mpBtn();if(DSH.pos)MP.m.setView(DSH.pos,Math.max(17,MP.m.getZoom()));else toast('⏳ عم يلقط الـ GPS…');}
/* لمسة على مكان أو على برج */
function mpTap(p){if(MP.mv)return mpMoveTo(p);if(MP.sel||MP.tap){MP.sel=null;}MP.tap=[+p[0].toFixed(7),+p[1].toFixed(7)];mpMk();mpPanel();}
function mpSel(id){if(!MP)return;MP.tap=null;MP.mv=null;MP.sel=id;mpMk();mpPanel();}
function mpClose(){MP.sel=MP.tap=MP.mv=null;mpMk();mpPanel();}
function mpPanel(){const B=$('#mp_b');if(!B||!MP)return;const X='<button class="x" onclick="mpClose()" aria-label="سكّر">✕</button>',me=dshMe(),far=p=>me?`${dshKm(dshDist(me,p))} • ${dshDirN(dshBear(me,p))} ${dshDg(dshBear(me,p),0)}`:'';let h='';
  if(MP.mv){h=`${X}<b>↔️ المس المكان الجديد لـ «${esc(dshH(MP.mv).n)}»</b>`;}
  else if(MP.tap){h=`${X}<b>شو في هون؟</b> <span class="muted">${far(MP.tap)}</span><div class="g2 mt"><button class="btn" onclick="mpAdd('t')">🗼 برج رئيسي</button><button class="btn ghost" onclick="mpDish()">📌 صحني هون</button><button class="btn ghost" onclick="mpAdd('l')">📍 معلم للمعايرة</button><button class="btn ghost" onclick="dshObAdd(MP.tap)">🌳 عائق</button></div>`;}
  else if(MP.sel&&dshH(MP.sel).id){const p=dshH(MP.sel),on=p.id===DSH.sel,q=on&&DSH.path&&DSH.pk===dshKey(dshT())?DSH.path:null;
    h=`${X}<b>${p.k==='l'?'📍':'🗼'} ${esc(p.n)}</b><div class="muted">${me?far([p.la,p.lo]):'لازم موقعك: اضغط «📍 موقعي»، أو المس مكان صحنك واختار «📌 صحني هون»'}</div>`;
    if(p.k==='t'){if(on&&me)h+=`<div style="font-weight:700;margin-top:4px">${off('path')?'':q?(q.st==='ok'?'✅ الطريق مكشوف':q.st==='warn'?'🟡 مكشوف بس ضيّق':`🔴 مسكّر على بُعد ${dshKm(q.w.d)} منك`)+(q.st!=='ok'?` • ارفع صحنك ${Math.ceil(q.up)} م`:''):DSH.perr?esc(DSH.perr):'⏳ أحسب الطريق…'}</div>`;
      h+=`<div class="g2 mt">${on?`<button class="btn" onclick="dshTab('aim')">🧭 وجّه عليه</button><button class="btn ghost" onclick="dshTab('path')">⛰ الطريق</button>`:`<button class="btn" style="grid-column:1/3" onclick="mpLink('${p.id}')">🔗 اربط عليه</button>`}</div>`;}
    h+=`<div class="g2 mt"><button class="btn ghost sm" onclick="ptEdit('${p.id}')">✏️ عدّل</button><button class="btn ghost sm" onclick="MP.mv='${p.id}';mpPanel()">↔️ انقله</button></div>`;}
  else if(!DB.pts.length)h='<b>👆 المس مكان برجك على الخريطة</b><div class="muted">أو اضغط «📥 من ملف» وجيبهم كلهم سوا.</div>';
  B.innerHTML=h;B.hidden=!h;$('#mp').style.setProperty('--pb',h?B.offsetHeight+'px':'0px');}
function mpAdd(k){ptEdit(null,{la:MP.tap[0],lo:MP.tap[1],k});}
function mpDish(){DSH.man=[+MP.tap[0].toFixed(6),+MP.tap[1].toFixed(6)];MP.tap=null;MP.follow=false;MP.sel=DSH.sel;dshMoved();toast('📌 صار الحساب من هالمكان');}
function mpLink(id){MP.tap=MP.mv=null;dshPick(id);MP.sel=id;mpMk();mpPanel();const me=dshMe(),p=dshH(id);MP.follow=false;mpBtn();if(me)MP.m.fitBounds(L.latLngBounds([me,[p.la,p.lo]]).pad(.25),{maxZoom:17,paddingBottomRight:[0,$('#mp_b').offsetHeight]});}
async function mpMoveTo(p){const id=MP.mv,o=dshH(id),d=dshDist([o.la,o.lo],p);if(!await ask(`نقل «${o.n}» مسافة ${dshKm(d)} لهون؟`,'↔️ انقله'))return;o.la=+p[0].toFixed(7);o.lo=+p[1].toFixed(7);save();DSH.path=null;DSH.pk='';if(MP){MP.mv=null;MP.sel=id;}draw();toast('✅ انتقل');}
function mpGo(id){const p=dshH(id);PR.mv=[p.la,p.lo,16];dshTab('map');mpSel(id);if(MP)MP.m.setView([p.la,p.lo],Math.max(16,MP.m.getZoom()));}
