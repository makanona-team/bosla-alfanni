"""يفحص الواجهة كاملة بمتصفح وجسر وهمي: حساس وGPS وتضاريس وسيرفر وهميين."""
import io,os,sys,json,time,math,mimetypes
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../app/src/main/assets/www');O=os.environ.get('SHOTS','shots');os.makedirs(O,exist_ok=True)
REAL=os.path.exists(R+'/leaflet.js');BASE='https://appassets.androidplatform.net/'
LF='''window.L=new Proxy({},{get:(t,k)=>(...a)=>{const o=new Proxy({},{get:(_,m)=>m==='then'?undefined:m==='getContainer'?()=>document.getElementById(a[0]):(...b)=>{if(k==='map'&&m==='on'&&b[0]==='click')(window.MC=window.MC||{})[a[0]]=b[1];return o;}});return o;}});'''
def tile(x,y):
    n=4096;im=np.zeros((256,256,3),np.uint8);lon=(x+(np.arange(256)+.5)/256)/n*360-180
    h=200+60*np.exp(-((lon-40.18)/.004)**2);v=h+32768;A=np.floor(v/256);G=np.floor(v-A*256);im[:,:,0]=A;im[:,:,1]=G;im[:,:,2]=np.floor((v-np.floor(v))*256);b=io.BytesIO();Image.fromarray(im).save(b,'PNG');return b.getvalue()
NET={'on':True};POI=[];SAT=[];SATF={'off':False};HUB={'ok':True,'pub':None,'min':0,'off':[],'msg':'','map':'','mapAt':'','ann':[],'dev':False};SEEN=[]
def app(r):
    p=r.request.url[len(BASE):].split('?')[0] or 'index.html'
    if p.startswith('dem/'):
        if not NET['on'] : return r.fulfill(status=404,body='')
        _,x,y=p.split('/');return r.fulfill(status=200,content_type='image/png',body=tile(int(x),int(y[:-4])))
    if p.startswith('sat/'):
        SAT.append(int(p.split('/')[1]))
        return r.fulfill(status=404,body='') if SATF['off'] or int(p.split('/')[1])>17 else r.fulfill(status=200,content_type='image/png',body=tile(2,2))
    if p.startswith('lab/'):return r.fulfill(status=200,content_type='image/png',body=tile(3,3))
    if p.startswith('poi/'):
        POI.append(p);return r.fulfill(status=200,content_type='application/json',body=json.dumps([['جامع الفرقان',35.33,40.1545,'place_of_worship'],['صيدلية <i>',35.334,40.1501,'pharmacy'],['مدرسة بعيدة',35.3301,40.166,'school']]))
    if p.startswith('map/'):return r.fulfill(status=200,content_type='image/png',body=tile(1,1))
    if p.startswith('leaflet') and not REAL:return r.fulfill(status=200,content_type='text/javascript' if p.endswith('js') else 'text/css',body=LF if p.endswith('js') else '')
    r.fulfill(status=200,content_type=mimetypes.guess_type(p)[0] or 'text/plain',body=open(R+'/'+p,'rb').read())
def api(r):
    if not NET['on']:return r.abort()
    p=r.request.url.split('hub.test')[1].split('?')[0];h={'access-control-allow-origin':'*','access-control-allow-headers':'content-type,x-tok'}
    if r.request.method=='OPTIONS':return r.fulfill(status=200,headers=h)
    if r.request.method=='POST':SEEN.append((p,r.request.post_data))
    o=dict(HUB) if p=='/c' else {'ok':True,'tok':'T'} if p=='/a/login' else {'ok':True}
    if p=='/c' and r.request.headers.get('x-tok'):o['dev']=True
    r.fulfill(status=200,headers=h,content_type='application/json',body=json.dumps(o))
BR='''const ST=k=>'n_'+k;window.LOG=[];window.N={info:()=>JSON.stringify({ver:'1.0',code:100,api:'https://hub.test',id:'a'.repeat(32),brand:'samsung',model:'S23',sdk:34,mag:true}),ready(){},start(){LOG.push('start');},stop(){LOG.push('stop');},settings(w){LOG.push('set '+w);},
load:k=>localStorage.getItem(ST(k))||'',save:(k,v)=>{localStorage.setItem(ST(k),v);return true;},crash:()=>'',online:()=>true,hasDem:()=>false,used:()=>3e6,wipeMaps(){},map(u){LOG.push('map '+u);},sat(u){LOG.push('sat '+u);},vibrate(){},voice:()=>window.VS||'ar',say(t){LOG.push('say '+t);},sig(i,u,p){LOG.push('sig '+i+' '+u);const s=window.SG;setTimeout(()=>s===undefined?twSigIn('الموبايل ما عم يوصل للصحن',''):twSigIn('',JSON.stringify({s,host:'LB<b>',mode:'sta'})),20);},sigForget(){},share(t){LOG.push('share '+t);},copy(){},open(u){LOG.push('open '+u);},exportFile(n,m,t){LOG.push(n);window.XF=t;},importFile(){LOG.push('import');},resolve(u){LOG.push('res '+u);setTimeout(()=>gotLink(u.includes('bad')?'':'https://www.google.com/maps/place/x/@35.1,40.1,17z/data=!3m1!8m2!3d35.3601!4d40.1412'),50);},bars(){},dark:()=>true,update(u,s){LOG.push('upd '+u);}};
window.run=(hd,pt,ns,mg)=>{clearInterval(window.iv);window.iv=setInterval(()=>{const D=Math.PI/180,h=(hd+(Math.random()+Math.random()-1)*ns)*D,p=pt*D;S(Math.sin(h)*Math.cos(p),Math.cos(h)*Math.cos(p),Math.sin(p),Math.sin(h)*Math.sin(p),Math.cos(h)*Math.sin(p),-Math.cos(p),3,mg||dshFld()&&dshFld().f||47);},40);};'''
BR+='''
/* موبايل بحساس دوران: إطاره مدوّر 37°، والبوصلة ممكن ينحرف مجالها (err) أو تتغيّر شدته (F) */
window.runG=(hd,pt,ns,o)=>{o=o||{};clearInterval(window.iv);window.iv=setInterval(()=>{const D=Math.PI/180,g=(hd+37+(Math.random()-.5)*.4)*D,p=pt*D,f=dshFld()||{f:47,i:52},F=f.f*(o.F||1),i=(f.i+(o.dip||0))*D,n=(37+(o.err||0)+(Math.random()+Math.random()-1)*ns)*D;S2(Math.sin(g)*Math.cos(p),Math.cos(g)*Math.cos(p),Math.sin(p),Math.sin(g)*Math.sin(p),Math.cos(g)*Math.sin(p),-Math.cos(p),3,F*Math.cos(i)*Math.sin(n),F*Math.cos(i)*Math.cos(n),-F*Math.sin(i));},40);};'''
bad=[];errs=[]
def ok(n,c,x=''):
    print('✅' if c else '❌',n,x);c or bad.append(n)
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1.5,has_touch=True);g=c.new_page()
    g.on('pageerror',lambda e:errs.append(str(e)[:300]));g.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    g.route(BASE+'**',app);g.route('https://hub.test/**',api);g.add_init_script(BR);g.goto(BASE);w=g.wait_for_timeout;J=g.evaluate;T=lambda s:g.inner_text(s).replace('\n',' | ')
    w(500);ok('أول فتح','ضيف أول برج' in T('#view'),T('header'));g.screenshot(path=O+'/0.png')
    ok('إحصائية وصلت',any(s[0]=='/ping' for s in SEEN))
    # مواقع
    for s,e in [('https://www.google.com/maps/place/%D8%A8%D8%B1%D8%AC/@35.1,40.1,17z/data=!3d35.3301!4d40.1402',(35.3301,40.1402)),('geo:0,0?q=35.33,40.14(برج)',(35.33,40.14)),('https://maps.google.com/?q=35.330100,40.140200',(35.3301,40.1402)),('٣٥٫٣٣٠١، ٤٠٫١٤٠٢',(35.3301,40.1402)),("35°19'48.4\"N 40°08'24.7\"E",(35.33011,40.14019)),('geo:35.33,40.14?z=15',(35.33,40.14)),('35.3301 40.1402',(35.3301,40.1402)),('مرحبا كيفك 2024',None),('95.3301, 40.1402',None),('https://www.openstreetmap.org/?mlat=35.33&mlon=40.14#map=15/35.3/40.1',(35.33,40.14))]:
        r=J('s=>{const r=readPlace(s);return r&&r.p}',s);ok('موقع '+s[:34],(r is None)==(e is None) and (e is None or abs(r[0]-e[0])<1e-4 and abs(r[1]-e[1])<1e-4),r)
    # إضافة برج بلصق
    g.click('text=➕ ضيف أول برج');g.click("button:text-is('💾 احفظ')");ok('اسم مطلوب','اسم' in T('#pe_e'));g.fill('#pe_n','<b>شرقي</b>');g.fill('#pe_l','35.33, 40.22');g.click("button:text-is('💾 احفظ')");w(200);ok('انحفظ برج',J('DB.pts.length')==1 and 'شرقي' in T('#cmp_sel'))
    J("gotPlace('https://maps.app.goo.gl/abc')");w(200);ok('رابط مختصر',abs(J('PE.la')-35.3601)<1e-6);g.fill('#pe_n','شمالي');g.fill('#pe_m','١٥');g.click("button:text-is('💾 احفظ')");w(100);ok('ارتفاع عربي',J("DB.pts[1].m")==15)
    J("gotPlace('https://maps.app.goo.gl/bad')");w(200);ok('رابط خربان','ما قدرت' in T('#pe_e'));J('goBack()');ok('زر الرجوع بيسكر النافذة',g.is_hidden('#modal'))
    # تشغيل
    J("dshPick(DB.pts[0].id)");g.click('#cmp_go');J("GE('coarse')");w(100);ok('تنبيه الموقع التقريبي','دقيق' in T('#cmp_warn'));J("GE('')");J('G(35.33,40.15,8,false)');J('for(let i=0;i<12;i++)G(35.33,40.15,6,false)');w(200)
    f=J('dshFld()');dec=f['d'];ok('انحراف وشدة',abs(dec-5.44)<.15 and 44<f['f']<49,f);tb=J('dshT().br');ok('البرج شرق',abs(tb-90)<.2,tb)
    J('run(80,10,8)');w(4000);v=[]
    for i in range(25):v.append(J('DSH.hd'));w(100)
    ok('ثبات مع رجفة ±8',max(v)-min(v)<1.6 and abs(sum(v)/25-80-dec)<1.5,(round(max(v)-min(v),2),round(sum(v)/25,1)))
    t=time.time();J('run(170,10,8)')
    while abs(J('DSH.hd')-170-dec)>4 and time.time()-t<8:w(50)
    ok('لفة 90°',time.time()-t<2.5,round(time.time()-t,2))
    J('run(350,5,1)');w(1500);a=J('DSH.rot.cmp_rose');J('run(12,5,1)');w(1500);ok('عبور الشمال بلا لفة',abs(J('DSH.rot.cmp_rose')-a)<40)
    J('run(100,88,1)');w(2500);ok('وضع الكاميرا',J('DSH.mode')=='cam' and abs(J('DSH.hd')-100-dec)<3,(J('DSH.hd'),J('DSH.pit')));J('run(100,5,1)');w(2500);ok('رجع مسطّح',J('DSH.mode')=='top' and abs(J('DSH.hd')-100-dec)<3)
    J('run(100,5,1,80)');w(500);ok('كشف الحديد','🧲' in T('#cmp_q'),T('#cmp_q'))
    ok('المعايرة مخفية',J("!$('#cmp_cal')"));J('PR.adv=true;draw()');J("dshCalT()");g.click('#cc_b');w(300);ok('معايرة جنب حديد مرفوضة','حديد' in T('#cc_m'),T('#cc_m'));J('run(100,5,1)');w(1200);ok('انتظار بعد الحديد','⏳' in T('#cmp_q'),T('#cmp_q'));J('DSH.ironAt=0;DSH.force=0')
    J('DSH.man=[35.40,40.15];dshMoved();G(35.33,40.15,6,false)');J(f"run({(J('dshT().br')-dec)%360},5,1)");w(2500);ok('موقع خريطة قديم ما بيعطي ✅','صحّح' in T('#cmp_big') and 'بعيد' in T('#cmp_warn'),T('#cmp_big'));g.click('text=📍 استعمل الـ GPS');w(300);ok('رجع للـ GPS',J('DSH.man')is None and T('#cmp_warn')=='')
    # معايرة: حساس منحرف +9
    bn=J("dshTargets(1).find(x=>x.n==='شمالي').br");J(f'run({(bn-dec+9)%360},8,3)');w(2500);g.click('text=🗼 على برج شايفه');J("$('#cc_s').value=DSH.cl.findIndex(x=>x.n==='شمالي')");g.click('#cc_b');w(5200);ok('معايرة',abs(J('DSH.cal.o')+9)<1,J('DSH.cal.o'))
    J(f'run({(tb-dec+9)%360},8,3)');w(3000);ok('موجّه بعد المعايرة','✅' in T('#cmp_big'),J('DSH.hd'));g.click('#cmp_lk');w(6000);ok('تثبيت القراءة','✅' in T('#cmp_lkr'),T('#cmp_lkr'));ok('ميلان','الصحن' in T('#cmp_tl'),T('#cmp_tl'));g.screenshot(path=O+'/1.png',full_page=True)
    J('run(90,5,1,60)');w(600);ok('المعايرة بتوقف إذا تغيّر المجال',not J('dshCalOk()'));J('DSH.ironAt=0');g.click('#cmp_lvb');J('run(90,92,.2)');w(2000);ok('ميزان',abs(J('DSH.pit')-2)<.4,T('#lv_n'))
    J('run(90,5,1)');J("dshCalM()");w(400)
    if not REAL:J("MC.cc_mm({latlng:{lat:35.35,lng:40.15}})")
    else:g.click('#cc_mm',position={'x':180,'y':40});w(300)
    ok('معلم عالخريطة','على بُعد' in T('#cc_m'),T('#cc_m'));J('dshCalS()');ok('شمس','مسطّح' in T('#cmp_cf') or 'الشمس' in T('#cmp_cf'))
    J('PR.adv=false;savePr()')
    # الطريق
    g.click('#tabs button >> nth=1');w(1200);ok('مسكّر','مسكّر' in T('#pt_o'),T('#pt_o')[-260:]);g.screenshot(path=O+'/2.png',full_page=True);g.fill('#pt_m','6');g.fill('#pt_t','٢٥');g.click('text=💾 احفظ واحسب');w(900);ok('انحفظ الارتفاع','✅' in T('#pt_s') and J('DB.pts[0].m')==25);u=J('Math.ceil(DSH.path.up)');g.fill('#pt_m',str(6+u));g.click('text=💾 احفظ واحسب');w(900);ok('رفع الصحن بيفتح الطريق',J('DSH.path.st')=='ok',u);J('DSH.my=6;dshSave()')
    J('dshPick(DB.pts[1].id)');w(500);J('dshObAdd()');w(500)
    if not REAL:J("MC.ob_mm({latlng:{lat:35.3452,lng:40.1455}})")
    else:g.click('#ob_mm',position={'x':180,'y':140})
    g.fill('#ob_h','40');g.fill('#ob_n','بناية');g.click('text=💾 احفظ العائق');w(500);ok('عائق',J('DB.obs.length')==1 and 'بناية' in T('#pt_ob'));g.click('#pt_ob button >> nth=0');g.click('#ask_y');w(300);ok('حذف عائق',J('DB.obs.length')==0)
    g.click('#pt_pr');w(1500);ok('تحضير','✅' in T('#pt_pr'),T('#pt_pr'))
    # الأبراج
    # الخريطة
    g.click('#tabs button >> nth=2');w(900);ok('الخريطة فتحت',g.is_visible('#mp_m') and J("document.querySelectorAll('#mp_m img.leaflet-tile-loaded').length>3"));J("mpLink(DB.pts[1].id)");w(900);ok('ربط',J("DSH.sel===DB.pts[1].id") and 'مكشوف' in T('#mp_b'),T('#mp_b'));g.screenshot(path=O+'/m1.png')
    J("mpLink(DB.pts[0].id)");w(900);ok('مسكّر عالخريطة','مسكّر' in T('#mp_b') and J("[...document.querySelectorAll('#mp_m path')].some(e=>e.getAttribute('stroke')==='#dc2626')"),T('#mp_b'))
    ok('نقطتي واتجاهي',J("MP.cone&&MP.cone.style.display!=='none'&&/rotate/.test(MP.cone.style.transform)"),J("MP.cone&&MP.cone.style.transform"))
    g.click('#mp_me');w(600);ok('موقعي',J("MP.m.getZoom()>=17&&MP.m.distance(MP.m.getCenter(),DSH.pos)<3&&MP.follow"));J('mpClose()');w(200);n0=J('DB.pts.length');g.mouse.click(120,420);w(300);ok('لمسة على الخريطة','شو في هون' in T('#mp_b'),T('#mp_b'));g.screenshot(path=O+'/m2.png')
    q=J('MP.tap');g.click('text=🗼 برج رئيسي');g.fill('#pe_n','من الخريطة');g.click("#modal button:text-is('💾 احفظ')");w(400);ok('برج من الخريطة',J('DB.pts.length')==n0+1 and abs(J('DB.pts[DB.pts.length-1].la')-q[0])<1e-6 and 'من الخريطة' in T('#mp_b') and J("document.querySelectorAll('.mk').length>0"))
    g.click('text=↔️ انقله');g.mouse.click(250,300);w(200);g.click('#ask_y');w(300);ok('نقل برج',abs(J('DB.pts[DB.pts.length-1].la')-q[0])>1e-5 and J('DSH.tab')=='map');J("MP.mv=null;DB.pts.pop();save();draw()")
    J('mpClose()');g.mouse.click(120,420);w(200);g.click('text=📌 صحني هون');w(300);ok('صحني من الخريطة',J('!!DSH.man'));J('DSH.man=null;dshMoved();mpClose()');g.mouse.click(200,450);w(200);g.click('text=🌳 عائق');g.fill('#ob_h','9');g.click('text=💾 احفظ العائق');w(300);ok('عائق من الخريطة',J('DB.obs.length')==1);J('DB.obs=[];save();draw()')
    J('MP.m.setView([35.33,40.15],18)');g.click('#mp_s');w(1500);ok('قمر + تكبير بلا صور',17 in SAT and J("MP.m._base[0].options.maxNativeZoom")==17 and J("document.querySelectorAll('#mp_m img.leaflet-tile-loaded').length>3"),sorted(set(SAT)));ok('حقوق Esri','Powered by Esri' in T('#mp_at'));J('MP.m.setView([35.332,40.1525],16)');w(900);ok('أسماء المعالم','جامع الفرقان' in T('#mp_m') and 'صيدلية <i>' in T('#mp_m'),POI[:2]);g.screenshot(path=O+'/m4.png')
    SATF['off']=True;J('MP.m.setView([35.5,40.4],14)');w(1200);ok('رجع للشوارع إذا القمر وقف',J('satBad') and 'OpenStreetMap' in T('#mp_at') and 'Esri' not in T('#mp_at'));SATF['off']=False;J('satBad=false')
    # تدوير
    J('MP.m.setView([35.33,40.15],17)');J('run(90,5,1)');w(1500);g.click('#mp_n');w(1200);h=J('DSH.hd');ok('الخريطة بتدور معك',J("MP.rot==='h'") and abs(((J('MP.a')+h+540)%360)-180)<2,(J('MP.a'),h));g.screenshot(path=O+'/m5.png')
    J('mpClose()');b0=J("(()=>{const r=$('#mp').getBoundingClientRect(),e=$('#mp_z').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()");c0=J('(()=>{const c=MP.m.getCenter();return [c.lat,c.lng]})()');g.mouse.click(b0[0],b0[1]-150);w(300);q=J('MP.tap');ok('لمسة صح والخريطة مدوّرة (فوق = شرق)',q and q[1]>c0[1]+.0005 and abs(q[0]-c0[0])<.0004,(q,c0))
    g.mouse.move(b0[0],b0[1]);g.mouse.down();g.mouse.move(b0[0],b0[1]+60,steps=4);g.mouse.move(b0[0],b0[1]+120,steps=4);g.mouse.up();w(300);c1=J('(()=>{const c=MP.m.getCenter();return [c.lat,c.lng]})()');ok('سحب صح والخريطة مدوّرة',c1[1]>c0[1]+.0005 and abs(c1[0]-c0[0])<.0004,c1);J('mpClose()')
    pp=J("(()=>{const p=DB.pts[1];MP.m.setView([p.la,p.lo],16);const e=[...document.querySelectorAll('.mk')].map(x=>x.getBoundingClientRect()).sort((a,b)=>Math.hypot(a.x-195,a.y-420)-Math.hypot(b.x-195,b.y-420))[0];return [e.x+e.width/2,e.y+e.height/2]})()");g.mouse.click(pp[0],pp[1]);w(300);ok('لمس برج والخريطة مدوّرة',J('MP.sel===DB.pts[1].id'));g.click('#mp_n');w(400);ok('شمال ثابت',J("MP.rot==='n'&&MP.a===0&&!$('#mp_z').style.transform"))
    # السهم التلقائي (حساس الدوران) والمطابقة
    J("dshPick(DB.pts[0].id);GR()");J('runG(80,5,6)');w(3500);J("dshTab('aim')");w(600);ok('الشمال تلقائي',J('GY.n')>=2 and abs(J('DSH.hd')-80-dec)<2 and 'تلقائي' in T('#cmp_q'),(J('DSH.hd'),T('#cmp_q')));ok('على الخط','جامع الفرقان' in T('#cmp_on') and 'مدرسة' in T('#cmp_on') and 'صيدلية' not in T('#cmp_on'),T('#cmp_on'))
    J('runG(80,5,6,{err:40,F:1.6,dip:20})');w(4000);ok('جنب الحديد السهم ثابت',abs(J('DSH.hd')-80-dec)<2 and '🔒' in T('#cmp_q'),(J('DSH.hd'),T('#cmp_q')));J('runG(120,5,6,{err:40,F:1.6,dip:20})');w(1500);ok('لف جنب الحديد صح',abs(J('DSH.hd')-120-dec)<2);J('runG(120,5,3,{err:25})');w(3000);ok('انحراف مخفي انكشف','انحرفت' in T('#cmp_q') and g.is_visible('#cmp_rn') and abs(J('DSH.hd')-120-dec)<2,T('#cmp_q'))
    J('GY.at-=130000');w(300);ok('بيطلب تجديد','ابعد' in T('#cmp_q'),T('#cmp_q'))
    J('GR();runG(80,5,3,{err:-50,F:1.7,dip:25})');w(1500);ok('بلّش جنب حديد','🧲' in T('#cmp_q'),T('#cmp_q'));g.click('text=🗺 طابق الخريطة');w(1200);ok('وضع المطابقة',J("MP.rot==='m'&&Math.abs(MP.a+dshT().br)<.5") and 'متل اللي قدامك' in T('#mp_b') and 'جامع' in T('#mp_b'),T('#mp_b')[:200]);g.screenshot(path=O+'/m6.png')
    J(f'runG({tb-dec},5,3,{{err:-50,F:1.7,dip:25}})');w(900);g.click('text=✅ طابقت، ثبّت');w(700);ok('بعد المطابقة السهم أخضر رغم الحديد','✅ الموبايل موجّه' in T('#cmp_big') and 'مطابقة' in T('#cmp_q'),(T('#cmp_big'),T('#cmp_q')));J(f'runG({tb-dec+30},5,3,{{err:70,F:1.4,dip:5}})');w(1200);ok('وبيضل صح مع الدوران','يسار' in T('#cmp_big') and abs(J('DSH.hd')-tb-30)<1.5,T('#cmp_big'));g.screenshot(path=O+'/m7.png');J("goBack()");J("GR()");J('GY.on=false;DSH.cal=null;PR.sat=false;PR.north="n";savePr();draw()');J('run(90,5,1)');w(300);J("dshTab('map')");w(400)
    J("mpClose();goBack()");ok('رجوع من الخريطة',J("DSH.tab==='aim'&&MP===null"));J("dshTab('best')");w(300);g.click('#bs_b');w(1500);ok('أحسن برج','🏆 شمالي' in T('#bs_o'),T('#bs_o'));g.screenshot(path=O+'/3.png',full_page=True)
    kml='<?xml version="1.0"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><Placemark><name>K1</name><Point><coordinates>40.3,35.4,0</coordinates></Point></Placemark><Placemark><name>خط</name><LineString><coordinates>1,2</coordinates></LineString></Placemark></Document></kml>'
    J("t=>{fileDone('open',t)}",kml);w(300);ok('KML','1 برج جديد' in T('#modal'));g.click('#ask_y');w(200);w(300);ok('الملف طلع عالخريطة',J("DSH.tab==='map'&&document.querySelectorAll('.mk').length>=3"));g.screenshot(path=O+'/m3.png');ok('انضاف KML',J("DB.pts.some(p=>p.n==='K1'&&p.la===35.4&&p.lo===40.3)"))
    J("t=>{fileDone('open',t)}",'\ufeffالاسم;العرض;الطول;الارتفاع\n"ج;1";35,41;40,31;٢٠\nخربان;x;y;1');w(300);g.click('#ask_y');w(200);ok('CSV أوروبي عربي',J("DB.pts.some(p=>p.n==='ج;1'&&p.la===35.41&&p.m===20)"),J('DB.pts.length'))
    J("t=>{fileDone('open',t)}",'%PDF-1.4 xxx');w(200);ok('ملف غريب','❌' in T('#toast'),T('#toast'))
    # التركيب
    J('dshPick(DB.pts[1].id)');g.click('#tabs button >> nth=3');w(800);e=T('#sg_o');ok('إشارة','dBm' in e,e[:60]);g.fill('#sg_r','−61');ok('تقييم','dB' in T('#sg_o') or 'ممتاز' in T('#sg_o'));J("DSH.sg='';dshPick(DB.pts[1].id)");w(500);g.select_option('#sg_c','C5x + N5-X25');w(200);g.select_option('#sg_a','C5x + N5-X25');w(300);ok('خانة طاقة C5x',g.is_visible('#sg_p') and g.is_visible('#sg_ct'));K=J("(()=>{const T=dshT(),k=dshLink(T);return [k.dn,T.dm,k.df,k.ef]})()");ex=22+25+25-(20*math.log10(K[1]/1000)+20*math.log10(5500)+32.44)-2-K[2];ok('إشارة C5x مطابقة للحساب',abs(K[0]-ex)<=.51 and K[3]==.65,(K,ex));ok('جدول القنوات',T('#sg_o').count('قناة ')>=4 and '⭐' in T('#sg_o') and 'ميغا' in T('#sg_o'),T('#sg_o'));g.screenshot(path=O+'/c1.png',full_page=True)
    ok('حساسية من المواصفات',J("[20,40,80].map(b=>Math.round(-60-dshRate(-60,b,'ac',null).mg)).join()")=='-93,-90,-87');ok('حافة السكين',abs(J("dshDiff({w:{cl:0,F:10}})")-6.03)<.1 and J("dshDiff({w:{cl:9,F:10}})")==0 and J("dshDiff({w:{cl:-20,F:10}})")>18)
    ok('ضعيف ما بيشتغل',J("dshRate(-95,80,'ac',null).k")==-1);ok('جيل M بلا 80',J("dshChans(-50,'n').L.length")==2);ok('تشويش',J("dshRate(-60,40,'ac',-75).mg")==13)
    g.select_option('#sg_a','LiteAP AC (LAP-120)');w(300);ok('ماركتين','ماركتين' in T('#sg_o'));g.select_option('#sg_c','C5c + صحن خارجي');w(200);g.fill('#sg_cg','30');g.dispatch_event('#sg_cg','change');w(300);ok('C5c',J("dshLink(dshT()).gc")==30);g.click('text=📄 ابعت تقرير الربط');w(500);rp=J('DSH.rep');ok('تقرير','C5c' in rp and 'أنسب قناة' in rp and rp.count('maps.google.com')==2 and 'undefined' not in rp and 'NaN' not in rp,rp)
    J("dshPick(DB.pts[0].id)");w(900);ok('خسارة العائق محسوبة','خسارة' in T('#sg_o'),T('#sg_o')[:160]);J('dshBand(60)');w(300);ok('60 غيغا بلا سرعة','قناة' not in T('#sg_o'));J('dshBand(5.5);dshPick(DB.pts[1].id)');w(300);g.fill('#sg_r','-61');g.fill('#jb_n','زبون');g.click("button:text-is('💾 احفظ')");w(500);ok('سجل',J('DB.jobs[0].sg')==-61 and '✅' in T('#jb_o'),T('#jb_s')[:120]);g.screenshot(path=O+'/4.png',full_page=True);g.click('#jb_s button >> nth=0');w(300);ok('استرجاع تركيب',J("DSH.tab==='aim'&&!!DSH.man"))
    J("DSH.man=null;dshMoved()")
    # المزيد
    g.click('#tabs button >> nth=4');w(300);g.screenshot(path=O+'/5.png',full_page=True);J('doExport()');X=J('XF');J("DB={v:1,pts:[],obs:[],jobs:[]};save()");J("t=>{fileDone('open',t)}",X);w(300);g.click('#ask_y');w(300);ok('نسخة واسترجاع',J('DB.pts.length')==4 and J('DB.jobs.length')==1);J('doCsv()');ok('CSV',J("XF.startsWith('\\ufeffname,lat')"))
    g.click('text=فاتح');w(200);ok('فاتح',J('document.documentElement.dataset.t')=='light');J("dshTab('aim')");w(300);g.screenshot(path=O+'/6.png',full_page=True);J("PR.theme='dark';theme()")
    J("PR.adv=true;savePr();dshTab('path')");w(300);ok('متقدم',g.is_visible('#pt_f'));J("dshTab('job')");w(200);ok('طاقة',g.is_visible('#sg_p'));J("ptEdit(DB.pts[0].id)");ok('اتجاه بث',g.is_visible('#pe_dr'));g.fill('#pe_dr','270');g.click("#modal button:text-is('💾 احفظ')");w(200);ok('انحفظ الاتجاه',J('DB.pts[0].dr')==270)
    # وضع البرج
    J("DSH.man=null;DSH.cal=null;dshPick(DB.pts[1].id);dshTab('aim')");tb=J('dshT().br');sy=lambda:J("LOG.filter(x=>x.startsWith('say ')).map(x=>x.slice(4))");J('GR()');J(f'runG(20,5,2)');w(300);g.click('text=🎧 وضع البرج (');w(300);ok('وضع البرج فتح',g.is_visible('#tw'));w(3200);ok('الشمال التلقائي لحالو ما بيكفي','👣' in T('#tw_go') and 'ما تأكد' in T('#tw_q'),T('#tw_q'))
    g.click('#tw_go');w(2800);ok('أول مكان','2 من 2' in T('#tw_go'),T('#tw_go'));w(600);g.click('#tw_go');w(400);ok('لازم يلف نص لفة','ما لفّيت' in T('#tw_nm'),T('#tw_nm'));J('runG(200,5,2,{err:17})');w(2500);g.click('#tw_go');w(2800);ok('حديد من الجنب انكشف','فرق' in T('#tw_nm') and '🔴' in T('#tw_nm') and not J('GY.lock'),T('#tw_nm'))
    J('runG(20,5,2)');w(900);g.click('#tw_go');w(2800);J('runG(200,5,2)');w(2500);g.click('#tw_go');w(2800);ok('مكانين متفقين',J('GY.lock>0') and 'ابدأ' in T('#tw_go') and abs(J('n180(DSH.hd-200)')-dec)<1.5,(T('#tw_nm'),J('DSH.hd')));g.screenshot(path=O+'/t1.png',full_page=True)
    J('LOG.length=0');g.click('#tw_go');w(300);ok('بيستنى التركيب','ركّب' in T('#tw_b'));J('runG(200,60,2)');w(2500);ok('بالإيد ما بيبلّش',J('TW.from')>1e14);tl=J('DSH.path?DSH.path.tilt:null')
    J(f'runG({tb-dec-20},{90+tl},5,{{err:60,F:1.7,dip:25}})');w(8000);ok('يمين 20','يمين 20' in T('#tw_b') and any('يمين 20' in x for x in sy()),(T('#tw_b'),sy()));g.screenshot(path=O+'/t2.png')
    J(f'runG({tb-dec+6},{90+tl},5,{{err:60,F:1.7,dip:25}})');w(3200);J('LOG.length=0');ok('يسار 6','يسار 6' in T('#tw_b'),T('#tw_b'))
    J(f'runG({tb-dec},{90+tl-5},5,{{err:60,F:1.7,dip:25}})');w(4500);ok('بيقول وقّف أول ما يوصل',sum(x=='وقّف' for x in sy())==1 and [x for x in sy() if not x.startswith('يسار')][0]=='وقّف',sy());ok('ارفع 5','ارفع 5' in T('#tw_b') and any('الاتجاه تمام' in x for x in sy()),(T('#tw_b'),sy()[-3:]))
    J(f'runG({tb-dec},{90+tl},5,{{err:60,F:1.7,dip:25}})');w(3500);ok('قريب، شد خفيف','شد خفيف' in T('#tw_b') and 'كمّل عالإشارة' in sy()[-1] and not any('ثبّت البراغي' in x for x in sy()),T('#tw_b'));g.screenshot(path=O+'/t3.png');n1=len(sy());w(3000);ok('ما بيزعج بعد التمام',len(sy())-n1<=1)
    J('window.LK=GY.lock;GY.lock=Date.now()-601000');w(2500);ok('اتجاه قديم','قديم' in T('#tw_b') and any('جدّده' in x for x in sy()),T('#tw_b'));J('GY.lock=LK')
    J(f'runG({tb-dec},5,5)');w(2500);ok('نبّه لوضعية الموبايل','عدّل' in T('#tw_b'),T('#tw_b'));g.dispatch_event('#tw_x','pointerdown');w(300);g.dispatch_event('#tw_x','pointerup');w(1300);ok('لمسة بالغلط ما بتوقف',g.is_visible('#tw'));ok('زر الرجوع ما بيوقف',J('goBack()') and g.is_visible('#tw'));g.dispatch_event('#tw_x','pointerdown');w(1500);ok('ضغطة طويلة بتوقف',J('TW===null&&!DSH.fcam') and not J("!!$('#tw')"))
    # مرجع من صحن شغّال، جنب الحديد من البداية
    J('GR()');t2=J("dshTargets().find(x=>x.id===DB.pts[0].id).br");J(f'runG({t2-dec},88,4,{{err:-70,F:1.9,dip:30}})');w(500);J('LOG.length=0;twOpen()');w(1500);ok('بلا شمال ما بيبلّش','👣' in T('#tw_go'));J("$('#tw_r').value=DB.pts[0].id;twRef()");w(5600);ok('مرجع الصحن',J('GY.lock>0') and J('TW.step')=='go' and any('انحفظ الاتجاه' in x for x in sy()),sy());w(6000);ok('ما بيبلّش وهو لسا على صحن المرجع',J('TW.from')>1e14);J(f'runG({tb-dec-8},60,4,{{err:50,F:1.5,dip:30}})');w(1500);J(f'runG({tb-dec-8},{90+tl},4,{{err:50,F:1.5,dip:30}})');w(7500);ok('توجيه من المرجع','يمين 8' in T('#tw_b'),T('#tw_b'))
    # إشارة
    J('SG=-70;TW.sigOn=true;TW.pw="x";twSigAsk()');w(2500);ok('بيقول الإشارة',T('#tw_b')=='-70' and any(x in('70','أحسن، 70') for x in sy()),sy()[-3:]);J('SG=-58');J(f'runG({tb-dec},{90+tl},4,{{err:50,F:1.5}})');w(3500);ok('أحسن إشارة',any('أحسن، 58' in x for x in sy()),sy()[-3:]);J('SG=-66');J(f'runG({tb-dec+5},{90+tl},4,{{err:50,F:1.5}})');w(4000);ok('ارجع لأحسن مكان',any('66، ارجع يسار' in x for x in sy()) and 'الأحسن -58' in T('#tw_c'),(sy()[-3:],T('#tw_c')));J('SG=undefined');w(9500);ok('انقطاع الإشارة بيرجع للاتجاه',any('انقطعت' in x for x in sy()) and 'يسار' in T('#tw_b'),sy()[-3:]);J('SG=-60');w(4500);J('twStop()');w(300);ok('الإشارة انحطت بالحاسبة',J("DSH.sg")=='-60' and J('DSH.tab')=='job')
    J("PR.tw.v='say';VS='net'");ok('صوت بدو نت بيضل معه صفير',J('twTone()'));J("VS='ar'");ok('كلام بس',not J('twTone()'));J("PR.tw.v='both'")
    J("VS='no';twOpen()");w(300);ok('بلا صوت عربي','صفير' in T('#tw') and J('!twTalk()&&twTone()'));J("VS='ar';SG=undefined;twSigTry()");w(300);ok('خطأ وصول','❌' in T('#tw_i'));J("GR()");w(200);J("twClose();GY.on=false;DSH.sg='';DSH.cal=null");J('run(90,5,1)');w(400)
    # فحص الدقة
    J("dshPick(DB.pts[1].id);dshTab('aim');GR();DSH.on=true;DSH.acc=5");tb=J('dshT().br');J(f'runG({tb-dec+7},5,2)');w(4000);g.click('text=📝 افحص دقة');w(200);g.click('#rd_b');w(4300);r=J('rdAll()');ok('قراءة الدقة انحفظت',len(r)==1 and abs(r[0]['e']-7)<1.5 and 'بلا تأكيد' in r[0]['src'],(r,T('#rd_m') if J("!!$('#rd_m')") else ''));ok('بدها جهات','3 جهات' in T('#rd'));ok('نص المشاركة','غلط' in J('rdTx(rdAll())') and '35.' not in J('rdTx(rdAll())'),J('rdTx(rdAll())'));g.screenshot(path=O+'/rd.png');J("closeSheet();GR();GY.on=false;DSH.cal=null");J('run(90,5,1)');w(400)
    # تصفير
    n0=J('DB.pts.length');J("DSH.man=[35.3,40.1];DSH.sg='-60';dshTab('aim')");w(200);g.click('text=🔄 ابدأ من جديد');g.click('text=🔄 شغلة جديدة');w(300);ok('شغلة جديدة',J('!DSH.man&&!DSH.sg') and J('DB.pts.length')==n0 and J('DB.jobs.length')==1);J('resetSh()');g.click('text=🗑 صفّر كلشي');g.click('#ask_y');w(400);ok('تصفير كلشي',J('DB.pts.length+DB.jobs.length')==0 and 'حدده على الخريطة' in T('#view') and J('!PR.adv'));g.screenshot(path=O+'/r1.png');J('resetSh()');g.click('text=↩️ رجّع آخر شي');w(300);ok('رجوع التصفير',J('DB.pts.length')==n0 and J('DB.jobs.length')==1 and J("N.load('dbold')")=='')
    J('resetSh()');g.click('text=📒 امسح سجل');g.click('#ask_y');w(300);ok('مسح السجل بس',J('DB.jobs.length')==0 and J('DB.pts.length')==n0);J("resetUndo();PR.adv=true;PR.theme='dark';theme();dshTab('aim')")
    # التحكم
    U={'ver':'1.1','code':110,'url':'https://github.com/x.apk','sha':'1'*64,'size':2e6,'notes':'جديد'};HUB.update(pub=U,ann=[{'id':5,'t':1,'title':'أهلاً','body':'<i>نص</i>'}],off=['sun','map']);J('hub(1)');w(600);ok('شريط التحديث','متوفر 1.1' in T('#bars'));ok('جرس',T('#h_n')=='1');g.click('#h_b');ok('إعلان بلا HTML','<i>نص</i>' in T('#modal'));J('closeSheet()');ok('انقرأ',g.is_hidden('#h_n'));g.click("#bars button:text-is('حدّث الآن')");g.click('#bl_b');ok('تنزيل',J("LOG.includes('upd https://github.com/x.apk')"));J("updPct(40)");J("updDone('err','انقطع')");ok('خطأ تنزيل','انقطع' in T('#bl_e'));J('closeSheet()')
    J("dshTab('aim');dshCalS()");ok('مفتاح إيقاف','🛠' in T('#cmp_cf'))
    J("PR.later=Date.now();bars()");ok('لاحقاً',T('#bars').strip()=='')
    HUB.update(min=110);J('hub(1)');w(500);ok('إجباري',g.is_visible('#block') and '1.1' in T('#block'));g.screenshot(path=O+'/7.png');J("updDone('err','x');updDone('err','x')");g.click('text=كمّل شغلك هلق');ok('مخرج إذا التنزيل ما زبط',g.is_hidden('#block') and 'قديمة' in T('#bars'))
    NET['on']=False;g.reload();w(900);ok('إجباري بلا نت ما بيوقف الشغل',g.is_hidden('#block') and 'قديمة' in T('#bars'));ok('البيانات باقية',J('DB.pts.length')==4)
    NET['on']=True;HUB.update(min=0,pub=None,off=[]);J('hub(1)');w(500);J("logErr('x 35.330123',''); flush()");w(300);ok('عطل بلا إحداثيات',any(s[0]=='/crash' and '35.33' not in s[1] for s in SEEN))
    J("dshTab('more')");[J('devTap()') for _ in range(7)];g.fill('#dv_k','k');g.click("button:text-is('دخول')");w(600);ok('مطوّر','مطوّر' in T('#view') and J("DEV")=='T')
    J("localStorage.setItem('n_db','{خربان')");g.reload();w(600);ok('ملف معطوب ما بيضيع',J("localStorage.getItem('n_dbbad')")=='{خربان')
    J("DB.pts=[{id:'aaaa1',n:'برج باسم طويل كتير كتير كتير لنشوف',k:'t',la:35.33,lo:40.2}];save();draw()");g.set_viewport_size({'width':340,'height':700})
    for t in ['aim','path','map','best','job','more']:J(f"dshTab('{t}')");w(400);ok('عرض 340 '+t,J('document.documentElement.scrollWidth')<=340)
    ok('بلا أخطاء',not errs,errs[:4]);b.close()
print('فشل:',bad) if bad else print('كل الفحوص نجحت');sys.exit(1 if bad else 0)
