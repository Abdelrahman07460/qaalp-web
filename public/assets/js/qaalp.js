/* Qaalp · built 2026-11-27 by TEE8 */
/* Qaalp · qaalp.com · homepage · identity v3 · TEE8 · Nov 2026
   Reads the WhatsApp number and tracking from qaalp-core.js. No prices on the site (CD, 27 Nov 2026). */
(function(){
"use strict";
var Q=window.QAALP,CONFIG=Q.CONFIG,html=document.documentElement;
html.classList.add("js");
var lang=html.lang==="ar"?"ar":"en";
var J=JSON.parse(document.getElementById("qText").textContent);
var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
var lite=false;try{var cn=navigator.connection;lite=!!(cn&&(cn.saveData||/(^|-)2g|3g/.test(cn.effectiveType||"")));}catch(e){}
function qs(s,r){return (r||document).querySelector(s);}
function qsa(s,r){return [].slice.call((r||document).querySelectorAll(s));}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function fmt(n){var v=Math.round(n*10)/10;return v.toLocaleString("en-US",{maximumFractionDigits:1});}
function fill(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m;});}

/* ---------------- header ---------------- */
var nav=qs("#nav"),burger=qs("#burger"),links=qs("#links");
function menu(open){links.classList.toggle("open",open);burger.setAttribute("aria-expanded",open?"true":"false");}
burger.addEventListener("click",function(){menu(!links.classList.contains("open"));});
links.addEventListener("click",function(e){if(e.target.closest("a"))menu(false);});
document.addEventListener("keydown",function(e){if(e.key==="Escape")menu(false);});

/* ---------------- films: full screen, playing on open, looping ---------------- */
var vids=qsa(".film video");
function stopAll(){vids.forEach(function(v){try{v.pause();v.removeAttribute("autoplay");}catch(e){}});}
if(reduced||lite){
  /* still frames only: keep the poster, never download the film */
  vids.forEach(function(v){v.preload="none";qsa("source",v).forEach(function(x){x.removeAttribute("src");});try{v.load();}catch(e){}});stopAll();
}else{
  vids.forEach(function(v){
    v.muted=true;v.playsInline=true;
    v.addEventListener("playing",function(){v.closest(".film").classList.add("ready");},{once:true});
  });
  /* each film plays while it is on screen and pauses when it leaves (saves battery) */
  if("IntersectionObserver" in window){
    var vio=new IntersectionObserver(function(en){en.forEach(function(x){var v=x.target;
      if(x.isIntersecting){if(v.preload==="none"){v.preload="auto";try{v.load();}catch(e){}}var p=v.play();if(p&&p.catch)p.catch(function(){});}
      else{try{v.pause();}catch(e){}}});},{threshold:0.15});
    vids.forEach(function(v){vio.observe(v);});
  }else vids.forEach(function(v){var p=v.play();if(p&&p.catch)p.catch(function(){});});
  /* some phones block autoplay until the first touch */
  addEventListener("touchstart",function(){vids.forEach(function(v){var r=v.getBoundingClientRect();if(v.paused&&r.bottom>0&&r.top<innerHeight){var p=v.play();if(p&&p.catch)p.catch(function(){});}});},{passive:true,once:true});
  var first=vids[0];if(first)first.addEventListener("ended",function(){Q.track("film_complete",{film:"fold"});},{once:true});
}

/* ---------------- quote list: what goes in every order, sent to sales (no prices) ---------------- */
var S={seg:"fashion",method:"print",finish:{print:"c1",custom:"print"},orders:300,ship:"cairo",restock:"4w",items:{fashion:{},food:{}}};
["fashion","food"].forEach(function(sg){CONFIG.items[sg].forEach(function(it){S.items[sg][it.id]=!!it.on;});});
var form=qs("#calc");
function opt(name,val,label,on){return '<label class="opt'+(on?" on":"")+'"><input type="radio" name="'+name+'" value="'+val+'"'+(on?" checked":"")+'><span>'+label+'</span></label>';}
function setRadio(name,val){var i=qs('#calc input[name="'+name+'"][value="'+val+'"]');if(i){i.checked=true;}qsa('#calc input[name="'+name+'"]').forEach(function(x){x.closest(".opt").classList.toggle("on",x.checked);});}
function renderItems(){
  qs("#items").innerHTML=CONFIG.items[S.seg].map(function(it){var on=!!S.items[S.seg][it.id];
    return '<label class="check'+(on?" on":"")+'"><input type="checkbox" value="'+it.id+'"'+(on?" checked":"")+'><span>'+J.item[it.id]+'</span></label>';}).join("");
}
function renderFinish(){
  var box=qs("#finish"),note=qs("#finishNote");
  if(S.method==="stock"){box.innerHTML="";box.hidden=true;note.textContent=J.stockNote;return;}
  var opts=S.method==="print"?["c1","c2"]:["print","foil","deboss"];
  box.hidden=false;note.textContent="";
  box.innerHTML=opts.map(function(o){return opt("finish",o,J.finish[o],S.finish[S.method]===o);}).join("");
}
function renderShip(){
  var sel=qs("#ship"),opts=["cairo","egypt"].concat(S.seg==="fashion"?["ksa"]:[]);
  if(opts.indexOf(S.ship)<0)S.ship="cairo";
  sel.innerHTML=opts.map(function(v){return '<option value="'+v+'"'+(S.ship===v?" selected":"")+'>'+J.ship[v]+'</option>';}).join("");
}
function posToOrders(p){var v=20*Math.pow(500,p/1000);var st=v<200?10:v<1000?25:v<3000?50:100;return Math.round(v/st)*st;}
function ordersToPos(o){return Math.round(1000*Math.log(clamp(o,20,10000)/20)/Math.log(500));}
function ids(){return Q.picked(S.seg,S.items[S.seg]);}
function methodText(){return J.method[S.method]+(S.method==="stock"?"":" · "+J.finish[S.finish[S.method]]);}
function itemsText(){return ids().map(function(id){return J.item[id];}).join(lang==="ar"?"، ":", ");}
function waMessage(){
  if(!ids().length)return J.waGeneric;
  var o={seg:J.seg[S.seg],method:methodText(),orders:fmt(S.orders),items:itemsText(),ship:J.ship[S.ship],restock:J.restock[S.restock]};
  return J.waLines.map(function(l){return fill(l,o);}).join("\n");
}
function update(){
  var none=!ids().length;
  qs("#ordersOut").textContent=fmt(S.orders);
  qs("#rSeg").textContent=J.seg[S.seg];
  qs("#rMethod").textContent=methodText();
  qs("#rItems").textContent=none?"—":itemsText();
  qs("#rOrders").textContent=fmt(S.orders);
  qs("#rShip").textContent=J.ship[S.ship];
  qs("#rRestock").textContent=J.restock[S.restock];
  qs("#rLead").textContent=J.lead[S.method];
  qs("#adv").textContent=none?J.none:"";
  qs("#calcWa").href=Q.waHref(waMessage());
}
var chT=0;function changed(){clearTimeout(chT);chT=setTimeout(function(){Q.track("calc_change",{method:S.method});},1500);}
if(form){
  form.addEventListener("submit",function(e){e.preventDefault();});
  form.addEventListener("change",function(e){
    var t=e.target;
    if(t.name==="seg"){S.seg=t.value;setRadio("seg",t.value);renderItems();renderShip();}
    else if(t.name==="method"){S.method=t.value;setRadio("method",t.value);renderFinish();}
    else if(t.name==="finish"){S.finish[S.method]=t.value;setRadio("finish",t.value);}
    else if(t.type==="checkbox"){S.items[S.seg][t.value]=t.checked;t.closest(".check").classList.toggle("on",t.checked);}
    else if(t.id==="ship")S.ship=t.value;
    else if(t.id==="restock")S.restock=t.value;
    update();changed();
  });
  qs("#orders").addEventListener("input",function(e){S.orders=posToOrders(+e.target.value);update();changed();});
  qs("#orders").value=ordersToPos(S.orders);
  renderItems();renderFinish();renderShip();update();
}
/* "Quote this" buttons set the list, then scroll to it */
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-pick]");if(!b||!form)return;
  e.preventDefault();
  var pick=b.getAttribute("data-pick");
  if(pick==="pizza"){
    S.seg="food";setRadio("seg","food");
    CONFIG.items.food.forEach(function(it){S.items.food[it.id]=(it.id==="pizza"||it.id==="burger"||it.id==="fseal");});
    renderItems();renderShip();
  }else if(CONFIG.methods[pick]){S.method=pick;setRadio("method",pick);renderFinish();}
  update();
  qs("#quote").scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"});
  Q.track("calc_pick",{method:pick});
});

/* ---------------- WhatsApp ---------------- */
qsa("[data-wa]").forEach(function(a){
  if(a.id==="calcWa")return;
  a.href=Q.waHref(a.getAttribute("data-wa")==="pizza"?J.waPizza:J.waGeneric);a.target="_blank";a.rel="noopener";
});
document.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest("[data-wa]");if(!a)return;
  if(a.id==="calcWa"){Q.track("generate_lead",{method:"whatsapp",placement:"calc",segment:S.seg,items:ids().length});try{if(window.fbq)window.fbq("track","Lead");}catch(err){}}
  else{Q.track("whatsapp_click",{placement:a.getAttribute("data-wa")});try{if(window.fbq)window.fbq("track","Contact");}catch(err){}}
});

/* ---------------- phone action bar + header line ---------------- */
var seen={top:true,quote:false,talk:false};
if("IntersectionObserver" in window){
  var bio=new IntersectionObserver(function(en){en.forEach(function(x){seen[x.target.id]=x.isIntersecting;});html.classList.toggle("mbar-on",!seen.top&&!seen.quote&&!seen.talk);},{threshold:0.02});
  ["top","quote","talk"].forEach(function(id){var el=qs("#"+id);if(el)bio.observe(el);});
}
addEventListener("scroll",function(){nav.classList.toggle("scrolled",scrollY>8);},{passive:true});

/* ---------------- reveals (content is visible without script) ---------------- */
if(!reduced&&"IntersectionObserver" in window){
  var rio=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");rio.unobserve(x.target);}});},{threshold:0.06,rootMargin:"0px 0px -6% 0px"});
  qsa(".rv").forEach(function(el){
    var r=el.getBoundingClientRect();if(r.top<innerHeight)el.classList.add("in");else rio.observe(el);
  });
}else qsa(".rv").forEach(function(el){el.classList.add("in");});
})();
