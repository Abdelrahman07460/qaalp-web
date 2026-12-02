/* Qaalp · built 2026-11-27 by TEE8 */
/* Qaalp · shared core · qaalp.com · TEE8 · identity v3 · Nov 2026
   Loaded by every page before its own script. CONFIG is the only block sales/ops touch.
   NO PRICES on the site (CD ruling, 27 Nov 2026): the homepage quote list and the showroom shelves
   only collect what the buyer needs and hand it to sales on WhatsApp. No minimum quantities and no
   package names either (CD ruling, 23 Nov 2026). */
(function(){
"use strict";
var CONFIG={
  whatsapp:"201120090004",   /* sales number (Qaalp WhatsApp Business, +20 112 009 0004; CD 27 Nov 2026), international digits only. Blank = WhatsApp asks who to send to. */
  ga4:"",                 /* GA4 Measurement ID, e.g. "G-XXXXXXX". Blank = off. */
  pixel:"",               /* Meta Pixel ID. Blank = off. */
  methods:{stock:{},print:{},custom:{}},   /* stock + your stamp · printed with your design · custom-made */
  /* what can go in every order, and what is ticked to start with */
  items:{
    fashion:[{id:"bag",on:1},{id:"mailer",on:0},{id:"tissue",on:1},{id:"seal",on:1},{id:"card",on:1}],
    food:[{id:"fbag",on:1},{id:"meal",on:1},{id:"pizza",on:0},{id:"burger",on:0},{id:"wrap",on:1},{id:"fseal",on:0}]
  }
};
/* the ids ticked in an items map, in catalogue order */
function picked(seg,itemsOn){var ids=[];CONFIG.items[seg].forEach(function(it){if(itemsOn[it.id])ids.push(it.id);});return ids;}
/* cookieless first-party counter: one line per event, no IP, no cookie, no ID */
function beacon(ev,params){
  try{
    var p=params||{},d={e:String(ev).slice(0,32),p:location.pathname.slice(0,40),
      k:String(p.kit||p.method||p.placement||p.film||p.to||p.room||"").slice(0,24),
      r:document.referrer&&document.referrer.indexOf(location.host)<0?document.referrer.replace(/^https?:\/\//,"").split("/")[0].slice(0,40):"",
      m:matchMedia("(max-width:760px)").matches?"m":"d"};
    if(navigator.sendBeacon)navigator.sendBeacon("/e.php",new Blob([new URLSearchParams(d).toString()],{type:"application/x-www-form-urlencoded"}));
  }catch(e){}
}
function track(ev,p){try{if(window.gtag)window.gtag("event",ev,p||{});}catch(e){}beacon(ev,p);}
if(CONFIG.ga4){
  window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments);};
  window.gtag("js",new Date());window.gtag("config",CONFIG.ga4);
  var gs=document.createElement("script");gs.async=true;gs.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(CONFIG.ga4);document.head.appendChild(gs);
}
if(CONFIG.pixel){
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
  window.fbq("init",CONFIG.pixel);window.fbq("track","PageView");
}
/* WhatsApp: first-touch attribution so sales sees which ad started the chat */
var ATTR={};
try{ATTR=JSON.parse(sessionStorage.getItem("qaalp_attr")||"null");
 if(!ATTR){var sp=new URLSearchParams(location.search);ATTR={s:sp.get("utm_source")||"",c:sp.get("utm_campaign")||"",r:document.referrer&&document.referrer.indexOf(location.host)<0?document.referrer.replace(/^https?:\/\//,"").split("/")[0]:""};sessionStorage.setItem("qaalp_attr",JSON.stringify(ATTR));}
}catch(e){ATTR=ATTR||{};}
function waHref(msg){
  var parts=[ATTR.s,ATTR.c].filter(Boolean);if(!parts.length&&ATTR.r)parts=[ATTR.r];
  var n=(CONFIG.whatsapp||"").replace(/\D/g,"");
  return "https://wa.me/"+n+"?text="+encodeURIComponent(msg+(parts.length?"\nRef: "+parts.join(" / ").slice(0,60):""));
}
/* fonts load off the critical path: the sheet ships as media="print" and is switched on here */
[].forEach.call(document.querySelectorAll("link[data-fonts]"),function(l){l.media="all";});
window.QAALP={CONFIG:CONFIG,picked:picked,track:track,waHref:waHref};
beacon("view");
})();
