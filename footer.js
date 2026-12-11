// Rodapé: o link da página atual não recarrega a página.
// Em vez disso, rola a página para o topo gradualmente.
// Na página principal, o link "Teste de velocidade" rola para o topo.
(function(){
  try{
    function norm(p){
      p = (p || "").replace(/\/index\.html$/, "/");
      if (p === "") p = "/";
      return p;
    }
    var here = norm(window.location.pathname);
    var links = document.querySelectorAll(".foot nav a");
    links.forEach(function(a){
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) !== "/") return;
      if (norm(href) === here) {
        a.addEventListener("click", function(e){
          e.preventDefault();
          window.scrollTo({top: 0, behavior: "smooth"});
        });
      }
    });
  }catch(e){}
})();

// Ao abrir uma página pelo rodapé (ou por qualquer link), ela começa no topo,
// e não na última rolagem. O navegador não restaura a rolagem anterior.
(function(){
  try{
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }catch(e){}
  function toTop(){
    try{
      if (!window.location.hash) window.scrollTo({top: 0, left: 0, behavior: "instant"});
    }catch(e){}
  }
  toTop();
  if (document.readyState === "complete") {
    toTop();
  } else {
    window.addEventListener("load", toTop);
  }
})();

// Tudo que precisa ser carregado aparece gradualmente (fade-in):
// a página inteira ao abrir, e cada bloco carregado do Firebase
// (histórico, indicadores da avaliação, ranking e estatísticas)
// na primeira vez que o conteúdo chega. Atualizações depois disso
// não repetem a animação.
(function(){
  try{
    var st=document.createElement("style");
    st.textContent="@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}.fade-load{animation:fadeIn .7s ease both}@media (prefers-reduced-motion:reduce){.fade-load{animation:none}}";
    document.head.appendChild(st);
    function fade(el){
      if(!el||el.__faded)return;
      el.__faded=true;
      el.classList.add("fade-load");
      // O fill "both" da animação deixa o transform:translateY(0) aplicado
      // para sempre; qualquer transform (mesmo 0) faz o elemento virar o
      // bloco de contenção dos descendentes position:fixed, o que quebra a
      // centralização de modais dentro dele. Remove a classe quando a
      // animação termina: o estado natural (opacidade 1, sem transform) é
      // idêntico ao estado final da animação, então nada muda no visual.
      el.addEventListener("animationend",function h(){
        el.removeEventListener("animationend",h);
        el.classList.remove("fade-load");
      });
    }
    function fadeMain(){
      var m=document.querySelector("main");
      if(m)fade(m);
    }
    if(document.readyState==="loading"){
      document.addEventListener("DOMContentLoaded",fadeMain);
    }else{
      fadeMain();
    }
    var sels=["#hist","#dist","#aspavg","#rankTable","#stats"];
    var done={};
    function check(){
      var allDone=true;
      for(var i=0;i<sels.length;i++){
        var sel=sels[i];
        if(done[sel])continue;
        var el=document.querySelector(sel);
        if(!el){allDone=false;continue;}
        var has=false;
        if(el.children&&el.children.length>0)has=true;
        else if(el.textContent&&el.textContent.trim()!==""&&el.textContent.trim()!=="–"&&el.textContent.indexOf("Carregando")<0)has=true;
        if(has){fade(el);done[sel]=true;}
        else{allDone=false;}
      }
      return allDone;
    }
    if(check())return;
    if(!("MutationObserver" in window))return;
    var obs=new MutationObserver(function(){
      if(check()){try{obs.disconnect();}catch(e){}}
    });
    obs.observe(document.body,{childList:true,subtree:true,characterData:true});
    setTimeout(function(){try{obs.disconnect();}catch(e){}},60000);
  }catch(e){}
})();


// Presença em tempo real: marca esta aba como online no Admin.
// Cada aba cria um registro em private/presence que o servidor apaga
// sozinho quando a aba fecha ou a conexão cai (onDisconnect).
// Reage a reconexões via .info/connected, então a contagem volta
// sozinha se a rede cair e voltar.
// Batimento (heartbeat) a cada 60 s renova o horário do registro, e o
// Admin só conta registros recentes — assim, mesmo que a limpeza por
// desconexão atrase, um registro parado não infla a contagem.
// O campo "estado" diz se o visitante está fazendo o teste ("testando")
// ou só navegando ("navegando"); a página principal avisa por meio do
// evento "teste-estado".
(function(){
  try{
    var iniciado=false;
    var presencaRef=null;
    var estadoAtual="navegando";
    function marcar(){
      try{
        if(!window.firebase||!firebase.database||!firebase.auth||!firebase.auth().currentUser)return;
        presencaRef=firebase.database().ref("private/presence").push();
        presencaRef.onDisconnect().remove();
        presencaRef.set({at:new Date().toISOString(), estado:estadoAtual});
      }catch(e){}
    }
    function batimento(){
      try{
        if(presencaRef) presencaRef.update({at:new Date().toISOString()});
      }catch(e){}
    }
    function atualizarEstado(estado){
      estadoAtual=estado;
      try{
        if(presencaRef) presencaRef.update({estado:estado});
      }catch(e){}
    }
    function observar(){
      if(iniciado)return; iniciado=true;
      try{
        if(!window.firebase||!firebase.database)return;
        firebase.database().ref(".info/connected").on("value",function(snap){
          if(snap.val()===true)marcar();
        });
        window.addEventListener("teste-estado",function(ev){
          var e=ev&&ev.detail;
          if(e==="testando"||e==="navegando")atualizarEstado(e);
        });
        setInterval(batimento,60000);
      }catch(e){}
    }
    if(window.firebase&&firebase.auth&&firebase.auth().currentUser){observar();}
    else{window.addEventListener("fb-ready",observar);}
  }catch(e){}
})();
