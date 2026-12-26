/* 🎧 وضع البرج: الموبايل مربوط على ضهر الصحن، والفني بيسمع بس. كلو بلا إنترنت. */
let TW=null;
const twP=()=>PR.tw=Object.assign({v:'both',ip:'192.168.1.20',user:'ubnt'},PR.tw||{});
const twVoice=()=>{try{return N.voice(false);}catch(e){return 'no';}};
const twTalk=()=>twP().v!=='beep'&&(twVoice()==='ar'||twVoice()==='net');
const twTone=()=>twP().v!=='say'||twVoice()!=='ar';   // صوت بدو نت ممكن يسكت، فالصفير بيضل
function twOpen(){if(off('tw')){toast('🛠 وضع البرج موقف مؤقتاً للصيانة');return;}if(!dshT()){toast('ضيف برج واختاره أول');return;}
  if(!DSH.on){DSH.on=true;DSH.ge='';N.start();}try{N.voice(true);}catch(e){}twAc();TW={step:'ref',said:'',at:0,from:0,az:false,tl:false,sig:null,best:null,sigOn:false,pw:'',err:'',ref:null,smp:[],bad:0};dshNeed();twDraw();}
function twAc(){try{DSH.ac=DSH.ac||new AudioContext();if(DSH.ac.state==='suspended')DSH.ac.resume();}catch(e){}}
/* صفير: يمين = نغمتين عاليين، يسار = وحدة طويلة واطية، ارفع = طالعة، نزّل = نازلة، تمام = ثلاث نغمات */
function twBeep(k){const a=DSH.ac;if(!a||off('beep'))return;const T=(f0,f1,t,d)=>{const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;o.frequency.setValueAtTime(f0,s);o.frequency.linearRampToValueAtTime(f1,s+d);g.gain.setValueAtTime(.001,s);g.gain.linearRampToValueAtTime(.5,s+.02);g.gain.setValueAtTime(.5,s+d-.03);g.gain.linearRampToValueAtTime(.001,s+d);o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+d+.02);};
  try{if(k==='R'){T(1500,1500,0,.09);T(1500,1500,.15,.09);}else if(k==='L')T(500,500,0,.35);else if(k==='U')T(600,1400,0,.35);else if(k==='D')T(1400,600,0,.35);else if(k==='OK'){T(900,900,0,.1);T(1150,1150,.13,.1);T(1450,1450,.26,.2);}else if(k==='W'){T(300,300,0,.2);T(300,300,.28,.2);}}catch(e){}}
/* t نص، b نغمة، ev كل كم بيعيد نفس الجملة */
function twSay(t,b,ev){const n=Date.now(),same=t===TW.said;if(n-TW.at<(same?ev||4500:1500))return false;TW.said=t;TW.at=n;TW.log=(TW.log||[]).concat(t).slice(-30);if(twTalk())N.say(t);if(b&&twTone())twBeep(b);return true;}

function twDraw(){let B=$('#tw');if(!TW){if(B)B.remove();return;}if(!B){B=document.createElement('div');B.id='tw';document.body.appendChild(B);}
  if(TW.step==='go'){B.className='go';B.innerHTML=`<div class="twl" id="tw_s"></div><div id="tw_a"></div><div id="tw_b"></div><div class="twl" id="tw_c"></div><div id="tw_g"></div><button id="tw_x">⏹ اضغط مطوّل للإيقاف</button><div class="twl" style="opacity:.6">🔒 اللمس مقفول، فيك تربط الموبايل على ضهر الصحن</div>`;
    const x=$('#tw_x');let h=0;x.onpointerdown=()=>{x.classList.add('dn');h=setTimeout(twStop,1200);};x.onpointerup=x.onpointerleave=x.onpointercancel=()=>{x.classList.remove('dn');clearTimeout(h);};return;}
  const p=twP(),I=$('#tw_ip');if(I){p.ip=arD(I.value).trim();p.user=$('#tw_u').value.trim();TW.pw=$('#tw_p').value;}
  const T=dshT(),O=dshTargets().filter(t=>t.dm!=null).sort((a,b)=>a.dm-b.dm),v=twVoice();B.className='';
  B.innerHTML=`<div class="twc"><h2 style="margin:0 0 4px">🎧 وضع البرج</h2><div class="muted">🎯 الهدف: <b>${esc(T.n)}</b>${T.dm!=null?' • '+dshKm(T.dm):''}. الموبايل بينربط على <b>ضهر الصحن</b> والشاشة لعندك، وإنت بتسمع بس.</div>
    <div class="rec bad mt">⚠️ اربط الموبايل بخيط أمان قبل ما تطلع.</div>
    <div class="card mt"><h2>1. من وين ناخد الاتجاه؟</h2><div id="tw_q" style="font-weight:700"></div>
      <button class="btn w mt" id="tw_go" onclick="twGo()"></button><div id="tw_nm" style="font-size:13px;margin-top:4px;font-weight:600"></div><div class="muted" style="font-size:12.5px;margin-top:4px">من الأرض أو السطح، بعيد 3 أمتار عن الحديد. بعدها معك 10 دقايق لتوجّه، وخد راحتك بالتركيب: الصوت بيبلّش لحاله لما يثبت الموبايل على ضهر الصحن.</div>
      <div style="border-top:1px solid var(--line);margin:12px 0 8px"></div><b>📡 أو من صحن شغّال جنبك</b><div class="muted" style="font-size:12.5px">هي الطريقة إذا إنت معلّق فوق، وبيشتغل بالليل. حط ضهر الموبايل على ضهر الصحن الشغّال، واختار على مين موجّه.</div>
      <select class="ipt mt" id="tw_r"><option value="">موجّه على…</option>${O.map(o=>`<option value="${o.id}">${esc(o.n)} (${dshKm(o.dm)})</option>`).join('')}</select><button class="btn ghost w mt" onclick="twRef()">📡 الموبايل على ضهره، خد الاتجاه منه</button><div id="tw_rm" class="mt"></div></div>
    <div class="card"><h2>2. الصوت</h2><div class="seg">${[['both','كلام وصفير'],['say','كلام'],['beep','صفير']].map(([k,l])=>`<button class="${p.v===k?'on':''}" onclick="twP().v='${k}';savePr();twDraw()">${l}</button>`).join('')}</div>
      ${v==='no'&&p.v!=='beep'?`<div class="rec mt" style="border-color:var(--warn)">الموبايل ما فيه صوت عربي، فرح يشتغل الصفير.<button class="btn sm w mt" onclick="N.settings('tts')">⬇️ نزّل الصوت العربي</button></div>`:v==='net'?'<div class="rec mt" style="border-color:var(--warn)">الصوت العربي بموبايلك بدو نت. بلا نت بيضل الصفير شغّال.<button class="btn sm w mt" onclick="N.settings(\'tts\')">⬇️ نزّله ليشتغل بلا نت</button></div>':''}
      <button class="btn ghost w mt" onclick="twTest()">🔊 جرّب الصوت</button><div class="muted" style="font-size:12.5px;margin-top:4px">يمين = صفرتين عاليين، يسار = وحدة طويلة واطية، ارفع = طالعة، نزّل = نازلة.</div></div>
    <div class="card"><h2>3. الإشارة <span class="m">اختياري</span></h2><div class="muted" style="font-size:12.5px">إذا الموبايل واصل للصحن (واي فاي راوتر الزبون أو كبل شبكة)، بيقول الإشارة بصوته. <b>ما بدها إنترنت.</b> هلق لأجهزة Ubiquiti بس.</div>
      <div class="frm mt"><label class="inl"><span>عنوان الصحن</span><input class="ipt" id="tw_ip" dir="ltr" value="${esc(p.ip)}"></label><label class="inl"><span>المستخدم</span><input class="ipt" id="tw_u" dir="ltr" autocapitalize="off" value="${esc(p.user)}"></label><label class="inl"><span>كلمة السر</span><input class="ipt" id="tw_p" dir="ltr" type="password" value="${esc(TW.pw)}"></label></div>
      <button class="btn ghost w mt" onclick="twSigTry()">📶 جرّب القراءة</button><div id="tw_i" class="mt">${twSigTx()}</div></div>
    <button class="btn ghost w" onclick="twClose()">✕ سكّر</button></div>`;}
function twSigTx(){return TW.err?`<span style="color:var(--bad)">❌ ${esc(TW.err)}</span>`:TW.sigOn?(TW.sig?`✅ الإشارة <b dir="ltr">${TW.sig} dBm</b>${TW.host?' • '+esc(TW.host):''}`:TW.got?'✅ وصلت للصحن، بس لسا ما علّق الربط':'⏳ عم أوصل…'):'';}
/* رجع من شاشة تنزيل الصوت: جرّب الصوت الجديد فوراً */
function twShow(){if(TW&&twVoice()!=='ar'){try{N.voice(true);}catch(e){}TW.vs='wait';}}
function twClose(){TW=null;DSH.fcam=false;N.sigForget();twDraw();draw();}
function twTest(){twAc();if(twTalk())N.say('يمين عشرين. تمام.');if(twTone()){twBeep('R');setTimeout(()=>twBeep('L'),700);setTimeout(()=>twBeep('U'),1500);setTimeout(()=>twBeep('D'),2200);setTimeout(()=>twBeep('OK'),2900);}}

/* الاتجاه جاهز؟ منثبّته هلق، حتى ما يخربه الحديد بعدين */
const twReady=()=>GY.on&&!!GY.lock&&gyOk()&&!!dshMe()&&!dshFar();
function twGo(){if(twReady())twStart();else nvGo();}
function twStart(){if(!twReady()){toast(!dshMe()?'استنى الـ GPS':dshFar()?'صحّح موقعك أول':!GY.on?'موبايلك بلا حساس دوران، فالاتجاه ما بيزبط جنب الحديد':'تأكد من الشمال أول');return;}twArm();}
function twArm(){twAc();DSH.fcam=true;TW.step='go';TW.from=1e15;TW.p0=null;TW.said='';TW.at=0;TW.az=TW.tl=false;buzz(120);twDraw();twSay('حط الموبايل على ضهر الصحن','OK');}
/* مرجع من صحن موجّه: زاويته معروفة من الإحداثيات */
function twRef(){const M=$('#tw_rm'),t=dshTargets().find(x=>x.id===$('#tw_r').value),bad=x=>{M.innerHTML=`<div class="rec bad">${x}</div>`;};if(!t)return bad('اختار الصحن الشغّال موجّه على مين');if(!dshMe())return bad('لازم موقعك أول');if(dshFar())return bad('موقعك المحطوط من الخريطة مو مكانك');if(!GY.on)return bad('موبايلك بلا حساس دوران، فهالطريقة ما بتزبط عليه');
  DSH.fcam=true;TW.ref={id:t.id,br:t.br,n:t.n,t:Date.now()+3000};TW.smp=[];M.innerHTML='<div class="rec">⏳ خلّي الموبايل ثابت على ضهر الصحن…</div>';twSay('خليه ثابت');}
function twRefTick(){const r=TW.ref,n=Date.now();if(n<r.t)return;if(DSH.hdAt&&n-DSH.hdAt<500&&GY.az!=null)TW.smp.push([GY.az,DSH.pit]);if(n<r.t+2000)return;const S=TW.smp;TW.ref=null;const M=$('#tw_rm'),bad=x=>{DSH.fcam=false;if(M)M.innerHTML=`<div class="rec bad">${x}</div>`;twSay('ما زبطت، عيدها','W');};
  if(S.length<5)return bad('الحساس ما عم يعطي قراءة. خلّي الموبايل واقف وضهره على ضهر الصحن');let c=0,s=0;S.forEach(([a])=>{c+=Math.cos(a*D2R);s+=Math.sin(a*D2R);});const m=n360(Math.atan2(s,c)*R2D),sp=Math.max(...S.map(([a])=>Math.abs(n180(a-m))));if(sp>2)return bad('الموبايل تحرّك، ثبّته وأعدها');if(Math.abs(S[S.length-1][1])>35)return bad('ضهر الموبايل لازم يكون على ضهر الصحن (واقف مو مسطّح)');
  GY.az=m;gyRef(r.br,'صحن '+r.n);TW.az=TW.tl=false;twArm();TW.at=0;twSay('انحفظ الاتجاه. انقل الموبايل للصحن الجديد','OK');}

/* ---------- التوجيه بالصوت ---------- */
const twRd=a=>a>30?Math.round(a/10)*10:a>10?Math.round(a/5)*5:Math.max(1,Math.round(a));
function twSet(a,b,c,k){dshSet('tw_a',a);dshSet('tw_b',b);dshSet('tw_c',c);const B=$('#tw');if(B)B.dataset.k=k||'';}
function twTick(){if(!TW)return;const n=Date.now();if(TW.ref)twRefTick();if(!TW)return;
  if(TW.step!=='go'){const q=$('#tw_q'),g=$('#tw_go');if(q){const t=!dshMe()?'⏳ عم يلقط الـ GPS…':dshFar()?'🔴 موقعك المحطوط من الخريطة مو مكانك':!GY.on?(DSH.hdAt?'⚠️ موبايلك بلا حساس دوران، فما بيزبط جنب الحديد':'⏳ …'):gyTx().replace(' تحت','');dshSet('tw_q',t);dshSet('tw_go',twReady()?'✅ الاتجاه جاهز، ابدأ':nvTx());dshSet('tw_nm',NV.m);g.disabled=!dshMe()||dshFar()||!GY.on||NV.on;}const v=twVoice();if(v!==TW.vs){const f=TW.vs==='wait';TW.vs=v;if(f&&!busyIn())twDraw();}return;}
  const T=dshT();if(!T||T.br==null)return;dshSet('tw_s',GY.lock?`${gyTx()}`:'🔴 انفقد الاتجاه');dshSet('tw_g',TW.sigOn?(TW.sig?`📶 ${TW.sig}${TW.best!=null?'  •  الأحسن '+TW.best:''}`:'📶 لسا ما علّق'):'');
  if(!GY.lock){twSet('⚠️','انفقد الاتجاه','التطبيق طلع من الشاشة. وقّف وعيد من الأول','bad');twSay('انفقد الاتجاه، لازم تعيد من الأول','W',8000);return;}
  // بيبلّش لحاله: لازم الموبايل يتحرّك من مكانه، وبعدها يضل ثابت وواقف 4 ثواني
  if(n<TW.from){twSet('📱','ركّب الموبايل على ضهر الصحن','خد راحتك، ببلّش لحالي لما يثبت. ضهره على ضهر الصحن والشاشة لعندك','');if(GY.az==null)return;const P=TW.p0=TW.p0||{a:GY.az,p:DSH.pit,mv:false,t:n};
    if(!P.mv){if(n-P.t<700){P.a=GY.az;P.p=DSH.pit;}else if(Math.abs(n180(GY.az-P.a))>10||Math.abs(DSH.pit-P.p)>15)P.mv=true;return;}
    if(Math.abs(DSH.pit)>35||Math.abs(n180(GY.az-P.a))>3||Math.abs(DSH.pit-P.p)>3){P.a=GY.az;P.p=DSH.pit;P.t=n;return;}if(n-P.t<4000)return;TW.from=0;TW.at=0;}
  if(!DSH.hdAt||n-DSH.hdAt>1500||Math.abs(DSH.pit)>50){twSet('📱','عدّل الموبايل','ضهره لازم يكون على ضهر الصحن','bad');twSay('عدّل الموبايل، ضهره على ضهر الصحن','W',6000);return;}
  const old=n-GY.lock>6e5;
  if(TW.lost){if(twSay('انقطعت قراءة الإشارة، كمّل عالاتجاه','W')){TW.lost=false;TW.hold=n+2500;}return;}
  if(n<(TW.hold||0))return;
  const d=n180(T.br-DSH.hd),A=Math.abs(d),p=DSH.path&&DSH.pk===dshKey(T)?DSH.path:null,t=p?p.tilt-(DSH.pit-(DSH.zero||0)):null,B=t==null?0:Math.abs(t);
  // دخول وخروج بهامش، حتى ما يضل يغيّر رأيه
  if(A<=2.5){if(!TW.az&&/^(يمين|يسار)/.test(TW.said)&&!(TW.sigOn&&TW.sig&&TW.st)){TW.st=1;TW.at=0;TW.hold=n+1100;twSet('✋','وقّف','وصلت للاتجاه','ok');twSay('وقّف','OK');}TW.az=true;TW.ao=0;if(n<(TW.hold||0))return;}else if(A>4&&TW.az){TW.ao=TW.ao||n;if(n-TW.ao>800)TW.az=false;}else TW.ao=0;
  if(B<=1)TW.tl=true;else if(B>2)TW.tl=false;
  const info=`🎯 ${T.n}`;   // رقم واحد عالشاشة بس
  if(TW.sigOn&&TW.sig&&A<12){twSigSay(info);return;}
  if(old){twSet('⏰','الاتجاه صار قديم','مرّت 10 دقايق. وقّف وتأكد من الشمال من جديد، أو خده من صحن شغّال','bad');twSay('الاتجاه صار قديم، جدّده قبل ما تشد','W',10000);return;}
  if(!TW.az){const r=twRd(A),w=d>0?'يمين':'يسار';twSet(d>0?'➡️':'⬅️',w+' '+r+'°',info,A<10?'near':'');twSay(w+' '+r,d>0?'R':'L',A<10?2500:3500);return;}
  if(t!=null&&!TW.tl){const r=twRd(B),w=t>0?'ارفع':'نزّل';twSet(t>0?'⬆️':'⬇️',w+' '+r+'°',info,'near');twSay((TW.said.startsWith('الاتجاه')||/^(ارفع|نزّل)/.test(TW.said)?'':'الاتجاه تمام. ')+w+' '+r,t>0?'U':'D',3500);return;}
  twSet('✅','قريب، شد خفيف',(t==null?'الميلان مو محسوب. ':'')+'هلق كمّل عالإشارة: حرّك شوي شوي لأقوى رقم، وبعدها شد البراغي','ok');twSay('قريب، شد خفيف وكمّل عالإشارة','OK',12000);}
const busyIn=()=>{const e=document.activeElement;return e&&/INPUT|SELECT|TEXTAREA/.test(e.tagName);};

/* ---------- الإشارة من الصحن نفسه (بلا إنترنت) ---------- */
function twSigTry(){const p=twP();p.ip=arD($('#tw_ip').value).trim();p.user=$('#tw_u').value.trim();TW.pw=$('#tw_p').value;savePr();N.sigForget();TW.err='';TW.sig=TW.best=null;TW.got=false;const run=TW.sigOn;TW.sigOn=true;TW.fail=0;$('#tw_i').innerHTML=twSigTx();if(!run||!TW.wait)twSigAsk();}
function twSigAsk(){if(!TW||!TW.sigOn)return;const p=twP();TW.wait=true;N.sig(p.ip,p.user,TW.pw);}
function twSigIn(e,j){if(!TW)return;TW.wait=false;if(e){TW.fail=(TW.fail||0)+1;TW.sig=null;if(TW.step!=='go'){TW.err=e;TW.sigOn=false;}else if(TW.fail===3&&TW.got)TW.lost=true;}
  else{const o=parse(j,{});TW.fail=0;TW.err='';TW.got=true;TW.lost=false;TW.host=str(o.host,40);TW.sig=fin(o.s,-95,-5)?o.s:null;if(TW.sig!=null&&TW.step==='go'&&DSH.hd!=null&&(TW.best==null||TW.sig>TW.best)){TW.best=TW.sig;TW.bh=DSH.hd;TW.bp=DSH.pit;TW.new=true;}}
  const i=$('#tw_i');if(i)i.innerHTML=twSigTx();if(TW.sigOn)setTimeout(twSigAsk,TW.fail?3000:700);}
/* بيقول الرقم، وإذا بعدت عن أحسن إشارة بيقلّك لوين ترجع */
function twSigSay(info){const s=TW.sig,b=TW.best==null?s:TW.best,x=b-s;let t=String(-s),k=null,a='📶',c='';
  if(x>=3&&TW.bh!=null){const h=n180(TW.bh-DSH.hd),v=TW.bp-DSH.pit;if(Math.abs(h)>=1&&Math.abs(h)>=Math.abs(v)){t+=h>0?'، ارجع يمين':'، ارجع يسار';k=h>0?'R':'L';a=h>0?'➡️':'⬅️';}else if(Math.abs(v)>=.7){t+=v>0?'، ارفع شوي':'، نزّل شوي';k=v>0?'U':'D';a=v>0?'⬆️':'⬇️';}}
  else if(TW.new){t='أحسن، '+t;k='OK';c='ok';}else if(x<=1)c='ok';
  const ch=s!==TW.ls;twSet(a,String(s),info+` • الأحسن ${b}`,c);if(ch||Date.now()-TW.at>6000){twSay(t,k,5000);if(TW.said===t){TW.ls=s;TW.new=false;}}}

function twStop(){if(!TW)return;const s=TW.sig||null;TW.sigOn=false;if(s)DSH.sg=String(s);N.sigForget();if(twTalk())N.say('وقفنا');buzz(200);TW=null;DSH.fcam=false;twDraw();dshTab(s?'job':'aim');if(s)toast(`📶 الإشارة ${s} انحطت بالحاسبة`);}
