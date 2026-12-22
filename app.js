(function(){var IC={print:'<path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2M8 14h8v6H8z"/>',cal:'<path d="M5 6h14v14H5zM5 10.5h14M9 3.5V8M15 3.5V8"/>',pen:'<path d="M4 20l1-4L16.5 4.5l3 3L8 19z"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M3 19c0-3.3 2.7-5.500 6-5.500s6 2.200 6 5.500M16 5a3.500 3.500 0 0 1 0 6.500M18 14c2 .8 3 2.600 3 5"/>',save:'<path d="M12 4v10M8 10.500l4 4 4-4M4 16v4h16v-4"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
window.icon=function(k){var e=document.createElement("span");e.className="ic";e.setAttribute("aria-hidden","true");e.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';return e}})();
window.startCafeApp=function(CTX){
var D=CTX.data,W=null,EDIT=false,artifactNs=CTX.role==="admin"?{}:null,TAB=CTX.tab||"home";
var TABS=[["home","الرئيسية"],["cost","التكاليف"],["sales","المبيعات"],["waste","الهدر والمخزون"],["quality","الجودة والتدريب"],["shifts","الشفتات"],["sop","دليل التشغيل"],["inspect","التفتيش"],["visits","الزيارات"],["todo","التوصيات"],["reports","التقارير"]];
var DAYS=["السبت","الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"];
var VCHK=["نظافة البار","الوصفات موزونة","تواريخ الانتهاء سليمة","المخزن مرتب","قوائم الفتح والإغلاق معبّاة","الفريق ملتزم بالزي","وقت التقديم مقبول","ما فيه هدر ظاهر"];
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function n(v,dg){if(v==null||v===""||isNaN(v))return "—";return Number(v).toLocaleString("en-US",{maximumFractionDigits:dg==null?1:dg})}
function pc(v){return v==null||isNaN(v)?"—":Math.round(v*100)+"%"}
function today(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function pd(s){var p=(s||"").split("-");return new Date(+p[0],+p[1]-1,+(p[2]||1))}
function ds(s){return s?pd(s).toLocaleDateString("ar-SA-u-ca-gregory-nu-latn",{day:"numeric",month:"short"}):""}
function dl(s){return s?pd(s).toLocaleDateString("ar-SA-u-ca-gregory-nu-latn",{day:"numeric",month:"long",year:"numeric"}):""}
function mname(k){return pd(k+"-01").toLocaleDateString("ar-SA-u-ca-gregory-nu-latn",{month:"long",year:"numeric"})}
function toast(t){var e=document.getElementById("toast");e.textContent=t;e.style.display="block";clearTimeout(e._t);e._t=setTimeout(function(){e.style.display="none"},2500)}
function card(title,small){var c=el("div","card");if(title){var h=el("h2",null,title);if(small)h.appendChild(el("small",null,small));c.appendChild(h)}return c}
function inp(o,k,label,type){var w=el("div","fld");if(label)w.appendChild(el("label",null,label));var i=el(type==="area"?"textarea":"input");if(type&&type!=="area"&&type!=="num")i.type=type;if(type==="num"){i.inputMode="decimal"}i.value=o[k]==null?"":o[k];i.oninput=function(){o[k]=type==="num"?(i.value===""?null:Number(i.value)):i.value};if(type==="num")i.onchange=function(){render()};w.appendChild(i);return w}
function btn(t,cls,fn){var b=el("button","eb"+(cls?" "+cls:""),t);b.type="button";b.onclick=fn;return b}
function del(arr,it){return btn("حذف","x",function(){arr.splice(arr.indexOf(it),1);render()})}
function empty(t){return el("div","empty",t)}
function row(a,b,cls){var r=el("div","li"+(cls?" "+cls:""));r.appendChild(el("span","dt",a));var s=el("span",null);if(typeof b==="string")s.textContent=b;else s.appendChild(b);r.appendChild(s);return r}

function ibtn(k,t,c,f){var b=btn("",c,f);b.appendChild(icon(k));b.appendChild(document.createTextNode(t));return b}
function gauge(s,base){var v=Math.max(0,Math.min(100,s||0)),e=el("div","gauge "+(v>=75?"g":v>=50?"y":"r"));var i=el("i");i.style.width=v+"%";e.appendChild(i);
 if(base!=null){var b=Math.max(0,Math.min(100,base));if(b<v){var o=el("i","gb");o.style.width=b+"%";e.appendChild(o)}var t=el("u");t.style.right=b+"%";e.appendChild(t);var l=el("span",null,"يوم التشخيص "+n(base));l.style.right=Math.max(16,Math.min(84,b))+"%";e.appendChild(l)}return e}
// calculations
function unitCost(d,name){var m=d.materials.filter(function(x){return x.n===name})[0];return m&&m.q?m.p/m.q:null}
function recipeCost(d,r){var c=0,ok=true;(r.items||[]).forEach(function(it){var u=unitCost(d,it.m);if(u==null)ok=false;else c+=u*(it.q||0)});return ok&&r.items&&r.items.length?c:null}
function netPrice(d,p){return d.vat?p/(1+d.vatRate):p}
function recipeStats(d,r){var c=recipeCost(d,r);if(c==null||!r.price)return {c:c};var np=netPrice(d,r.price);var p=c/np;return {c:c,p:p,profit:np-c,st:p<0.25?["ممتاز","g"]:p<=0.35?["مقبول","y"]:["يحتاج تعديل","r"],sug:p>d.target?Math.ceil(c/d.target*(d.vat?1+d.vatRate:1)):null}}
function avgPct(d){var a=[];d.recipes.forEach(function(r){var s=recipeStats(d,r);if(s.p!=null)a.push(s.p)});return a.length?a.reduce(function(x,y){return x+y},0)/a.length:null}
function sortedSales(d){return d.sales.slice().sort(function(a,b){return a.d<b.d?-1:1})}
function last7(d){var s=sortedSales(d).slice(-7);if(!s.length)return {};var a=0,o=0;s.forEach(function(x){a+=x.a||0;o+=x.o||0});return {avg:a/s.length,ticket:o?a/o:null}}
function latestLog(d){var s=sortedSales(d);return s.length?s[s.length-1]:null}
function wkStart(ds0){var x=pd(ds0);var back=(x.getDay()+1)%7;x.setDate(x.getDate()-back);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")}
function wasteWeeks(d){var w={};d.sales.forEach(function(x){if(x.w==null||x.w==="")return;var k=wkStart(x.d);w[k]=(w[k]||0)+(+x.w||0)});(d.waste||[]).forEach(function(x){var k=wkStart(x.w);w[k]=(w[k]||0)+(+x.v||0)});return w}
function addD(ds0,n0){var x=pd(ds0);x.setDate(x.getDate()+n0);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")}
var CALM=null,CALSEL=null,SHOWWEEKS=false;var DSH=["سبت","أحد","اثنين","ثلاثاء","أربعاء","خميس","جمعة"];
function lastWaste(d){var w=d.waste.slice().sort(function(a,b){return a.w<b.w?1:-1})[0];return w?w.v:null}
function vScore(v){return (v.chk||[]).filter(function(x){return x===1}).length}
function cmp(now,base,good){var w=el("div","c");if(now==null||base==null||!base||now===base){w.className="c empty";w.textContent="البداية: "+(base==null?"—":n(base));return w}var up=now>base;var ok=(now-base)*good>0;w.className="c "+(ok?"up":"down");w.appendChild(el("span",null,(up?"▲ ":"▼ ")+Math.round(Math.abs(now-base)/base*100)+"%"));w.appendChild(el("em",null,"البداية "+n(base)));return w}
function ring(s){var r=el("div","ring");var col=s>=75?"var(--ok)":s>=50?"var(--mid)":"var(--bad)";var C=2*Math.PI*46;r.innerHTML='<svg width="112" height="112"><circle cx="56" cy="56" r="46" fill="none" stroke="#E3EBE8" stroke-width="10"/><circle cx="56" cy="56" r="46" fill="none" stroke="'+col+'" stroke-width="10" stroke-linecap="round" stroke-dasharray="'+(C*(s||0)/100)+' '+C+'"/></svg>';var v=el("div","v");v.appendChild(el("b",null,String(s==null?"—":s)));v.appendChild(el("span",null,"من 100"));r.appendChild(v);return r}
function bars(points,label){var w=el("div","bars");var mx=Math.max.apply(null,points.map(function(p){return p.v||0}).concat([1]));points.forEach(function(p){var c=el("div","bc");var b=el("i");b.style.height=Math.max(2,Math.round((p.v||0)/mx*76))+"%";b.title=n(p.v);c.appendChild(el("span","bv",n(p.v,0)));c.appendChild(b);c.appendChild(el("span","bl",p.l));w.appendChild(c)});return w}
function weekSummary(d){var t=new Date();var from=new Date(t.getTime()-6*864e5);var fk=from.getFullYear()+"-"+String(from.getMonth()+1).padStart(2,"0")+"-"+String(from.getDate()).padStart(2,"0");
 function inW(x){return x&&x>=fk}var L=[];
 var vs=d.visits.filter(function(v){return inW(v.d)});if(vs.length)L.push(["الزيارات",vs.length+" زيارة"+(vs.length?" · متوسط الفحص "+n(vs.reduce(function(a,v){return a+vScore(v)},0)/vs.length)+" من 8":"")]);
 var dn=d.done.filter(function(x){return inW(x.d)});dn.forEach(function(x){L.push(["أنجزنا",x.t])});
 var tr=d.training.filter(function(x){return inW(x.d)});if(tr.length)L.push(["التدريب",tr.map(function(x){return (x.who?x.who+": ":"")+x.topic}).join("، ")]);
 var ss=d.sales.filter(function(x){return inW(x.d)});if(ss.length){var a=0;ss.forEach(function(x){a+=x.a||0});L.push(["المبيعات","متوسط "+n(a/ss.length,0)+" ر.س باليوم ("+ss.length+" أيام مسجلة)"])}
 var wsum=0,wc=0;d.sales.forEach(function(x){if(inW(x.d)&&x.w!=null&&x.w!==""){wsum+=+x.w;wc++}});if(wc)L.push(["الهدر",n(wsum,0)+" ر.س خلال الأسبوع"]);
 var ms=d.mystery.filter(function(x){return inW(x.d)});if(ms.length)L.push(["المتسوق الخفي",ms[0].s+" من 10"]);
 var tn=d.todo.filter(function(x){return inW(x.d)&&!x.ok});if(tn.length)L.push(["توصيات جديدة",tn.length+" بانتظارك"]);
 return L}
// sections
var S={};
S.home=function(d,m){
 var c=el("div","card score");var df=(d.score.now||0)-(d.score.base||0);var h=el("div","sc1");var l=el("div");l.appendChild(el("div","t","صحة المقهى"));if(df)l.appendChild(el("div","d",(df>0?"أعلى بـ ":"أقل بـ ")+Math.abs(df)+" نقطة من يوم التشخيص"));h.appendChild(l);var v=el("div","sv");v.appendChild(el("b",null,String(d.score.now==null?"—":d.score.now)));v.appendChild(el("span",null,"من 100"));h.appendChild(v);c.appendChild(h);c.appendChild(gauge(d.score.now,d.score.base));
 if(EDIT){var g=el("div","ed g2");g.appendChild(inp(d.score,"base","يوم التشخيص","num"));g.appendChild(inp(d.score,"now","الحين","num"));c.appendChild(g)}m.appendChild(c);
 if(window.INV)window.INV.alert(m,function(){go("waste")});
 var lg=latestLog(d);c=card("أرقام اليوم",lg?"آخر تحديث "+dl(lg.d):"");c.className="card today";c.appendChild(el("div","note","الأرقام تتحدث يومياً من الساعة 9 إلى 12 بالليل"));
 if(!EDIT&&artifactNs){var nl={d:today(),a:null,o:null,w:null};var ex0=d.sales.filter(function(x){return x.d===nl.d})[0];if(ex0){nl.a=ex0.a;nl.o=ex0.o;nl.w=ex0.w==null?null:ex0.w}
  var ef=el("div","box logbox");ef.appendChild(el("b",null,ex0?"عدّل أرقام اليوم":"سجّل أرقام اليوم"));var fi=function(label,k,type){var w=el("div","fld");w.appendChild(el("label",null,label));var i=el("input");if(type)i.type=type;else i.inputMode="decimal";i.value=nl[k]==null?"":nl[k];
   i.oninput=function(){if(type){nl[k]=i.value}else{var v=i.value.replace(/[٠-٩]/g,function(c){return "٠١٢٣٤٥٦٧٨٩".indexOf(c)});nl[k]=v===""||isNaN(v)?null:Number(v)}};w.appendChild(i);return w};
  var g4=el("div","g2");g4.appendChild(fi("التاريخ","d","date"));g4.appendChild(fi("المبيعات (ر.س)","a"));g4.appendChild(fi("عدد الفواتير","o"));g4.appendChild(fi("الهدر (ر.س)","w"));ef.appendChild(g4);
  var tkh=el("div","muted","متوسط الفاتورة يتحسب لحاله");ef.appendChild(tkh);
  var upd=function(){tkh.textContent=nl.a&&nl.o?"متوسط الفاتورة: "+n(nl.a/nl.o)+" ر.س":"متوسط الفاتورة يتحسب لحاله"};ef.addEventListener("input",function(){setTimeout(upd,0)});upd();
  var sb=btn("حفظ أرقام اليوم","p",function(){if(nl.a==null){toast("اكتب المبيعات");return}
   var nd=JSON.parse(JSON.stringify(D));var ex=nd.sales.filter(function(x){return x.d===nl.d})[0];if(ex){ex.a=nl.a;ex.o=nl.o;ex.w=nl.w}else nd.sales.push({d:nl.d,a:nl.a,o:nl.o,w:nl.w});
   sb.disabled=true;sb.textContent="يحفظ...";CTX.save(nd).then(function(){D=nd;render();toast("انحفظت أرقام اليوم ✓")}).catch(function(){sb.disabled=false;sb.textContent="حفظ أرقام اليوم";toast("ما انحفظت، تأكد من النت")})});
  ef.appendChild(sb);c.appendChild(ef)}
 var gr=el("div","nums");var tk=lg&&lg.o?lg.a/lg.o:null;
 [["مبيعات اليوم",lg?lg.a:null,d.base.sales,1," ر.س","sales",0],["عدد الفواتير",lg?lg.o:null,d.base.orders,1,"","orders",0],["متوسط الفاتورة",tk,d.base.ticket,1," ر.س","ticket",1],["هدر اليوم",lg&&lg.w!=null&&lg.w!==""?+lg.w:null,d.base.waste,-1," ر.س","waste",0]].forEach(function(k){
  var x=el("div","num");x.appendChild(el("div","l",k[0]));var vb=el("b",null,k[1]==null?"—":n(k[1],k[6]));if(k[1]!=null&&k[4])vb.appendChild(el("i",null,"ر.س"));x.appendChild(vb);x.appendChild(cmp(k[1],k[2],k[3]));
  gr.appendChild(x)});c.appendChild(gr);
 if(EDIT){var bd=el("details","box");bd.appendChild(el("summary",null,"أرقام البداية (يوم التشخيص) للمقارنة"));var g5=el("div","g2");[["sales","المبيعات اليومية"],["orders","عدد الفواتير"],["ticket","متوسط الفاتورة"],["waste","الهدر اليومي"]].forEach(function(k){g5.appendChild(inp(d.base,k[0],k[1],"num"))});bd.appendChild(g5);c.appendChild(bd)}
 m.appendChild(c);
 var ws=weekSummary(d);c=card("وش صار في مقهاك هالأسبوع","آخر 7 أيام");if(!ws.length)c.appendChild(empty("الملخص يتجمع من الزيارات والإنجازات والمبيعات خلال الأسبوع"));ws.forEach(function(x){c.appendChild(row(x[0],x[1]))});m.appendChild(c);
 c=card("وش سوينا","آخر الإنجازات");var dn=d.done.slice().sort(function(a,b){return a.d<b.d?1:-1});if(!dn.length)c.appendChild(empty("ما فيه شي للحين"));
 dn.slice(0,EDIT?99:6).forEach(function(it){var r=row(ds(it.d),it.t);if(EDIT)r.appendChild(del(d.done,it));c.appendChild(r)});
 if(EDIT){var a={d:today(),t:""};var e=el("div","ed");var g2=el("div","g2");g2.appendChild(inp(a,"d","التاريخ","date"));g2.appendChild(inp(a,"t","الإنجاز"));e.appendChild(g2);e.appendChild(btn("+ إضافة","",function(){if(!a.t.trim())return;d.done.push({d:a.d,t:a.t.trim()});render()}));c.appendChild(e)}m.appendChild(c);
 var open=d.todo.filter(function(x){return !x.ok});c=card("مطلوب منك",open.length?open.length+" بانتظارك":"كل شي منجز");if(!open.length)c.appendChild(empty("ما فيه شي مطلوب منك الحين"));open.forEach(function(it){var r=el("div","li");r.appendChild(el("span","chk"));r.appendChild(el("span",null,it.t));c.appendChild(r)});var lk=el("button","lnk","كل التوصيات");lk.type="button";lk.onclick=function(){go("todo")};c.appendChild(lk);m.appendChild(c);
 c=card("الاشتراك");var sr=el("div","sub2");sr.appendChild(el("span",null,"التجديد الجاي"));sr.appendChild(el("b",null,dl(d.renew)));c.appendChild(sr);
 if(EDIT){var g3=el("div","ed g2");g3.appendChild(inp(d,"cafe","اسم المقهى"));g3.appendChild(inp(d,"start","تاريخ البداية","date"));g3.appendChild(inp(d,"renew","التجديد الجاي","date"));c.appendChild(g3);var lb=el("label","ed");var cb=el("input");cb.type="checkbox";cb.checked=!!d.demo;cb.style.width="auto";cb.onchange=function(){d.demo=cb.checked;render()};lb.appendChild(cb);lb.appendChild(document.createTextNode(" تطبيق تجريبي"));c.appendChild(lb)}
 var wa=el("a","wa","تواصل مع مشعل");wa.href="https://wa.me/"+d.phone;wa.target="_blank";wa.rel="noopener";c.appendChild(wa);m.appendChild(c);
};
S.cost=function(d,m){
 var ap=avgPct(d);var c;
 if(EDIT){c=card("كيف تعبّي التكاليف");var ol=el("ol","howto");["أضف المواد الخام تحت: اسم المادة، وسعر العبوة، وكم فيها (جرام أو مل أو حبة).","أضف منتج، واكتب اسمه وسعر بيعه.","داخل المنتج أضف مكوناته: اختر المادة، واكتب الكمية اللي تدخل في المنتج الواحد.","التكلفة والنسبة والحالة تطلع لحالها تحت كل منتج."].forEach(function(t){ol.appendChild(el("li",null,t))});c.appendChild(ol);
  var g=el("div","g2");var lb=el("label");var cb=el("input");cb.type="checkbox";cb.checked=!!d.vat;cb.style.width="auto";cb.onchange=function(){d.vat=cb.checked;render()};lb.appendChild(cb);lb.appendChild(document.createTextNode(" المقهى مسجل في الضريبة"));g.appendChild(lb);g.appendChild(inp(d,"target","التكلفة المستهدفة (0.25 = 25%)","num"));c.appendChild(g);m.appendChild(c)}
 var mats=function(){var c2=card(EDIT?"الخطوة 1: المواد الخام":"المواد الخام","تكلفة الوحدة");
  if(!d.materials.length)c2.appendChild(empty(EDIT?"ابدأ بإضافة أول مادة":"ما فيه مواد للحين"));
  d.materials.forEach(function(mm){if(EDIT){var b=el("div","box");var g=el("div","g2");g.appendChild(inp(mm,"n","اسم المادة (مثلاً: بيض)"));g.appendChild(inp(mm,"p","سعر العبوة (ر.س)","num"));g.appendChild(inp(mm,"q","كم في العبوة","num"));
    var su=el("select");["جرام","مل","حبة"].forEach(function(u){var o=el("option",null,u);if(u===mm.u)o.selected=true;su.appendChild(o)});su.onchange=function(){mm.u=su.value;render()};var wu=el("div","fld");wu.appendChild(el("label",null,"الوحدة"));wu.appendChild(su);g.appendChild(wu);b.appendChild(g);
    b.appendChild(el("div","muted",mm.q&&mm.p?"تكلفة "+mm.u+" الواحد: "+n(mm.p/mm.q,3)+" ر.س":"اكتب السعر والكمية عشان تطلع تكلفة الوحدة"));b.appendChild(del(d.materials,mm));c2.appendChild(b)}
   else c2.appendChild(row(mm.n,n(mm.p)+" ر.س لكل "+n(mm.q,0)+" "+mm.u+" · "+(mm.q?n(mm.p/mm.q,3)+" ر.س لل"+mm.u:"—")))});
  if(EDIT)c2.appendChild(btn("+ مادة جديدة","p",function(){d.materials.push({n:"",p:null,q:null,u:"جرام"});render()}));return c2};
 var menu=function(){var c3=card(EDIT?"الخطوة 2: المنتجات":"المنيو","التكلفة والربح لكل منتج");c3.appendChild(el("div","muted","متوسط نسبة التكلفة: "+pc(ap)+" · الهدف أقل من "+pc(d.target)+(d.vat?" · الأسعار بعد خصم الضريبة":"")));
  if(!d.recipes.length)c3.appendChild(empty(EDIT?"أضف أول منتج بعد ما تضيف المواد":"ما فيه منتجات للحين"));
  d.recipes.forEach(function(r){var s2=recipeStats(d,r);var b=el("div","prod");var top=el("div","pt");top.appendChild(el("b",null,r.n||"منتج بدون اسم"));if(s2.st)top.appendChild(el("span","pill "+s2.st[1],s2.st[0]));b.appendChild(top);
   var g=el("div","pg");[["السعر",r.price?n(r.price)+" ر.س":"—"],["التكلفة",s2.c==null?"—":n(s2.c,2)+" ر.س"],["النسبة",pc(s2.p)],["الربح",s2.profit==null?"—":n(s2.profit,2)+" ر.س"]].forEach(function(k){var x=el("div");x.appendChild(el("span",null,k[0]));x.appendChild(el("b",null,k[1]));g.appendChild(x)});b.appendChild(g);
   if(s2.sug)b.appendChild(el("div","sug","السعر المقترح: "+s2.sug+" ر.س"));
   if(EDIT){var e=el("div","ed");var g2=el("div","g2");g2.appendChild(inp(r,"n","اسم المنتج"));g2.appendChild(inp(r,"price","سعر البيع (ر.س)","num"));e.appendChild(g2);e.appendChild(el("div","l2","المكونات"));
    (r.items=r.items||[]).forEach(function(it){var rw=el("div","g3");var s1=el("select");var o0=el("option",null,"اختر مادة");o0.value="";s1.appendChild(o0);d.materials.forEach(function(mm){if(!mm.n)return;var o=el("option",null,mm.n);o.value=mm.n;if(mm.n===it.m)o.selected=true;s1.appendChild(o)});s1.onchange=function(){it.m=s1.value;render()};var w1=el("div","fld");w1.appendChild(s1);rw.appendChild(w1);
     var mm=d.materials.filter(function(x){return x.n===it.m})[0];rw.appendChild(inp(it,"q",null,"num"));rw.appendChild(del(r.items,it));e.appendChild(rw);
     var u=unitCost(d,it.m);e.appendChild(el("div","muted",mm?("الكمية بال"+mm.u+(u!=null&&it.q?" · تكلفتها "+n(u*it.q,2)+" ر.س":"")):"اختر المادة أول"))});
    if(!d.materials.length)e.appendChild(el("div","sug","أضف المواد الخام أول في الخطوة 1"));
    e.appendChild(btn("+ مكوّن","",function(){r.items.push({m:"",q:null});render()}));e.appendChild(btn("حذف المنتج","x",function(){d.recipes.splice(d.recipes.indexOf(r),1);render()}));b.appendChild(e)}
   c3.appendChild(b)});
  if(EDIT)c3.appendChild(btn("+ منتج جديد","p",function(){d.recipes.push({n:"",price:null,items:[]});render()}));return c3};
 if(EDIT){m.appendChild(mats());m.appendChild(menu())}else{m.appendChild(menu());m.appendChild(mats())}
};
S.sales=function(d,m){
 var ss=sortedSales(d);var l7=last7(d);var c=card("آخر 7 أيام");if(!ss.length)c.appendChild(empty("تنضاف من أرقام اليوم في الرئيسية"));else c.appendChild(bars(ss.slice(-7).map(function(x){return {v:x.a,l:DSH[(pd(x.d).getDay()+1)%7]+" "+pd(x.d).getDate()}})));
 var g=el("div","nums");[["متوسط المبيعات","آخر 7 أيام",l7.avg==null?"—":n(l7.avg,0)+" ر.س"],["متوسط الفاتورة","آخر 7 أيام",l7.ticket==null?"—":n(l7.ticket)+" ر.س"]].forEach(function(k){var x=el("div","num");x.appendChild(el("div","l",k[0]));x.appendChild(el("b",null,k[2]));x.appendChild(el("div","s",k[1]));g.appendChild(x)});c.appendChild(g);
 var cb=ibtn("cal",CALM?"إخفاء التقويم":"تقويم المبيعات","p",function(){CALM=CALM?null:today().slice(0,7);CALSEL=null;render()});c.appendChild(cb);m.appendChild(c);
 if(CALM){c=card();var hd=el("div","calh");hd.appendChild(btn("›","",function(){var x=pd(CALM+"-01");x.setMonth(x.getMonth()-1);CALM=x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0");CALSEL=null;render()}));hd.appendChild(el("b",null,mname(CALM)));hd.appendChild(btn("‹","",function(){var x=pd(CALM+"-01");x.setMonth(x.getMonth()+1);CALM=x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0");CALSEL=null;render()}));c.appendChild(hd);
  var gridc=el("div","calg");DSH.forEach(function(x){gridc.appendChild(el("div","cdh",x))});var first=pd(CALM+"-01");var off=(first.getDay()+1)%7;for(var i=0;i<off;i++)gridc.appendChild(el("div","cd e"));
  var dim=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();var tot=0,cnt=0;
  for(var dd=1;dd<=dim;dd++){(function(k){var rec=d.sales.filter(function(x){return x.d===k})[0];var cl=el("div","cd"+(rec?" has":"")+(CALSEL===k?" sel":""));cl.appendChild(el("span","dn",String(+k.slice(8))));if(rec){cl.appendChild(el("span","dv",n(rec.a,0)));tot+=rec.a||0;cnt++;cl.onclick=function(){CALSEL=k;render()}}gridc.appendChild(cl)})(CALM+"-"+String(dd).padStart(2,"0"))}
  c.appendChild(gridc);c.appendChild(el("div","muted",cnt?"مجموع الشهر: "+n(tot,0)+" ر.س · "+cnt+" يوم مسجل":"ما فيه أيام مسجلة في هالشهر"));
  if(CALSEL){var r=d.sales.filter(function(x){return x.d===CALSEL})[0];if(r){var b=el("div","box");b.appendChild(el("b",null,dl(r.d)));[["المبيعات",n(r.a,0)+" ر.س"],["عدد الفواتير",r.o?String(r.o):"—"],["متوسط الفاتورة",r.o?n(r.a/r.o)+" ر.س":"—"],["الهدر",r.w!=null&&r.w!==""?n(r.w,0)+" ر.س":"—"]].forEach(function(k){b.appendChild(row(k[0],k[1]))});if(EDIT)b.appendChild(btn("حذف هاليوم","x",function(){d.sales.splice(d.sales.indexOf(r),1);CALSEL=null;render()}));c.appendChild(b)}}
  m.appendChild(c)}
};
S.waste=function(d,m){
 if(window.INV)window.INV.card(m,{role:CTX.role});
 var ww=wasteWeeks(d);var cur=wkStart(today());var ct=ww[cur]||0;var c=card("هدر هالأسبوع","من السبت "+ds(cur));
 var big=el("div","bigv");big.appendChild(el("b",null,n(ct,0)));big.appendChild(el("span",null," ر.س"));c.appendChild(big);
 var days=[];for(var i=0;i<7;i++){var k=addD(cur,i);var r=d.sales.filter(function(x){return x.d===k})[0];days.push({v:r&&r.w!=null&&r.w!==""?+r.w:0,l:DSH[i]})}c.appendChild(bars(days));
 c.appendChild(el("div","note","يتصفّر تلقائياً كل سبت، ويتسجل من أرقام اليوم في الرئيسية"));
 c.appendChild(btn(SHOWWEEKS?"إخفاء الأسابيع السابقة":"الأسابيع السابقة","",function(){SHOWWEEKS=!SHOWWEEKS;render()}));
 if(SHOWWEEKS){var ks=Object.keys(ww).filter(function(k){return k<cur}).sort().reverse();if(!ks.length)c.appendChild(empty("ما فيه أسابيع سابقة"));ks.forEach(function(k){c.appendChild(row("أسبوع "+ds(k),n(ww[k],0)+" ر.س"))})}
 m.appendChild(c);
 c=card("جدول الطلبيات","من وين ومتى");if(!d.suppliers.length)c.appendChild(empty("ما فيه موردين مسجلين"));
 d.suppliers.forEach(function(x){if(EDIT){var e=el("div","ed box");var g=el("div","g2");g.appendChild(inp(x,"item","الصنف"));g.appendChild(inp(x,"sup","المورد"));g.appendChild(inp(x,"day","أيام الطلب"));g.appendChild(inp(x,"qty","الكمية المعتادة"));e.appendChild(g);e.appendChild(del(d.suppliers,x));c.appendChild(e)}else c.appendChild(row(x.item,x.sup+" · "+x.day+(x.qty?" · "+x.qty:"")))});
 if(EDIT)c.appendChild(btn("+ مورد","",function(){d.suppliers.push({item:"",sup:"",day:"",qty:""});render()}));m.appendChild(c);
};
S.quality=function(d,m){
 d.cards=d.cards||[];var c=card("بطاقات الوصفات","المعتمدة في المقهى");if(!d.cards.length)c.appendChild(empty("ما فيه بطاقات للحين"));
 d.cards.forEach(function(r){var b=el("details","rep");b.appendChild(el("summary",null,r.n||"بطاقة بدون اسم"));
  if(EDIT){b.open=true;b.appendChild(inp(r,"n","اسم المنتج"));b.appendChild(inp(r,"ing","المكونات والكميات (كل مكوّن في سطر)","area"));b.appendChild(inp(r,"steps","طريقة التحضير","area"));b.appendChild(inp(r,"serve","التقديم","area"));b.appendChild(del(d.cards,r))}
  else{if(r.ing){b.appendChild(el("div","l2","المكونات"));b.appendChild(el("p",null,r.ing))}if(r.steps){b.appendChild(el("div","l2","طريقة التحضير"));b.appendChild(el("p",null,r.steps))}if(r.serve){b.appendChild(el("div","l2","التقديم"));b.appendChild(el("p",null,r.serve))}}
  c.appendChild(b)});
 if(EDIT)c.appendChild(btn("+ بطاقة وصفة","p",function(){d.cards.push({n:"",ing:"",steps:"",serve:""});render()}));m.appendChild(c);
 c=card("سجل التدريب");if(EDIT){var a={d:today(),who:"",topic:"",res:""};var e=el("div","ed");var g=el("div","g2");g.appendChild(inp(a,"d","التاريخ","date"));g.appendChild(inp(a,"who","الموظف"));g.appendChild(inp(a,"topic","وش تدرب عليه"));g.appendChild(inp(a,"res","النتيجة"));e.appendChild(g);e.appendChild(btn("+ إضافة","p",function(){if(!a.topic)return;d.training.push({d:a.d,who:a.who,topic:a.topic,res:a.res});render()}));c.appendChild(e)}
 if(!d.training.length)c.appendChild(empty("ما فيه تدريب مسجل"));d.training.slice().sort(function(a,b){return a.d<b.d?1:-1}).forEach(function(x){var r=row(ds(x.d),(x.who?x.who+": ":"")+x.topic+(x.res?" · "+x.res:""));if(EDIT)r.appendChild(del(d.training,x));c.appendChild(r)});m.appendChild(c);
};
S.shifts=function(d,m){
 var c=card("جدول الدوامات","الأسبوعي");var wrap=el("div","cal");var t=el("table");var hr=el("tr");hr.appendChild(el("th",null,""));DAYS.forEach(function(x){hr.appendChild(el("th",null,x))});t.appendChild(hr);
 d.staff.forEach(function(s){var tr=el("tr");var th=el("th");th.appendChild(el("b",null,s.n));th.appendChild(el("small",null,s.r||""));tr.appendChild(th);var arr=d.shifts[s.n]=d.shifts[s.n]||["","","","","","",""];
  DAYS.forEach(function(x,i){var td=el("td");if(EDIT){var ip=el("input");ip.value=arr[i]||"";ip.placeholder="—";ip.oninput=function(){arr[i]=ip.value};td.appendChild(ip)}else{td.textContent=arr[i]||"إجازة";if(!arr[i])td.className="off"}tr.appendChild(td)});t.appendChild(tr)});
 wrap.appendChild(t);c.appendChild(wrap);if(!d.staff.length)c.appendChild(empty("أضف الموظفين أول"));m.appendChild(c);
 if(EDIT){c=card("الموظفين");d.staff.forEach(function(s){var g=el("div","g3");var old=s.n;var ni=inp(s,"n",null);ni.querySelector("input").onchange=function(){if(old!==s.n){d.shifts[s.n]=d.shifts[old];delete d.shifts[old];render()}};g.appendChild(ni);g.appendChild(inp(s,"r",null));g.appendChild(btn("حذف","x",function(){d.staff.splice(d.staff.indexOf(s),1);delete d.shifts[s.n];render()}));c.appendChild(g)});
  c.appendChild(btn("+ موظف","",function(){var nm="موظف "+(d.staff.length+1);d.staff.push({n:nm,r:""});d.shifts[nm]=["","","","","","",""];render()}));m.appendChild(c)}
};
function printSop(d,sec){
 var mk=today().slice(0,7);var dim=new Date(+mk.slice(0,4),+mk.slice(5,7),0).getDate();
 var ov=el("div","pov");var bar=el("div","pbar noprint");bar.appendChild(btn("طباعة / حفظ PDF","p",function(){window.print()}));bar.appendChild(btn("إغلاق","",function(){ov.remove();document.body.classList.remove("printing")}));ov.appendChild(bar);
 var pg=el("div","ppage");var h=el("div","phd");var t1=el("div");t1.appendChild(el("b",null,sec.t));t1.appendChild(el("span",null,d.cafe+" · "+mname(mk)));h.appendChild(t1);h.appendChild(el("span",null,"مشعل عسيري · الاستشارات التشغيلية"));pg.appendChild(h);
 var tb=el("table","ptb");var tr=el("tr");tr.appendChild(el("th","pst","الخطوة"));for(var i=1;i<=dim;i++)tr.appendChild(el("th",null,String(i)));tb.appendChild(tr);
 sec.i.forEach(function(it,k){var r=el("tr");r.appendChild(el("td","pst",(k+1)+". "+it));for(var i=1;i<=dim;i++)r.appendChild(el("td"));tb.appendChild(r)});
 var r2=el("tr");r2.appendChild(el("td","pst","توقيع المسؤول"));for(var i=1;i<=dim;i++)r2.appendChild(el("td"));tb.appendChild(r2);pg.appendChild(tb);
 pg.appendChild(el("div","pft","صح ✓ على كل خطوة بعد تنفيذها، ووقّع آخر الخانة كل يوم."));ov.appendChild(pg);var bb=el("div","pbar noprint");bb.style.position="static";bb.style.borderTop="1px solid #ddd";bb.appendChild(btn("إغلاق والرجوع","",function(){ov.remove();document.body.classList.remove("printing")}));ov.appendChild(bb);document.body.appendChild(ov);document.body.classList.add("printing");window.scrollTo(0,0);
}
S.sop=function(d,m){
 d.sop.forEach(function(sec){var c=card(sec.t);c.querySelector("h2").appendChild(ibtn("print","طباعة","",function(){printSop(d,sec)}));if(EDIT)c.appendChild(inp(sec,"t","عنوان القسم"));
  sec.i.forEach(function(it,i){var r=el("div","li");r.appendChild(el("span","num2",String(i+1)));if(EDIT){var w=inp(sec.i,i,null);w.style.flex="1";r.appendChild(w);r.appendChild(btn("حذف","x",function(){sec.i.splice(i,1);render()}))}else r.appendChild(el("span",null,it));c.appendChild(r)});
  if(EDIT){c.appendChild(btn("+ خطوة","",function(){sec.i.push("");render()}));c.appendChild(btn("حذف القسم","x",function(){d.sop.splice(d.sop.indexOf(sec),1);render()}))}m.appendChild(c)});
 if(EDIT)m.appendChild(btn("+ قسم جديد","p",function(){d.sop.push({t:"قسم جديد",i:[]});render()}));
};
S.inspect=function(d,m){
 var it=d.inspect.items;var ok=it.filter(function(x){return x.s===1}).length;var c=card("جاهزية التفتيش",d.inspect.d?"آخر فحص "+dl(d.inspect.d):"");
 var h=el("div","hero");h.appendChild(ring(it.length?Math.round(ok/it.length*100):0));var tx=el("div");tx.appendChild(el("div","t",ok+" من "+it.length+" جاهز"));tx.appendChild(el("div","d","مراجعة إرشادية، ولا تغني عن التفتيش الرسمي"));h.appendChild(tx);c.appendChild(h);
 if(EDIT)c.appendChild(el("div","ed").appendChild(inp(d.inspect,"d","تاريخ الفحص","date")).parentNode);m.appendChild(c);
 c=card("البنود");it.forEach(function(x){var r=el("div","li");var st=el("span","pill "+(x.s===1?"g":x.s===0?"r":"n"),x.s===1?"جاهز":x.s===0?"يحتاج تعديل":"ما انفحص");
  if(EDIT){st.style.cursor="pointer";st.onclick=function(){x.s=x.s===1?0:x.s===0?null:1;render()};var w=inp(x,"t",null);w.style.flex="1";r.appendChild(w);r.appendChild(st);r.appendChild(del(it,x))}else{r.appendChild(el("span",null,x.t));st.style.marginRight="auto";r.appendChild(st)}c.appendChild(r)});
 if(EDIT)c.appendChild(btn("+ بند","",function(){it.push({t:"",s:null});render()}));m.appendChild(c);
};
S.visits=function(d,m){
 var vs=d.visits.slice().sort(function(a,b){return a.d<b.d?1:-1});var c=card("سجل الزيارات","زيارتين بالأسبوع");
 if(EDIT){var nv={d:today(),type:"عادية",chk:VCHK.map(function(){return null}),drink:0,work:"",rec:""};var e=el("details","ed newv");e.appendChild(el("summary",null,"+ زيارة جديدة"));
  var g=el("div","g2");g.appendChild(inp(nv,"d","التاريخ","date"));var ts=el("select");["عادية","وقت الذروة","طوارئ"].forEach(function(x){ts.appendChild(el("option",null,x))});ts.onchange=function(){nv.type=ts.value};var wt=el("div","fld");wt.appendChild(el("label",null,"النوع"));wt.appendChild(ts);g.appendChild(wt);e.appendChild(g);
  VCHK.forEach(function(lbl,i){var r=el("div","li");r.appendChild(el("span",null,lbl));var sg=el("div","seg");[[1,"✓"],[0,"✗"]].forEach(function(o){var b=el("button",null,o[1]);b.type="button";b.onclick=function(){nv.chk[i]=nv.chk[i]===o[0]?null:o[0];Array.prototype.forEach.call(sg.children,function(x,k){x.classList.toggle("on",nv.chk[i]===[1,0][k])})};sg.appendChild(b)});r.appendChild(sg);e.appendChild(r)});
  e.appendChild(inp(nv,"drink","تقييم المشروب التجريبي من 5","num"));e.appendChild(inp(nv,"work","وش اشتغلت عليه اليوم"));e.appendChild(inp(nv,"rec","توصية جديدة للمالك (تنضاف للتوصيات)"));
  e.appendChild(btn("حفظ الزيارة","p",function(){d.visits.push({d:nv.d,type:nv.type,chk:nv.chk,drink:nv.drink||0,work:nv.work});if(nv.rec&&nv.rec.trim())d.todo.push({t:nv.rec.trim(),ok:false,d:nv.d});render();toast("انضافت، لا تنسى حفظ ونشر")}));c.appendChild(e)}
 if(!vs.length)c.appendChild(empty("ما فيه زيارات للحين"));
 vs.forEach(function(v){var b=el("div","vis");var tp=el("div","pt");tp.appendChild(el("b",null,ds(v.d)+" · "+v.type));tp.appendChild(el("span","pill "+(vScore(v)>=7?"g":vScore(v)>=5?"y":"r"),"الفحص "+vScore(v)+" من 8"));b.appendChild(tp);
  if(v.work)b.appendChild(el("div",null,v.work));var bad=VCHK.filter(function(x,i){return (v.chk||[])[i]===0});if(bad.length)b.appendChild(el("div","muted","يحتاج متابعة: "+bad.join("، ")));if(v.drink)b.appendChild(el("div","muted","المشروب التجريبي: "+v.drink+" من 5"));if(EDIT)b.appendChild(del(d.visits,v));c.appendChild(b)});m.appendChild(c);
 var ms=d.mystery.slice().sort(function(a,b){return a.d<b.d?1:-1});c=card("المتسوق الخفي",ms.length?"آخر زيارة "+dl(ms[0].d):"");
 if(ms.length){var mm=el("div","ms");mm.appendChild(el("b",null,String(ms[0].s)));var mp=el("div");mp.appendChild(el("div","muted","من 10"));mp.appendChild(el("p",null,ms[0].n||""));mm.appendChild(mp);c.appendChild(mm);ms.slice(1).forEach(function(x){c.appendChild(row(ds(x.d),x.s+" من 10"+(x.n?" · "+x.n:"")))})}else c.appendChild(empty("أول زيارة قريباً"));
 if(EDIT){ms.forEach(function(x){c.appendChild(el("div","ed").appendChild(btn("حذف نتيجة "+ds(x.d),"x",function(){d.mystery.splice(d.mystery.indexOf(x),1);render()})).parentNode)});var a={t:""};var e2=el("div","ed");e2.appendChild(inp(a,"t","الصق رسالة المتسوق من الواتساب","area"));e2.appendChild(btn("إضافة النتيجة","p",function(){var mt=/#MS:([A-Za-z0-9+\/=]+)/.exec(a.t||"");if(!mt){toast("ما لقيت كود النتيجة");return}try{var o=JSON.parse(decodeURIComponent(escape(atob(mt[1]))))}catch(err){toast("الكود ناقص");return}d.mystery.push({d:o.d,s:o.s,n:o.n||""});render()}));c.appendChild(e2)}
 m.appendChild(c);
};
S.todo=function(d,m){
 var c=card("التوصيات","مطلوب من المالك");var open=d.todo.filter(function(x){return !x.ok}).length;c.appendChild(el("div","muted",open?open+" توصية بانتظار التنفيذ":"كل التوصيات منفذة"));
 d.todo.slice().sort(function(a,b){return a.ok-b.ok}).forEach(function(it){var r=el("div","li"+(it.ok?" donei":""));var ck=el("span","chk"+(it.ok?" on":""));if(EDIT){ck.style.cursor="pointer";ck.onclick=function(){it.ok=!it.ok;render()}}r.appendChild(ck);r.appendChild(el("span",null,it.t));if(EDIT)r.appendChild(del(d.todo,it));c.appendChild(r)});
 if(EDIT){var a={t:""};var e=el("div","ed");e.appendChild(inp(a,"t","توصية جديدة"));e.appendChild(btn("+ إضافة","p",function(){if(!a.t.trim())return;d.todo.push({t:a.t.trim(),ok:false,d:today()});render()}));c.appendChild(e)}m.appendChild(c);
};
function months(d){var s={};d.sales.forEach(function(x){s[x.d.slice(0,7)]=1});(d.waste||[]).forEach(function(x){s[x.w.slice(0,7)]=1});d.visits.forEach(function(x){s[x.d.slice(0,7)]=1});Object.keys(d.notes||{}).forEach(function(k){s[k]=1});if(d.start)s[d.start.slice(0,7)]=1;return Object.keys(s).sort().reverse()}
S.reports=function(d,m){
 var ms=months(d);if(!ms.length)m.appendChild(card("التقارير الشهرية").appendChild(empty("أول تقرير بنهاية الشهر الأول")).parentNode);
 ms.forEach(function(k,i){var sl=d.sales.filter(function(x){return x.d.slice(0,7)===k});var tot=0,ord=0;sl.forEach(function(x){tot+=x.a||0;ord+=x.o||0});
  var wt=0;d.sales.forEach(function(x){if(x.d.slice(0,7)===k&&x.w!=null&&x.w!=="")wt+=+x.w});(d.waste||[]).forEach(function(x){if(x.w.slice(0,7)===k)wt+=x.v||0});var vs=d.visits.filter(function(x){return x.d.slice(0,7)===k});
  var my=d.mystery.filter(function(x){return x.d.slice(0,7)===k});var dn=d.done.filter(function(x){return x.d.slice(0,7)===k});
  var c=el("details","card rep");if(i===0)c.open=true;c.appendChild(el("summary",null,"تقرير "+mname(k)));var g=el("div","nums");
  [["المبيعات",n(tot,0)+" ر.س"],["متوسط اليوم",sl.length?n(tot/sl.length,0)+" ر.س":"—"],["متوسط الفاتورة",ord?n(tot/ord)+" ر.س":"—"],["الهدر",n(wt,0)+" ر.س"],["الزيارات",String(vs.length)],["متوسط الفحص",vs.length?n(vs.reduce(function(a,v){return a+vScore(v)},0)/vs.length)+" من 8":"—"]].forEach(function(x){var b=el("div","num");b.appendChild(el("div","l",x[0]));b.appendChild(el("b",null,x[1]));g.appendChild(b)});c.appendChild(g);
  if(my.length)c.appendChild(el("p",null,"المتسوق الخفي: "+my.map(function(x){return x.s}).join("، ")+" من 10"));
  if(dn.length){c.appendChild(el("div","l2","وش سوينا"));var ul=el("ul","ing");dn.forEach(function(x){ul.appendChild(el("li",null,x.t))});c.appendChild(ul)}
  d.notes=d.notes||{};if(EDIT){c.appendChild(inp(d.notes,k,"ملاحظات مشعل على الشهر","area"))}else if(d.notes[k]){c.appendChild(el("div","l2","ملاحظات مشعل"));c.appendChild(el("p",null,d.notes[k]))}
  m.appendChild(c)});
};
function go(t){TAB=t;render();window.scrollTo(0,0)}
function render(){
 var d=EDIT?W:D;var m=document.getElementById("app");if(window.SHBAR&&m.contains(window.SHBAR))document.body.insertBefore(window.SHBAR,m);m.textContent="";m.dataset.tab=TAB;document.body.classList.toggle("editing",EDIT);
 var hd=el("div","top");var br=el("div","brand");br.appendChild(el("b",null,"مشعل عسيري"));br.appendChild(el("span",null,"الاستشارات التشغيلية"));hd.appendChild(br);hd.appendChild(el("div","tag",EDIT?"وضع التعديل":"لوحة المتابعة"));var hw=el("header","hdr");hw.appendChild(hd);
 var sh=window.SHBAR,sb0=el("div","sub","معنا من "+dl(d.start));
 if(sh&&CTX.role==="admin"){var os=sh.querySelector(".sub");if(os)os.remove();var sl=sh.querySelector("select");sh.insertBefore(sb0,sl?sl.nextSibling:sh.firstChild);hw.appendChild(sh)}
 else{hw.appendChild(el("h1",null,d.cafe));hw.appendChild(sb0);if(sh)hw.appendChild(sh)}
 m.appendChild(hw);
 var nav=el("nav","tabs");TABS.forEach(function(t){var b=el("button",t[0]===TAB?"on":"",t[1]);b.type="button";b.onclick=function(){go(t[0])};nav.appendChild(b)});m.appendChild(nav);
 if(d.demo)m.appendChild(el("div","demo","تطبيق تجريبي بأرقام افتراضية"));
 S[TAB](d,m);
 m.appendChild(el("footer",null,"لوحة خاصة بمقهاك · مشعل عسيري للاستشارات التشغيلية"));
 if(!EDIT&&artifactNs){var f=el("button","fab");f.appendChild(icon("pen"));f.appendChild(document.createTextNode("تعديل"));f.type="button";f.onclick=function(){W=JSON.parse(JSON.stringify(D));EDIT=true;render()};m.appendChild(f)}
 var on=nav.querySelector(".on");if(on&&on.scrollIntoView)try{on.scrollIntoView({inline:"center",block:"nearest"})}catch(e){}
}
document.getElementById("cancel").onclick=function(){EDIT=false;W=null;render()};
document.getElementById("save").onclick=function(){var b=this;if(!artifactNs)return;b.disabled=true;b.textContent="يحفظ...";
 CTX.save(W).then(function(){D=W;W=null;EDIT=false;b.disabled=false;b.textContent="حفظ";render();toast("انحفظ ✓")}).catch(function(){toast("ما انحفظ، تأكد من النت وجرّب مرة ثانية");b.disabled=false;b.textContent="حفظ"})};
window.__cafeGo=function(t){if(S[t])go(t)};
window.__cafeRender=function(){render()};
window.__cafeIsEditing=function(){return EDIT};
window.__cafeSetData=function(nd){if(EDIT)return false;D=nd;render();return true};
render();
};
