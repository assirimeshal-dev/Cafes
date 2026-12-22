(function(){
var CH=null,DEB=null;
var ST={flash:{},cafe:null,items:[],moves:[],loaded:false,loading:false,open:null,adding:false,editing:null,showAll:false};
var UNITS=["جالون","لتر","مل","كيلو","جرام","حبة","علبة","كرتون","كيس","باكت"];
var KIND={pull:"سحب",waste:"هدر",add:"توريد",count:"جرد"};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function nn(v){if(v==null||v===""||isNaN(v))return "—";return Number(v).toLocaleString("en-US",{maximumFractionDigits:2})}
function bt(t,c,f){var b=el("button","eb"+(c?" "+c:""),t);b.type="button";b.onclick=f;return b}
function toast(t){var e=document.getElementById("toast");if(!e)return;e.textContent=t;e.style.display="block";clearTimeout(e._t);e._t=setTimeout(function(){e.style.display="none"},2800)}
function rerender(){if(window.__invRerender)window.__invRerender()}
function low(i){return Number(i.min_qty)>0&&Number(i.qty)<=Number(i.min_qty)}
function when(ts){var d=new Date(ts);return d.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn",{day:"numeric",month:"short"})+" "+d.toLocaleTimeString("ar-SA-u-nu-latn",{hour:"numeric",minute:"2-digit"})}
function errText(e){var m=String(e&&(e.message||e.error_description)||e||"");
 if(/not_enough/.test(m))return "الكمية المسحوبة أكثر من الموجود";if(/forbidden/.test(m))return "ما عندك صلاحية";if(/bad_qty/.test(m))return "اكتب كمية صحيحة";return "ما تم، تأكد من النت وجرّب مرة ثانية"}

function busy(){return !!(ST.open||ST.editing||ST.adding)}
function kick(){clearTimeout(DEB);DEB=setTimeout(function(){load(ST.cafe)},200)}
function subscribe(cafe){
 if(CH){try{SB.removeChannel(CH)}catch(e){}CH=null}
 CH=SB.channel("inv-"+cafe+"-"+Date.now())
  .on("postgres_changes",{event:"*",schema:"public",table:"inv_items",filter:"cafe_id=eq."+cafe},kick)
  .on("postgres_changes",{event:"INSERT",schema:"public",table:"inv_moves",filter:"cafe_id=eq."+cafe},kick)
  .subscribe(function(st){ST.live=st==="SUBSCRIBED";if(st==="SUBSCRIBED"&&ST.loaded)kick()});
}
function load(cafe){
 if(!window.SB||!cafe)return Promise.resolve();
 if(ST.cafe!==cafe){ST.cafe=cafe;ST.items=[];ST.moves=[];ST.loaded=false;ST.open=null;ST.adding=false;ST.editing=null;subscribe(cafe)}
 var prev={};ST.items.forEach(function(i){prev[i.id]=Number(i.qty)});var had=ST.loaded;
 ST.loading=true;
 return Promise.all([
  SB.from("inv_items").select("*").eq("cafe_id",cafe).order("sort").order("name"),
  SB.from("inv_moves").select("*").eq("cafe_id",cafe).order("created_at",{ascending:false}).limit(60)
 ]).then(function(r){ST.loading=false;if(r[0].error||r[1].error)throw r[0].error||r[1].error;ST.items=r[0].data||[];ST.moves=r[1].data||[];ST.loaded=true;
  if(had){ST.items.forEach(function(i){if(prev[i.id]!==Number(i.qty))ST.flash[i.id]=Date.now()})}
  if(busy())ST.pending=true;else{ST.pending=false;rerender()}})
 .catch(function(){ST.loading=false;rerender()});
}

function move(item,kind,qty,note){
 return SB.rpc("inv_move",{p_item:item.id,p_kind:kind,p_qty:qty,p_note:note||""}).then(function(r){if(r.error)throw r.error;return r.data});
}

function actionBox(i,kind,role){
 var b=el("div","invact");var lbl={pull:"كم سحبت؟",waste:"كم انهدر؟",add:"كم وصل؟",count:"الكمية الموجودة فعلياً بعد الجرد"}[kind];
 var f1=el("div","fld");f1.appendChild(el("label",null,lbl+" ("+i.unit+")"));var q=el("input");q.inputMode="decimal";q.placeholder="0";f1.appendChild(q);b.appendChild(f1);
 var nt=null;if(kind==="waste"||kind==="add"){var f2=el("div","fld");f2.appendChild(el("label",null,kind==="waste"?"السبب (مثلاً: انتهت صلاحيته، انكب)":"ملاحظة (اختياري)"));nt=el("input");f2.appendChild(nt);b.appendChild(f2)}
 var row=el("div","invbtns");
 var ok=bt(kind==="count"?"اعتمد الجرد":"تأكيد","p",function(){
  var v=Number(String(q.value).replace(/[٠-٩]/g,function(c){return "٠١٢٣٤٥٦٧٨٩".indexOf(c)}).replace("،",".").replace(",","."));
  if(q.value===""||isNaN(v)||v<0||(kind!=="count"&&v===0)){toast("اكتب كمية صحيحة");return}
  if(kind==="waste"&&nt&&!nt.value.trim()){toast("اكتب سبب الهدر");return}
  ok.disabled=true;ok.textContent="...";
  move(i,kind,v,nt?nt.value.trim():"").then(function(it){
   ST.open=null;var dmsg="";if(kind==="count"){var df=Number(it.qty)-Number(i.qty);dmsg=df?(df<0?" · عجز ":" · فائض ")+nn(Math.abs(df))+" "+it.unit:" · مطابق ✓"}
   toast((KIND[kind]||"")+" ✓ · المتبقي "+nn(it.qty)+" "+it.unit+dmsg+(low(it)?" ⚠️ وصل للحد الأدنى":""));return load(ST.cafe)
  }).catch(function(e){ok.disabled=false;ok.textContent="تأكيد";toast(errText(e))});
 });
 row.appendChild(ok);row.appendChild(bt("إلغاء","",function(){ST.open=null;rerender()}));b.appendChild(row);
 setTimeout(function(){try{q.focus()}catch(e){}},50);
 return b;
}

function itemForm(it,onDone){
 var o=it?{name:it.name,unit:it.unit,min_qty:it.min_qty,unit_cost:it.unit_cost,qty:it.qty}:{name:"",unit:"حبة",min_qty:null,unit_cost:null,qty:null};
 var b=el("div","invact");
 function fld(label,k,num){var w=el("div","fld");w.appendChild(el("label",null,label));var i=el("input");if(num)i.inputMode="decimal";i.value=o[k]==null?"":o[k];i.oninput=function(){o[k]=num?(i.value===""?null:Number(i.value)):i.value};w.appendChild(i);return w}
 b.appendChild(fld("اسم المادة","name"));
 var g=el("div","g2");var wu=el("div","fld");wu.appendChild(el("label",null,"الوحدة"));var su=el("select");UNITS.forEach(function(u){var op=el("option",null,u);if(u===o.unit)op.selected=true;su.appendChild(op)});if(UNITS.indexOf(o.unit)<0){var op=el("option",null,o.unit);op.selected=true;su.appendChild(op)}su.onchange=function(){o.unit=su.value};wu.appendChild(su);g.appendChild(wu);
 if(!it)g.appendChild(fld("الكمية الموجودة الحين","qty",true));
 g.appendChild(fld("الحد الأدنى (ينبهك لما توصل له)","min_qty",true));
 g.appendChild(fld("سعر الوحدة بالريال (اختياري، لحساب قيمة الهدر)","unit_cost",true));b.appendChild(g);
 var row=el("div","invbtns");
 var ok=bt(it?"حفظ التعديل":"إضافة المادة","p",function(){
  if(!o.name.trim()){toast("اكتب اسم المادة");return}
  ok.disabled=true;
  var p=it?SB.from("inv_items").update({name:o.name.trim(),unit:o.unit,min_qty:o.min_qty||0,unit_cost:o.unit_cost}).eq("id",it.id)
         :SB.from("inv_items").insert({cafe_id:ST.cafe,name:o.name.trim(),unit:o.unit,qty:o.qty||0,min_qty:o.min_qty||0,unit_cost:o.unit_cost,sort:ST.items.length});
  p.then(function(r){if(r.error)throw r.error;onDone();toast(it?"انحفظ ✓":"انضافت ✓");return load(ST.cafe)}).catch(function(e){ok.disabled=false;toast(errText(e))});
 });
 row.appendChild(ok);row.appendChild(bt("إلغاء","",function(){onDone();rerender()}));
 if(it)row.appendChild(bt("حذف المادة","x",function(){if(!confirm("تحذف "+it.name+" من المخزون؟ سجل حركاتها يبقى."))return;SB.from("inv_items").delete().eq("id",it.id).then(function(r){if(r.error)throw r.error;onDone();toast("انحذفت");return load(ST.cafe)}).catch(function(e){toast(errText(e))})}));
 b.appendChild(row);return b;
}

function card(m,opts){
 var role=opts.role;var c=el("div","card inv");var h=el("h2",null,"المخزون");var lc=ST.items.filter(low).length;
 h.appendChild(el("small",null,(lc?(lc===1?"مادة وصلت للحد الأدنى":lc+" مواد وصلت للحد الأدنى"):"الكميات الحين")));if(ST.live)h.insertBefore(el("em","live","مباشر"),h.lastChild);c.appendChild(h);
 if(!ST.loaded){c.appendChild(el("div","empty",ST.loading?"يحمّل المخزون...":"ما قدرنا نحمّل المخزون، تأكد من النت"));if(!ST.loading)c.appendChild(bt("جرّب مرة ثانية","",function(){load(ST.cafe)}));m.appendChild(c);if(!ST.loading)load(ST.cafe);return}
 if(role==="staff")c.appendChild(el("div","note","«سحب» لما تاخذ من المستودع، «هدر» لما ينرمى شي، و«جرد» لما تعد الموجود فعلياً."));
 if(!ST.items.length)c.appendChild(el("div","empty",role==="admin"?"أضف أول مادة بعد الجرد":"ما فيه مواد مسجلة للحين"));
 var list=ST.items.slice().sort(function(a,b){return (low(b)?1:0)-(low(a)?1:0)});
 list.forEach(function(i){
  var r=el("div","invrow"+(low(i)?" low":"")+(ST.flash[i.id]&&Date.now()-ST.flash[i.id]<2500?" flash":""));var top=el("div","invtop");
  var nm=el("div","invname");nm.appendChild(el("b",null,i.name));nm.appendChild(el("span",null,"الحد الأدنى: "+nn(i.min_qty)+" "+i.unit));top.appendChild(nm);
  var qv=el("div","invqty");qv.appendChild(el("b",null,nn(i.qty)));qv.appendChild(el("span",null,i.unit));top.appendChild(qv);r.appendChild(top);
  if(low(i))r.appendChild(el("div","invwarn","قرب يخلص"));
  if(i.count_diff!=null&&Number(i.count_diff)!==0){var dv=Number(i.count_diff);var dd=el("div","invdiff");
   dd.appendChild(el("b",null,(dv<0?"عجز ":"فائض ")+nn(Math.abs(dv))+" "+i.unit+" في الجرد"));
   dd.appendChild(el("span",null,"جرد "+(i.count_by||"")+" · "+(i.count_at?when(i.count_at):"")));
   if(role==="admin")dd.appendChild(bt("تم التعامل معها","",function(){SB.rpc("inv_clear_diff",{p_item:i.id}).then(function(x){if(x.error)throw x.error;toast("انشالت الملاحظة");return load(ST.cafe)}).catch(function(e){toast(errText(e))})}));
   r.appendChild(dd)}
  var mx=Math.max(Number(i.min_qty)*3,Number(i.qty),1);var tr=el("div","invbar");var fi=el("i");fi.style.width=Math.min(100,Number(i.qty)/mx*100)+"%";tr.appendChild(fi);if(Number(i.min_qty)>0){var mk=el("u");mk.style.right=Math.min(99,Number(i.min_qty)/mx*100)+"%";tr.appendChild(mk)}r.appendChild(tr);
  if(ST.editing===i.id){r.appendChild(itemForm(i,function(){ST.editing=null}))}
  else if(ST.open&&ST.open.id===i.id){r.appendChild(actionBox(i,ST.open.kind,role))}
  else if(role!=="owner"){var bs=el("div","invbtns");
   function op(k){return function(){ST.open={id:i.id,kind:k};ST.editing=null;rerender()}}
   bs.appendChild(bt("سحب","p",op("pull")));bs.appendChild(bt("هدر","",op("waste")));bs.appendChild(bt("جرد","",op("count")));
   if(role==="admin"){bs.appendChild(bt("توريد","",op("add")));bs.appendChild(bt("تعديل","",function(){ST.editing=i.id;ST.open=null;rerender()}))}
   r.appendChild(bs)}
  c.appendChild(r)});
 if(role==="admin"){if(ST.adding)c.appendChild(itemForm(null,function(){ST.adding=false}));else c.appendChild(bt("+ مادة جديدة","p",function(){ST.adding=true;rerender()}))}
 m.appendChild(c);
 // moves
 var c2=el("div","card");var h2=el("h2",null,"آخر الحركات");
 var wk=0;var since=Date.now()-7*864e5;ST.moves.forEach(function(x){if(x.kind==="waste"&&x.value&&new Date(x.created_at).getTime()>=since)wk+=Number(x.value)});
 if(wk)h2.appendChild(el("small",null,"هدر المخزون آخر 7 أيام: "+nn(wk)+" ر.س"));c2.appendChild(h2);
 if(!ST.moves.length)c2.appendChild(el("div","empty","ما فيه حركات للحين"));
 ST.moves.slice(0,ST.showAll?60:8).forEach(function(x){var r=el("div","mv mv-"+x.kind);
  var a=el("div");var lab=KIND[x.kind]+": "+x.item_name+" "+nn(x.qty)+" "+x.unit;if(x.kind==="count"&&x.qty_before!=null){var df2=Number(x.qty_after)-Number(x.qty_before);lab+=df2?(df2<0?" (عجز ":" (فائض ")+nn(Math.abs(df2))+")":" (مطابق)"}
  a.appendChild(el("b",null,lab));
  a.appendChild(el("span",null,x.by_name+" · "+when(x.created_at)+(x.note?" · "+x.note:"")));r.appendChild(a);
  r.appendChild(el("div","mva","باقي "+nn(x.qty_after)));c2.appendChild(r)});
 if(ST.moves.length>8)c2.appendChild(bt(ST.showAll?"أقل":"عرض الكل","",function(){ST.showAll=!ST.showAll;rerender()}));
 m.appendChild(c2);
}

function alertCard(m,go){
 if(!ST.loaded){if(!ST.loading)load(ST.cafe);return}
 var l=ST.items.filter(low);if(!l.length)return;
 var c=el("div","card invalert");c.appendChild(el("b",null,"مواد قربت تخلص"));
 l.forEach(function(i){c.appendChild(el("div",null,i.name+": باقي "+nn(i.qty)+" "+i.unit+" (الحد "+nn(i.min_qty)+")"))});
 c.onclick=go;c.style.cursor="pointer";m.appendChild(c);
}

window.INV={load:load,card:card,alert:alertCard,state:ST};
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"&&ST.cafe)load(ST.cafe)});
setInterval(function(){if(document.visibilityState==="visible"&&ST.cafe&&!ST.open&&!ST.editing&&!ST.adding)load(ST.cafe)},60000);
})();
