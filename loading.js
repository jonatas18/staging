/* ==========================================================================
   loading.js — Sistema Global de Carregamento (site principal)
   Sem bibliotecas. Não bloqueia a thread principal. Não usa porcentagens
   fictícias nem atrasos artificiais. Respeita prefers-reduced-motion
   (as animações são desligadas pelo CSS). Expõe window.Loading.
   ========================================================================== */
(function(){
"use strict";

/* ---------- barra de topo (indeterminada) ---------- */
var barEl=null, barTimer=null, barCap=null, barOn=false;
function barElGet(){
  if(barEl) return barEl;
  barEl=document.createElement("div");
  barEl.id="ld-topbar"; barEl.setAttribute("aria-hidden","true");
  (document.body||document.documentElement).appendChild(barEl);
  return barEl;
}
function barShow(){
  if(barOn) return; barOn=true;
  try{ barElGet().classList.add("ld-on"); }catch(e){}
  /* segurança: a barra nunca fica presa na tela */
  clearTimeout(barCap);
  barCap=setTimeout(barDone,15000);
}
function barDone(){
  clearTimeout(barTimer); barTimer=null; clearTimeout(barCap);
  if(!barOn) return; barOn=false;
  try{ var el=document.getElementById("ld-topbar"); if(el) el.classList.remove("ld-on"); }catch(e){}
}
function barStart(){
  /* só aparece se o carregamento passar de 300 ms: operações
     instantâneas não mostram a barra */
  if(barOn||barTimer) return;
  barTimer=setTimeout(function(){ barTimer=null; barShow(); },300);
}

/* ---------- vigia de skeleton: a barra acompanha os dados ---------- */
/* Enquanto houver placeholder .sk na página, os dados ainda estão
   carregando. Quando o último some (dados chegaram), a barra termina.
   Não toca na lógica de carregamento das páginas: só observa. */
var skObs=null, skDone=false;
function temSkeleton(){ try{ return !!document.querySelector(".sk"); }catch(e){ return false; } }
function vigiarSkeleton(){
  if(skDone) return;
  if(!temSkeleton()){ skDone=true; barDone(); return; }
  barStart();
  if(!("MutationObserver" in window)){ setTimeout(barDone,8000); return; }
  skObs=new MutationObserver(function(){
    if(!temSkeleton()){
      skDone=true; barDone();
      try{ skObs.disconnect(); }catch(e){}
    }
  });
  try{ skObs.observe(document.body,{childList:true,subtree:true}); }catch(e){}
  setTimeout(function(){
    try{ if(skObs) skObs.disconnect(); }catch(e){}
    skDone=true; barDone();
  },60000);
}

/* ---------- barra também em navegações internas ---------- */
function norm(p){
  p=(p||"").replace(/\/index\.html$/,"/");
  if(p==="") p="/";
  return p;
}
document.addEventListener("click",function(e){
  try{
    var a=e.target&&e.target.closest?e.target.closest("a"):null;
    if(!a) return;
    if(a.hasAttribute("download")||a.getAttribute("target")==="_blank") return;
    var href=a.getAttribute("href");
    if(!href) return;
    if(href.charAt(0)==="#"||href.indexOf("mailto:")===0||href.indexOf("tel:")===0||href.indexOf("javascript:")===0) return;
    var url;
    try{ url=new URL(href,location.href); }catch(err){ return; }
    if(url.origin!==location.origin) return; /* só navegação interna */
    if(norm(url.pathname)===norm(location.pathname)&&!url.search) return; /* mesma página: o rodapé já rola suave */
    barStart(); /* some sozinha ao descarregar a página */
  }catch(err){}
});

/* ---------- dot loading em botões ---------- */
function dotOn(btn,texto){
  if(!btn) return;
  try{
    if(texto!=null) btn.textContent=texto;
    btn.classList.add("ld-dots");
    btn.disabled=true;
    btn.setAttribute("aria-busy","true");
  }catch(e){}
}
function dotOff(btn,texto){
  if(!btn) return;
  try{
    btn.classList.remove("ld-dots");
    btn.disabled=false;
    btn.removeAttribute("aria-busy");
    if(texto!=null) btn.textContent=texto;
  }catch(e){}
}

/* ---------- estados de carregamento ---------- */
/* estado(el, tipo, opts): renderiza um estado num contêiner.
   tipo: "carregando" | "erro" | "vazio" | "tempo" | "offline" | "ok"
   opts: {texto, acao (rótulo do botão), aoTentar (função do botão)}
   "ok" remove o estado. Define aria-busy/aria-live no contêiner. */
var ESTADOS={
  carregando:{cls:"",titulo:"Carregando…"},
  erro:{cls:"ld-estado-erro",titulo:"Não foi possível carregar."},
  vazio:{cls:"",titulo:"Nenhum resultado encontrado."},
  tempo:{cls:"ld-estado-tempo",titulo:"A consulta demorou demais."},
  offline:{cls:"ld-estado-offline",titulo:"Você está sem conexão."}
};
/* Páginas em inglês (/en/) usam os mesmos textos traduzidos; o idioma vem
   do <html lang> da página, que já é "en" nas versões inglesas. */
try{
  if(document.documentElement&&document.documentElement.lang==="en"){
    ESTADOS={
      carregando:{cls:"",titulo:"Loading…"},
      erro:{cls:"ld-estado-erro",titulo:"Could not load."},
      vazio:{cls:"",titulo:"No results found."},
      tempo:{cls:"ld-estado-tempo",titulo:"The request took too long."},
      offline:{cls:"ld-estado-offline",titulo:"You are offline."}
    };
  }
}catch(e){}
function estado(el,tipo,opts){
  try{
    if(typeof el==="string") el=document.getElementById(el);
    if(!el) return;
    opts=opts||{};
    el.setAttribute("aria-live","polite");
    if(tipo==="ok"){
      var velho=el.querySelector(".ld-estado");
      if(velho) velho.remove();
      el.setAttribute("aria-busy","false");
      return;
    }
    var cfg=ESTADOS[tipo]||ESTADOS.erro;
    el.setAttribute("aria-busy",tipo==="carregando"?"true":"false");
    var html='<div class="ld-estado '+cfg.cls+'" role="status">'+
      (opts.texto||cfg.titulo)+
      (opts.acao?'<br><button type="button" class="ld-retry">'+opts.acao+'</button>':"")+
      '</div>';
    el.innerHTML=html;
    if(opts.acao&&typeof opts.aoTentar==="function"){
      var b=el.querySelector(".ld-retry");
      if(b) b.addEventListener("click",opts.aoTentar);
    }
  }catch(e){}
}

/* ---------- tela de carregamento institucional ---------- */
/* Só aparece se a operação passar de 300 ms; some sozinha em no máximo
   5 s. Use só onde um carregamento inicial realmente exigir. */
var telaEl=null, telaTimer=null, telaCap=null;
var TELA_NOME="Teste de Velocidade";
var TELA_LOGO='<svg class="ld-logo" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#0f1722"/><path d="M12 42a20 20 0 0 1 40 0" fill="none" stroke="#38bdf8" stroke-width="6" stroke-linecap="round"/><path d="M32 42 42 26" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="42" r="5" fill="#fff"/></svg>';
function telaMostrar(){
  if(telaEl||telaTimer) return;
  telaTimer=setTimeout(function(){
    telaTimer=null;
    if(telaEl||!document.body) return;
    telaEl=document.createElement("div");
    telaEl.id="ld-tela";
    telaEl.setAttribute("role","status");
    telaEl.setAttribute("aria-label","Carregando");
    telaEl.innerHTML=TELA_LOGO+'<div class="ld-nome">'+TELA_NOME+'</div><div class="ld-bar"></div>';
    document.body.appendChild(telaEl);
    telaCap=setTimeout(telaEsconder,5000);
  },300);
}
function telaEsconder(){
  clearTimeout(telaTimer); telaTimer=null; clearTimeout(telaCap);
  if(!telaEl) return;
  var el=telaEl; telaEl=null;
  try{
    el.classList.add("ld-off");
    setTimeout(function(){ try{ el.remove(); }catch(e){} },450);
  }catch(e){ try{ el.remove(); }catch(_){} }
}

/* ---------- sem conexão: a barra não fica presa ---------- */
window.addEventListener("offline",function(){ barDone(); });

/* ---------- estado do teste: aria-busy no medidor ---------- */
window.addEventListener("teste-estado",function(ev){
  try{
    var g=document.querySelector(".gauge");
    if(g) g.setAttribute("aria-busy",ev&&ev.detail==="testando"?"true":"false");
  }catch(e){}
});

/* ---------- início ---------- */
if(document.readyState==="loading"){
  document.addEventListener("DOMContentLoaded",vigiarSkeleton);
}else{
  vigiarSkeleton();
}

window.Loading={
  bar:{start:barStart,done:barDone,mostrar:barShow},
  dotOn:dotOn,
  dotOff:dotOff,
  estado:estado,
  tela:{mostrar:telaMostrar,esconder:telaEsconder}
};
})();
