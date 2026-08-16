const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll(".panel,.power-grid article,.steps>div,.speech,.stats div").forEach((x,i)=>{x.style.transitionDelay=(i%6)*60+"ms";io.observe(x)});
const st=document.createElement("style");st.textContent=`.panel,.power-grid article,.steps>div,.speech,.stats div{opacity:0;transform:translateY(25px) rotate(.4deg);transition:opacity .6s ease,transform .6s ease}.in{opacity:1!important;transform:none!important}`;document.head.appendChild(st);
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener("click",e=>{const t=document.querySelector(a.getAttribute("href"));if(t){e.preventDefault();t.scrollIntoView({behavior:"smooth"})}}));

// Email buttons: try to open the mail client, and always copy the address as a reliable fallback
document.querySelectorAll('a[href^="mailto:"]').forEach(a=>{
  const email=a.getAttribute("href").replace("mailto:","").split("?")[0];
  const originalText=a.innerHTML;
  a.addEventListener("click",e=>{
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(email).then(()=>{
        a.innerHTML="EMAIL COPIED ✓";
        setTimeout(()=>{a.innerHTML=originalText},2200);
      }).catch(()=>{});
    }
    // mailto: navigation still proceeds normally as the default/fallback action
  });
});

// Mission lightbox: click a project card or its "VIEW MISSION" button to see it full-size with details
(function(){
  const lb=document.getElementById("missionLightbox");
  if(!lb)return;
  const lbImg=document.getElementById("lightboxImg");
  const lbLabel=document.getElementById("lightboxLabel");
  const lbTitle=document.getElementById("lightboxTitle");
  const lbDetail=document.getElementById("lightboxDetail");
  const lbImpact=document.getElementById("lightboxImpact");
  const lbClose=document.getElementById("lightboxClose");

  function openLightbox(article){
    lbImg.src=article.dataset.img||"";
    lbImg.alt=article.dataset.title||"";
    lbLabel.textContent=article.dataset.label||"";
    lbTitle.textContent=article.dataset.title||"";
    lbDetail.textContent=article.dataset.detail||"";
    const impact=article.dataset.impact||"";
    lbImpact.textContent=impact;
    lbImpact.style.display=impact?"inline-block":"none";
    lb.classList.add("open");
    document.body.style.overflow="hidden";
  }
  function closeLightbox(){
    lb.classList.remove("open");
    document.body.style.overflow="";
  }
  document.querySelectorAll(".panel[data-project]").forEach(article=>{
    article.querySelectorAll(".panel-art, .view-btn").forEach(trigger=>{
      trigger.addEventListener("click",e=>{
        e.preventDefault();
        openLightbox(article);
      });
    });
  });
  lbClose.addEventListener("click",closeLightbox);
  lb.addEventListener("click",e=>{if(e.target===lb)closeLightbox()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeLightbox()});
})();
