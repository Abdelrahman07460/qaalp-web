/* Qaalp · /showroom/ · identity v3 · v7 "the aisle" · TEE8 · 27 Nov 2026
   The page scrolls down, the wall slides across: 25 niches in four aisles. Every product wears the Qaalp mark,
   or the visitor's own logo (it never leaves the browser). "Add to my list" builds a list that goes to sales on WhatsApp.
   No prices (CD, 27 Nov 2026), no package names, no minimums. The WhatsApp number comes from qaalp-core.js. */
(function(){
"use strict";
var Q=window.QAALP;
var html=document.documentElement,rtl=html.dir==="rtl";
html.classList.add("js");
var T=JSON.parse(document.getElementById("srText").textContent);
function qs(s,r){return (r||document).querySelector(s);}
function qsa(s,r){return [].slice.call((r||document).querySelectorAll(s));}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function fill(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m;});}
var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;

var aisle=qs("#aisle"),stage=qs("#stage"),rail=qs("#rail"),track=qs("#track"),bar=qs("#bar"),chipRow=qs("#aisles");
var bays=qsa(".bay",track),prods=qsa(".prod",track),chips=qsa("#aisles a");
var G={railW:0,trackW:0,max:0,y0:0,pos:[],w:0,h:0};
var cur=0,want=0,raf=0;

/* ---------------- the walk: vertical scroll → sideways wall ---------------- */
function startOf(el){var l=el.offsetLeft,w=el.offsetWidth;return rtl?G.trackW-l-w:l;}
function measure(){
  G.railW=rail.clientWidth;G.trackW=track.offsetWidth;G.max=Math.max(0,G.trackW-G.railW);
  aisle.style.height=(stage.offsetHeight+G.max)+"px";
  var st=parseFloat(getComputedStyle(stage).top)||0;
  G.y0=aisle.getBoundingClientRect().top+window.scrollY-st;
  G.pos=bays.map(function(b){var im=qs("img",b);return {el:b,start:startOf(b),w:b.offsetWidth,cat:b.getAttribute("data-cat")||"",img:im,loaded:!im||im.loading==="eager"};});
  var n=qs(".niche",track);if(n){var px=Math.round(n.offsetWidth);prods.forEach(function(p){qs("img",p).sizes=px+"px";});}
  G.w=window.innerWidth;G.h=stage.offsetHeight;
  var sn=qs("#snaps");if(!sn){sn=document.createElement("div");sn.id="snaps";sn.setAttribute("aria-hidden","true");aisle.appendChild(sn);}
  sn.textContent="";
  G.pos.forEach(function(p){var t=p.el.classList.contains("sign")?p.start-Math.max(16,G.railW*0.05):p.start+p.w/2-G.railW/2,i=document.createElement("i");
    i.style.top=Math.round(clamp(t,0,G.max))+"px";sn.appendChild(i);});
}
function paint(){
  track.style.transform="translate3d("+(rtl?cur:-cur).toFixed(1)+"px,0,0)";
  bar.style.setProperty("--p",G.max?(cur/G.max).toFixed(4):"0");
  sense();
}
function tick(){
  raf=0;var d=want-cur;
  if(reduced||Math.abs(d)<0.5)cur=want;else{cur+=d*0.2;raf=requestAnimationFrame(tick);}
  paint();
}
function onScroll(){want=clamp(window.scrollY-G.y0,0,G.max);if(!raf)raf=requestAnimationFrame(tick);}
addEventListener("scroll",onScroll,{passive:true});

/* which aisle you're in, and which images to fetch next */
var lastCat=null;
function sense(){
  var c=cur+G.railW/2,lo=cur-G.railW*0.6,hi=cur+G.railW*2.2,cat="";
  for(var i=0;i<G.pos.length;i++){var p=G.pos[i];
    if(p.start<=c&&p.start+p.w>c)cat=p.cat;
    if(!p.loaded&&p.start<hi&&p.start+p.w>lo){p.img.loading="eager";p.loaded=true;}
  }
  if(cat===lastCat)return;lastCat=cat;
  chips.forEach(function(a){var on=a.getAttribute("data-cat")===cat;a.classList.toggle("on",on);if(on)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");});
  var on=qs("#aisles a.on");
  if(on&&chipRow.scrollWidth>chipRow.clientWidth){var r=on.getBoundingClientRect(),rr=chipRow.getBoundingClientRect();
    if(r.left<rr.left||r.right>rr.right)chipRow.scrollLeft+=(r.left+r.width/2)-(rr.left+rr.width/2);}
}

/* go to a bay: products sit in the middle, aisle signs near the start */
function goTo(el,smooth,align){
  if(!el)return;
  var st=startOf(el),w=el.offsetWidth;
  var p=clamp(align==="start"?st-Math.max(16,G.railW*0.05):st+w/2-G.railW/2,0,G.max),y=G.y0+p;
  if(!smooth||reduced){window.scrollTo(0,y);want=cur=clamp(window.scrollY-G.y0,0,G.max);paint();}
  else window.scrollTo({top:y,behavior:"smooth"});
}
function centreBay(list){var c=cur+G.railW/2,best=0,bd=1e9;
  list.forEach(function(b,i){var d=Math.abs(startOf(b)+b.offsetWidth/2-c);if(d<bd){bd=d;best=i;}});return best;}
chips.forEach(function(a){a.addEventListener("click",function(e){
  var cat=a.getAttribute("data-cat");e.preventDefault();
  goTo(document.getElementById(cat),true,"start");history.replaceState(null,"","#"+cat);Q.track("sr_aisle",{to:cat});
});});
qsa('.bay a[href="#top"]').forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();history.replaceState(null,"",location.pathname+location.search);window.scrollTo({top:0,behavior:reduced?"auto":"smooth"});});});
/* the wall only ever moves by transform: undo any scroll the browser gives the rail (anchor jumps, focus) */
function pinRail(){if(rail.scrollLeft||rail.scrollTop){rail.scrollLeft=0;rail.scrollTop=0;}if(stage.scrollTop)stage.scrollTop=0;}
rail.addEventListener("scroll",pinRail);stage.addEventListener("scroll",pinRail);
/* keyboard: Tab into a product off screen brings it to the middle; arrows walk one bay */
document.addEventListener("focusin",function(e){
  var b=e.target.closest&&e.target.closest(".bay");if(!b||!track.contains(b))return;pinRail();
  var s=startOf(b)-cur;if(s<0||s+b.offsetWidth>G.railW)goTo(b,false,b.classList.contains("sign")?"start":"center");
});
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&!listEl.hidden){closeList(true);return;}
  if(e.altKey||e.ctrlKey||e.metaKey||!listEl.hidden||(e.target.closest&&e.target.closest("input,textarea,select")))return;
  if(e.key!=="ArrowRight"&&e.key!=="ArrowLeft")return;
  var fwd=(e.key==="ArrowRight")!==rtl,i=centreBay(bays),n=clamp(i+(fwd?1:-1),0,bays.length-1);
  if(n!==i){e.preventDefault();goTo(bays[n],true,bays[n].classList.contains("sign")?"start":"center");}
});
var rsT=0;
addEventListener("resize",function(){clearTimeout(rsT);rsT=setTimeout(function(){
  if(window.innerWidth===G.w&&Math.abs(stage.offsetHeight-G.h)<2)return;
  var keep=cur>8?bays[centreBay(bays)]:null;measure();if(keep)goTo(keep,false,"center");else onScroll();
},140);});

/* ---------------- marks: our mark by default, the visitor's logo on request ---------------- */
var DEF=rail.style.getPropertyValue("--logo"),mine=false;
function pop(){if(reduced)return;rail.classList.remove("pop");void rail.offsetWidth;rail.classList.add("pop");}
var fileIn=qs("#logoIn"),mineBtn=qs("#logoReset");
function toast(msg){var t=qs("#toast");t.textContent=msg;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove("on");},3600);}
function readLogo(file){
  if(!file)return;
  if(!/^image\/(png|jpe?g|webp|svg\+xml)$/.test(file.type)||file.size>8e6){toast(T.logoBad);return;}
  var url=URL.createObjectURL(file),img=new Image();
  img.onload=function(){
    try{
      var iw=img.naturalWidth||512,ih=img.naturalHeight||512,k=Math.min(1,640/Math.max(iw,ih));
      var cw=Math.max(1,Math.round(iw*k)),ch=Math.max(1,Math.round(ih*k));
      var c=document.createElement("canvas");c.width=cw;c.height=ch;var x=c.getContext("2d");x.drawImage(img,0,0,cw,ch);
      var d=x.getImageData(0,0,cw,ch),p=d.data,n=cw*ch,clear=0,i;
      for(i=0;i<n;i++)if(p[i*4+3]<200)clear++;
      var useAlpha=clear/n>0.04,bg=0;
      if(!useAlpha){[0,cw-1,(ch-1)*cw,(ch-1)*cw+cw-1].forEach(function(j){bg+=0.299*p[j*4]+0.587*p[j*4+1]+0.114*p[j*4+2];});bg/=4;}
      var minX=cw,minY=ch,maxX=-1,maxY=-1;
      for(i=0;i<n;i++){
        var a=useAlpha?p[i*4+3]:clamp(Math.abs(0.299*p[i*4]+0.587*p[i*4+1]+0.114*p[i*4+2]-bg)*3.2-40,0,255);
        p[i*4]=p[i*4+1]=p[i*4+2]=0;p[i*4+3]=a;
        if(a>24){var xx=i%cw,yy=(i/cw)|0;if(xx<minX)minX=xx;if(xx>maxX)maxX=xx;if(yy<minY)minY=yy;if(yy>maxY)maxY=yy;}
      }
      if(maxX<0){toast(T.logoBad);return;}
      x.putImageData(d,0,0);
      var bw=maxX-minX+1,bh=maxY-minY+1,o=document.createElement("canvas");o.width=bw;o.height=bh;
      o.getContext("2d").drawImage(c,minX,minY,bw,bh,0,0,bw,bh);
      rail.style.setProperty("--logo",'url("'+o.toDataURL("image/png")+'")');rail.style.setProperty("--lar",(bw/bh).toFixed(4));
      mine=true;mineBtn.hidden=false;pop();toast(T.logoOk);sync();Q.track("logo_try",{room:"aisle"});
    }catch(err){toast(T.logoBad);}
    finally{URL.revokeObjectURL(url);}
  };
  img.onerror=function(){URL.revokeObjectURL(url);toast(T.logoBad);};
  img.src=url;
}
fileIn.addEventListener("change",function(){readLogo(fileIn.files&&fileIn.files[0]);fileIn.value="";});
mineBtn.addEventListener("click",function(){rail.style.setProperty("--logo",DEF);rail.style.setProperty("--lar","1.217");mine=false;mineBtn.hidden=true;pop();sync();});

/* ---------------- my list → sales on WhatsApp ---------------- */
var KEY="qaalp_list",ORDER=prods.map(function(p){return p.getAttribute("data-id");}),list=[];
try{list=JSON.parse(sessionStorage.getItem(KEY)||"[]");if(!Array.isArray(list))list=[];}catch(e){list=[];}
list=list.filter(function(id){return ORDER.indexOf(id)>=0;});
function save(){try{sessionStorage.setItem(KEY,JSON.stringify(list));}catch(e){}}
function ordered(){return ORDER.filter(function(id){return list.indexOf(id)>=0;});}
var listEl=qs("#list"),listBtn=qs("#listBtn"),ul=qs("#listUl"),live=qs("#live");
var XSVG=qs("#listClose svg").outerHTML;
function waMsg(){var ids=ordered();if(!ids.length)return T.waGeneric;
  return [T.waHead].concat(ids.map(function(id){return "• "+T.names[id];})).concat(["",mine?T.waMine:T.waSend]).join("\n");}
function thumb(id){var im=qs("#p-"+id+" img");return im?im.src.replace(/_(1024|1600)\.webp/,"_640.webp"):"";}
function sync(){
  qsa(".add",track).forEach(function(b){b.setAttribute("aria-pressed",list.indexOf(b.getAttribute("data-id"))>=0?"true":"false");});
  var ids=ordered();qs("#listN").textContent=ids.length;listBtn.classList.toggle("has",ids.length>0);
  ul.textContent="";
  ids.forEach(function(id){
    var li=document.createElement("li"),th=document.createElement("span"),nm=document.createElement("span"),a=document.createElement("a"),rm=document.createElement("button");
    th.className="th";th.style.backgroundImage='url("'+thumb(id)+'")';th.setAttribute("aria-hidden","true");
    nm.className="nm";a.href="#p-"+id;a.textContent=T.names[id];a.setAttribute("data-go",id);nm.appendChild(a);
    rm.type="button";rm.className="rm";rm.setAttribute("data-id",id);rm.setAttribute("aria-label",fill(T.removeAria,{name:T.names[id]}));rm.innerHTML=XSVG;
    li.appendChild(th);li.appendChild(nm);li.appendChild(rm);ul.appendChild(li);
  });
  qs("#listEmpty").hidden=ids.length>0;qs("#listClear").hidden=!ids.length;
  var href=Q.waHref(waMsg());qs("#send").href=href;qsa('[data-wa="outro"]').forEach(function(a){a.href=href;});
}
function toggle(id){
  var i=list.indexOf(id),adding=i<0;if(adding)list.push(id);else list.splice(i,1);
  save();sync();live.textContent=fill(adding?T.addedLive:T.removedLive,{name:T.names[id]});
  if(adding&&!reduced){listBtn.classList.remove("bump");void listBtn.offsetWidth;listBtn.classList.add("bump");}
  Q.track(adding?"sr_add":"sr_remove",{kit:id});
}
qsa(".add",track).forEach(function(b){b.setAttribute("aria-label",fill(T.addAria,{name:T.names[b.getAttribute("data-id")]}));
  b.addEventListener("click",function(){toggle(b.getAttribute("data-id"));});});
function openList(){listEl.hidden=false;listBtn.setAttribute("aria-expanded","true");qs("#listClose").focus();}
function closeList(back){if(listEl.hidden)return;listEl.hidden=true;listBtn.setAttribute("aria-expanded","false");if(back)listBtn.focus();}
listBtn.addEventListener("click",function(){if(listEl.hidden)openList();else closeList(false);});
qs("#listClose").addEventListener("click",function(){closeList(true);});
qs("#listClear").addEventListener("click",function(){list=[];save();sync();live.textContent="";closeList(true);});
ul.addEventListener("click",function(e){
  var rm=e.target.closest(".rm");if(rm){toggle(rm.getAttribute("data-id"));if(!list.length)closeList(true);else{var f=qs(".rm",ul);if(f)f.focus();}return;}
  var a=e.target.closest("[data-go]");if(a){e.preventDefault();closeList(false);goTo(document.getElementById("p-"+a.getAttribute("data-go")),true,"center");}
});
document.addEventListener("click",function(e){if(!listEl.hidden&&!listEl.contains(e.target)&&!listBtn.contains(e.target))closeList(false);});

qsa("[data-wa]").forEach(function(a){if(a.id!=="send"&&a.getAttribute("data-wa")!=="outro")a.href=Q.waHref(T.waGeneric);a.target="_blank";a.rel="noopener";});
document.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest("[data-wa]");if(!a)return;var w=a.getAttribute("data-wa");
  if(w==="showroom"||w==="outro")Q.track("generate_lead",{method:"whatsapp",placement:w==="outro"?"showroom-end":"showroom",kit:String(list.length)});
  else Q.track("whatsapp_click",{placement:w});
});

/* ---------------- boot ---------------- */
function hashTarget(hash){
  var h=(hash||"").slice(1),q=new URLSearchParams(location.search).get("room");
  if(!h&&q)h=q==="pizza"?"p-pizza":q==="food"?"food":"";
  var el=h&&/^[a-z0-9-]+$/.test(h)?document.getElementById(h):null;
  return el&&track.contains(el)&&el.id!=="top"?el:null;
}
function goHash(el){goTo(el,false,el.classList.contains("sign")?"start":"center");}
/* a deep link (#p-pizza, #drinks): take the fragment off until the page has loaded, or the browser keeps
   "scrolling to the fragment" and fights the walk; put it back afterwards */
var bootHash=location.hash,bootEl=hashTarget(bootHash);
if(bootEl)history.replaceState(null,"",location.pathname+location.search);
measure();pinRail();sync();
if(bootEl)goHash(bootEl);else{want=cur=clamp(window.scrollY-G.y0,0,G.max);paint();}
addEventListener("hashchange",function(){pinRail();var el=hashTarget(location.hash);if(el)goHash(el);});
addEventListener("load",function(){
  var keep=bootEl||(cur>8?bays[centreBay(bays)]:null);measure();pinRail();
  if(keep)goHash(keep);else onScroll();
  if(bootEl)setTimeout(function(){history.replaceState(null,"",location.pathname+location.search+bootHash);bootEl=null;},0);
});
})();
