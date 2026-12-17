(function(){
var URL_="https://ijhiqaqgzufohpilyqak.supabase.co",KEY="sb_publishable_2L98Tz6IP__CDmXQAbrf6g_xCUBv4h3";
var VAPID="BLzY_ifpUQOSUg9Dpe0xS85sbc8qUeW-DyNMgbOuRXAM2ViDWT3HWEm_ls6a5B04M5VA3WSEmh2kwsRzXrekk30";
var DOMAIN="users.meshal-cafes.com";
var SB=window.SB=window.supabase.createClient(URL_,KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:"mc-auth"}});
var ME=null,CAFES=[],CUR=null,BLANK=null;
var root=document.getElementById("root"),bar=document.getElementById("shbar"),app=document.getElementById("app");
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function bt(t,c,f){var b=el("button","eb"+(c?" "+c:""),t);b.type="button";b.onclick=f;return b}
function toast(t){var e=document.getElementById("toast");e.textContent=t;e.style.display="block";clearTimeout(e._t);e._t=setTimeout(function(){e.style.display="none"},2800)}
function q(name){var m=new RegExp("[?&]"+name+"=([^&#]*)").exec(location.search);return m?decodeURIComponent(m[1]):null}
function fn(body){return SB.functions.invoke("users",{body:body}).then(function(r){
  if(r.error){return (r.error.context&&r.error.context.json?r.error.context.json():Promise.resolve({error:"network"})).then(function(j){throw j})}return r.data})}
var ERR={bad_username:"اسم المستخدم: حروف إنجليزية صغيرة وأرقام فقط، من 3 إلى 20",short_pin:"الرقم السري لازم 6 خانات على الأقل",username_taken:"اسم المستخدم مستخدم من قبل",admin_exists:"فيه حساب مدير من قبل",forbidden:"ما عندك صلاحية",network:"تأكد من النت"};
function errMsg(e){return ERR[e&&e.error]||"صار خطأ، جرّب مرة ثانية"}
function digits(s){return String(s||"").replace(/[٠-٩]/g,function(c){return "٠١٢٣٤٥٦٧٨٩".indexOf(c)}).trim()}

// branding for home-screen icon/name
function brand(name){
 document.title=name;var m=document.querySelector('meta[name="apple-mobile-web-app-title"]');if(m)m.setAttribute("content",name);
 try{var c=document.createElement("canvas");c.width=c.height=180;var x=c.getContext("2d");x.fillStyle="#0B1B1F";x.fillRect(0,0,180,180);
  x.fillStyle="#E39A4C";x.beginPath();x.arc(90,90,70,0,Math.PI*2);x.fill();x.fillStyle="#1B1206";x.font="700 78px 'IBM Plex Sans Arabic',sans-serif";x.textAlign="center";x.textBaseline="middle";
  x.fillText((name||"م").trim().charAt(0),90,78);var l=document.querySelector('link[rel="apple-touch-icon"]');if(l)l.href=c.toDataURL("image/png")}catch(e){}
}

function clearAll(){bar.textContent="";app.textContent="";root.textContent="";document.body.classList.remove("editing")}

// ---------- auth screens ----------
function authScreen(boot){
 clearAll();brand("مشعل · التشغيل");var w=el("div","auth");var lg=el("div","logo","م");w.appendChild(lg);
 w.appendChild(el("h1",null,boot?"إنشاء حساب المدير":"تسجيل الدخول"));
 w.appendChild(el("p",null,boot?"أول مرة: سوّ حسابك أنت كمدير. هذي الخطوة تظهر مرة وحدة بس.":"مشعل عسيري · الاستشارات التشغيلية"));
 var dn=null;if(boot){dn=el("input");dn.placeholder="اسمك (يظهر في السجلات)";w.appendChild(dn)}
 var u=el("input");u.placeholder="اسم المستخدم";u.autocapitalize="none";u.autocomplete="username";u.setAttribute("autocorrect","off");u.dir="ltr";w.appendChild(u);
 var p=el("input");p.type="password";p.placeholder="الرقم السري";p.autocomplete=boot?"new-password":"current-password";p.inputMode="numeric";p.dir="ltr";w.appendChild(p);
 var er=el("div","err");
 var go=bt(boot?"إنشاء الحساب":"دخول","p",function(){
  var un=u.value.trim().toLowerCase(),pin=digits(p.value);if(!un||!pin){er.textContent="اكتب اسم المستخدم والرقم السري";return}
  go.disabled=true;er.textContent="";
  var pr=boot?fn({action:"bootstrap",username:un,pin:pin,display_name:dn.value.trim()}).then(function(){return null}):Promise.resolve();
  pr.then(function(){return SB.auth.signInWithPassword({email:un+"@"+DOMAIN,password:pin})}).then(function(r){
   if(r.error)throw {error:"login"};start()}).catch(function(e){go.disabled=false;er.textContent=e&&e.error==="login"?"اسم المستخدم أو الرقم السري غلط":errMsg(e)});
 });
 w.appendChild(go);w.appendChild(er);p.onkeydown=function(e){if(e.key==="Enter")go.click()};root.appendChild(w);
}

// ---------- start ----------
function start(){
 clearAll();root.appendChild(el("div","loading","يحمّل..."));
 SB.auth.getSession().then(function(r){
  var s=r.data&&r.data.session;
  if(!s)return fn({action:"has_admin"}).then(function(x){authScreen(!x.has_admin)},function(){authScreen(false)});
  return SB.from("members").select("*").eq("user_id",s.user.id).maybeSingle().then(function(m){
   if(m.error)throw m.error;
   if(!m.data){clearAll();var w=el("div","auth");w.appendChild(el("h1",null,"حسابك غير مفعّل"));w.appendChild(el("p",null,"كلّم مشعل يفعّل حسابك."));w.appendChild(bt("خروج","",logout));root.appendChild(w);return}
   ME=m.data;
   if(ME.role==="admin")return loadCafes();
   return SB.from("cafes").select("*").eq("id",ME.cafe_id).maybeSingle().then(function(c){if(c.error||!c.data)throw c.error||"nocafe";CUR=c.data;brand(CUR.name);open()});
  });
 }).catch(function(){clearAll();var w=el("div","auth");w.appendChild(el("h1",null,"ما قدرنا نتصل"));w.appendChild(el("p",null,"تأكد من النت وجرّب مرة ثانية."));w.appendChild(bt("إعادة المحاولة","p",start));root.appendChild(w)});
}
function logout(){SB.auth.signOut().then(function(){ME=null;CUR=null;start()},function(){start()})}

function loadCafes(id){
 return SB.from("cafes").select("id,name,updated_at").order("name").then(function(r){
  if(r.error)throw r.error;CAFES=r.data||[];brand("مشعل · التشغيل");
  if(!CAFES.length){root.textContent="";adminBar();newCafeSheet(true);return}
  var want=id||q("c")||localStorage.getItem("mc-last");if(!CAFES.some(function(c){return c.id===want}))want=CAFES[0].id;
  return pick(want);
 });
}
function pick(id){
 app.textContent="";app.appendChild(el("div","loading","يحمّل..."));
 return SB.from("cafes").select("*").eq("id",id).single().then(function(r){if(r.error)throw r.error;CUR=r.data;try{localStorage.setItem("mc-last",id)}catch(e){}open()});
}

// ---------- toolbars ----------
function adminBar(){
 bar.textContent="";var sel=el("select");CAFES.forEach(function(c){var o=el("option",null,c.name);o.value=c.id;if(CUR&&c.id===CUR.id)o.selected=true;sel.appendChild(o)});
 sel.onchange=function(){pick(sel.value)};if(CAFES.length)bar.appendChild(sel);
 bar.appendChild(bt("+ مقهى","",function(){newCafeSheet(false)}));
 if(CUR){bar.appendChild(bt("👥 الحسابات","",usersSheet));bar.appendChild(bt("💾 النسخ","",backupSheet))}
 bar.appendChild(bt("⚙︎","",settingsSheet));
}
function userBar(){
 bar.textContent="";bar.appendChild(el("div","who",(ME.display_name||ME.username)+(ME.role==="owner"?" · مالك المقهى":" · موظف")));
 bar.appendChild(bt("⚙︎","",settingsSheet));
}

// ---------- open café ----------
var CCH=null;
function watchCafe(){
 if(CCH){try{SB.removeChannel(CCH)}catch(e){}CCH=null}
 if(!CUR||ME.role==="staff")return;
 CCH=SB.channel("cafe-"+CUR.id+"-"+Date.now()).on("postgres_changes",{event:"UPDATE",schema:"public",table:"cafes",filter:"id=eq."+CUR.id},function(){
  SB.from("cafes").select("*").eq("id",CUR.id).single().then(function(r){if(r.error||!r.data)return;
   if(JSON.stringify(r.data.data)===JSON.stringify(CUR.data))return;CUR=r.data;if(window.__cafeSetData)window.__cafeSetData(CUR.data)})}).subscribe();
}
function open(){
 root.textContent="";
 watchCafe();
 window.__invRerender=function(){if(ME.role==="staff")staffView();else if(window.__cafeIsEditing&&window.__cafeIsEditing())return;else if(window.__cafeRender)window.__cafeRender()};
 window.INV.load(CUR.id);
 if(ME.role==="admin")adminBar();else userBar();
 if(ME.role==="staff"){staffView();return}
 var d=CUR.data&&Object.keys(CUR.data).length?CUR.data:JSON.parse(JSON.stringify(BLANK));if(!d.cafe)d.cafe=CUR.name;
 var tab=(location.hash||"").replace("#","")||"home";
 window.startCafeApp({data:d,role:ME.role,tab:tab,save:function(W){
  return SB.from("cafes").update({data:W,name:W.cafe||CUR.name,updated_at:new Date().toISOString()}).eq("id",CUR.id).select("id,name").single().then(function(r){if(r.error)throw r.error;CUR.data=W;
   if(r.data.name!==CUR.name){CUR.name=r.data.name;CAFES.forEach(function(c){if(c.id===CUR.id)c.name=CUR.name});adminBar()}})}});
}
function staffView(){
 app.textContent="";var h=el("div","staffhd");var br=el("div","top");var b=el("div","brand");b.appendChild(el("b",null,"مشعل عسيري"));b.appendChild(el("span",null,"الاستشارات التشغيلية"));br.appendChild(b);br.appendChild(el("div","tag","المستودع"));h.appendChild(br);
 h.appendChild(el("h1",null,CUR.name));h.appendChild(el("div","sub","أهلاً "+(ME.display_name||ME.username)));app.appendChild(h);
 window.INV.card(app,{role:"staff"});
}

// ---------- sheets ----------
function sheet(title){var s=el("div","sheet");var i=el("div","in");var hd=el("div","hd");hd.appendChild(el("h2",null,title));hd.appendChild(bt("إغلاق","",function(){s.remove()}));i.appendChild(hd);s.appendChild(i);document.body.appendChild(s);return {s:s,i:i}}
function field(label,ph,type){var w=el("div","fld");w.appendChild(el("label",null,label));var i=el("input");if(ph)i.placeholder=ph;if(type)i.type=type;w.appendChild(i);return {w:w,i:i}}

function newCafeSheet(first){
 var sh=sheet(first?"أضف أول مقهى":"مقهى جديد");var c=el("div","card");
 var nm=field("اسم المقهى","مثلاً: قلة");var id=field("رمز إنجليزي قصير (يظهر في الرابط)","qulah");id.i.dir="ltr";id.i.autocapitalize="none";
 var st=field("تاريخ بداية الاشتراك",null,"date");st.i.value=new Date().toISOString().slice(0,10);
 c.appendChild(nm.w);c.appendChild(id.w);c.appendChild(st.w);
 var ok=bt("إضافة","p",function(){var n=nm.i.value.trim(),k=id.i.value.trim().toLowerCase();
  if(!n||!/^[a-z0-9-]{2,30}$/.test(k)){toast("اكتب الاسم ورمز إنجليزي (حروف صغيرة وأرقام)");return}
  var d=JSON.parse(JSON.stringify(BLANK));d.cafe=n;d.start=st.i.value;var r=new Date(st.i.value);r.setMonth(r.getMonth()+1);d.renew=r.toISOString().slice(0,10);
  ok.disabled=true;SB.from("cafes").insert({id:k,name:n,data:d}).then(function(x){if(x.error)throw x.error;sh.s.remove();toast("انضاف المقهى ✓");loadCafes(k)}).catch(function(e){ok.disabled=false;toast(/duplicate/.test(String(e&&e.message))?"الرمز مستخدم، اختر غيره":"ما انضاف، جرّب مرة ثانية")})});
 c.appendChild(ok);sh.i.appendChild(c);
}

function usersSheet(){
 var sh=sheet("حسابات "+CUR.name);var list=el("div","card");list.appendChild(el("h2",null,"الحسابات"));var body=el("div",null);list.appendChild(body);sh.i.appendChild(list);
 function refresh(){body.textContent="";body.appendChild(el("div","empty","يحمّل..."));
  fn({action:"list",cafe_id:CUR.id}).then(function(r){body.textContent="";if(!r.members.length)body.appendChild(el("div","empty","ما فيه حسابات للحين"));
   r.members.forEach(function(m){var row=el("div","mrow");var a=el("div");a.appendChild(el("b",null,m.display_name||m.username));a.appendChild(el("span",null,m.username+" · "+(m.role==="owner"?"مالك (مشاهدة)":"موظف (مخزون وهدر)")));row.appendChild(a);
    var bs=el("div");bs.appendChild(bt("رقم سري جديد","",function(){var p=digits(prompt("الرقم السري الجديد لـ "+(m.display_name||m.username)+" (6 خانات على الأقل)"));if(!p)return;fn({action:"reset_pin",user_id:m.user_id,pin:p}).then(function(){toast("تغيّر ✓")},function(e){toast(errMsg(e))})}));
    bs.appendChild(bt("حذف","x",function(){if(!confirm("تحذف حساب "+(m.display_name||m.username)+"؟ ما يقدر يدخل بعدها."))return;fn({action:"delete",user_id:m.user_id}).then(function(){toast("انحذف");refresh()},function(e){toast(errMsg(e))})}));
    row.appendChild(bs);body.appendChild(row)})},function(e){body.textContent="";body.appendChild(el("div","empty",errMsg(e)))})}
 refresh();
 var c=el("div","card");c.appendChild(el("h2",null,"حساب جديد"));
 var dn=field("الاسم","مثلاً: أحمد");var un=field("اسم المستخدم (إنجليزي صغير)","ahmed.qulah");un.i.dir="ltr";un.i.autocapitalize="none";var pn=field("الرقم السري (6 خانات على الأقل)","");pn.i.inputMode="numeric";pn.i.dir="ltr";
 var rw=el("div","fld");rw.appendChild(el("label",null,"نوع الحساب"));var rs=el("select");[["staff","موظف: المخزون والهدر بس"],["owner","مالك: مشاهدة بس"]].forEach(function(o){var op=el("option",null,o[1]);op.value=o[0];rs.appendChild(op)});rw.appendChild(rs);
 [dn,un,pn].forEach(function(f){c.appendChild(f.w)});c.appendChild(rw);
 var ok=bt("إنشاء الحساب","p",function(){ok.disabled=true;var pin=digits(pn.i.value),u=un.i.value.trim().toLowerCase();
  fn({action:"create",cafe_id:CUR.id,display_name:dn.i.value.trim(),username:u,pin:pin,role:rs.value}).then(function(){ok.disabled=false;
   var msg="رابط التطبيق: "+location.origin+location.pathname+"\nاسم المستخدم: "+u+"\nالرقم السري: "+pin;
   toast("انضاف ✓");dn.i.value="";un.i.value="";pn.i.value="";refresh();
   var share=el("div","invact");share.appendChild(el("div",null,"أرسل له بيانات الدخول:"));var pre=el("div","sub");pre.style.whiteSpace="pre-line";pre.textContent=msg;share.appendChild(pre);
   var wa=el("a","eb p","أرسلها واتساب");wa.href="https://wa.me/?text="+encodeURIComponent(msg);wa.target="_blank";wa.rel="noopener";wa.style.display="inline-block";wa.style.textDecoration="none";share.appendChild(wa);c.appendChild(share);
  },function(e){ok.disabled=false;toast(errMsg(e))})});
 c.appendChild(ok);sh.i.appendChild(c);
}

function settingsSheet(){
 var sh=sheet("الإعدادات");var c=el("div","card");c.appendChild(el("h2",null,(ME.display_name||ME.username)));c.appendChild(el("div","sub","اسم المستخدم: "+ME.username));
 var np=field("رقم سري جديد (6 خانات على الأقل)","");np.i.inputMode="numeric";np.i.dir="ltr";c.appendChild(np.w);
 c.appendChild(bt("تغيير الرقم السري","",function(){var p=digits(np.i.value);if(p.length<6){toast("6 خانات على الأقل");return}SB.auth.updateUser({password:p}).then(function(r){if(r.error)throw r.error;np.i.value="";toast("تغيّر ✓")}).catch(function(){toast("ما تغيّر، جرّب مرة ثانية")})}));
 sh.i.appendChild(c);
 if(ME.role==="admin"){var c2=el("div","card");c2.appendChild(el("h2",null,"الإشعارات"));
  var st=el("div","sub");c2.appendChild(st);
  function upd(){if(!("serviceWorker" in navigator)||!("PushManager" in window)){st.textContent=isIOS()&&!standalone()?"على الآيفون: أضف التطبيق للشاشة الرئيسية أول (مشاركة ← إضافة إلى الشاشة الرئيسية) وافتحه من الأيقونة، بعدها فعّل الإشعارات.":"هالمتصفح ما يدعم الإشعارات.";return false}
   st.textContent=Notification.permission==="granted"?"مفعّلة على هذا الجهاز ✓":"غير مفعّلة على هذا الجهاز";return true}
  if(upd()){c2.appendChild(bt("تفعيل الإشعارات على هذا الجهاز","p",function(){enablePush().then(function(){upd();toast("تفعّلت ✓")},function(e){toast(e&&e.msg||"ما تفعّلت")})}));
   c2.appendChild(bt("إرسال إشعار تجربة","",function(){fn({action:"test_push"}).then(function(r){toast(r.sent?"انرسل ✓":"فعّل الإشعارات أول")},function(e){toast(errMsg(e))})}))}
  sh.i.appendChild(c2)}
 var c3=el("div","card");c3.appendChild(bt("تسجيل الخروج","x",function(){sh.s.remove();logout()}));sh.i.appendChild(c3);
}

function safeName(t){return String(t||"").replace(/[^\p{L}\p{N} ._-]/gu," ").replace(/\s+/g," ").trim()||"cafe"}
function stamp(){var d=new Date();function z(x){return String(x).padStart(2,"0")}return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())+" "+z(d.getHours())+z(d.getMinutes())}
function exportCafe(btn){
 btn.disabled=true;var id=CUR.id;
 Promise.all([SB.from("cafes").select("*").eq("id",id).single(),SB.from("inv_items").select("*").eq("cafe_id",id).order("sort").order("name"),SB.from("inv_moves").select("*").eq("cafe_id",id).order("created_at",{ascending:false}).limit(1000)])
 .then(function(r){r.forEach(function(x){if(x.error)throw x.error});
  var out={app:"meshal-cafes",v:1,cafe_id:id,name:r[0].data.name,exported_at:new Date().toISOString(),data:r[0].data.data,items:(r[1].data||[]).map(function(i){delete i.low_notified;return i}),moves:r[2].data||[]};
  var nm=safeName(r[0].data.name)+" نسخة "+stamp()+".json";var blob=new Blob([JSON.stringify(out,null,1)],{type:"application/json"});
  var file=null;try{file=new File([blob],nm,{type:"application/json"})}catch(e){}
  btn.disabled=false;
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){return navigator.share({files:[file],title:nm}).then(function(){toast("تم ✓")},function(){})}
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=nm;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000);toast("تنزّل الملف ✓");
 }).catch(function(){btn.disabled=false;toast("ما تم التصدير، تأكد من النت")});
}
function restore(data,items,label){
 if(!confirm("ترجع "+CUR.name+" إلى "+label+"؟\nكل الأرقام والمخزون الحالي بيتبدل بأرقام النسخة. سجل الحركات يبقى زي ما هو."))return Promise.resolve(false);
 return SB.rpc("restore_cafe",{p_cafe:CUR.id,p_data:data,p_items:items}).then(function(r){if(r.error)throw r.error;toast("رجعت النسخة ✓");document.querySelectorAll(".sheet").forEach(function(x){x.remove()});return loadCafes(CUR.id)}).catch(function(){toast("ما رجعت النسخة، جرّب مرة ثانية")});
}
function backupSheet(){
 var sh=sheet("النسخ الاحتياطية · "+CUR.name);
 var c=el("div","card");c.appendChild(el("h2",null,"تصدير نسخة لجوالك"));
 c.appendChild(el("div","sub","ينزل ملف فيه كل أرقام المقهى والمخزون. على الآيفون اختر «حفظ في الملفات» واحفظه في مجلد المقهى."));
 var eb=bt("تصدير نسخة الحين","p",function(){exportCafe(eb)});c.appendChild(eb);sh.i.appendChild(c);
 var c2=el("div","card");c2.appendChild(el("h2",null,"استرجاع من ملف"));c2.appendChild(el("div","sub","اختر ملف نسخة صدّرته قبل لنفس المقهى."));
 var fi=el("input");fi.type="file";fi.accept=".json,application/json";fi.style.display="none";
 fi.onchange=function(){var f=fi.files&&fi.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){var j=null;try{j=JSON.parse(rd.result)}catch(e){}
  if(!j||j.app!=="meshal-cafes"||!j.data){toast("الملف مو نسخة من التطبيق");return}
  if(j.cafe_id!==CUR.id){toast("هذا الملف لمقهى ثاني ("+(j.name||j.cafe_id)+")");return}
  restore(j.data,j.items||[],"نسخة "+String(j.exported_at||"").slice(0,10))};rd.readAsText(f);fi.value=""};
 c2.appendChild(fi);c2.appendChild(bt("اختر الملف","",function(){fi.click()}));sh.i.appendChild(c2);
 var c3=el("div","card");c3.appendChild(el("h2",null,"النسخ اليومية التلقائية"));c3.appendChild(el("div","sub","تنحفظ كل ليلة الساعة 3 الفجر، آخر 30 يوم."));var body=el("div",null,"يحمّل...");c3.appendChild(body);sh.i.appendChild(c3);
 SB.from("backups").select("id,day,created_at").eq("cafe_id",CUR.id).order("day",{ascending:false}).then(function(r){body.textContent="";
  if(r.error||!r.data.length){body.appendChild(el("div","empty","ما فيه نسخ للحين"));return}
  r.data.forEach(function(b){var row=el("div","bk");var a=el("div");a.appendChild(el("b",null,new Date(b.day+"T12:00:00").toLocaleDateString("ar-SA-u-ca-gregory-nu-latn",{weekday:"long",day:"numeric",month:"long"})));
   a.appendChild(el("span",null,"انحفظت "+new Date(b.created_at).toLocaleTimeString("ar-SA-u-nu-latn",{hour:"numeric",minute:"2-digit"})));row.appendChild(a);
   row.appendChild(bt("استرجاع","",function(){SB.from("backups").select("data,items").eq("id",b.id).single().then(function(x){if(x.error)throw x.error;return restore(x.data.data,x.data.items,"نسخة "+b.day)}).catch(function(){toast("ما قدرنا نجيب النسخة")})}));body.appendChild(row)})});
}
function isIOS(){return /iPhone|iPad|iPod/.test(navigator.userAgent)}
function standalone(){return window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}
function b64u(s){var p="=".repeat((4-s.length%4)%4);var b=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));var a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function enablePush(){
 return Notification.requestPermission().then(function(p){if(p!=="granted")throw {msg:"لازم تسمح بالإشعارات"};return navigator.serviceWorker.ready})
 .then(function(reg){return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID)})})})
 .then(function(sub){var j=sub.toJSON();return SB.from("push_subs").upsert({endpoint:j.endpoint,user_id:ME.user_id,sub:j}).then(function(r){if(r.error)throw {msg:"ما انحفظ الاشتراك"}})});
}

if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(function(){});
fetch("blank.json").then(function(r){return r.json()}).then(function(b){BLANK=b}).catch(function(){BLANK={}}).then(start);
SB.auth.onAuthStateChange(function(ev){if(ev==="SIGNED_OUT"&&ME){ME=null;start()}});
})();
