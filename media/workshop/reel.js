(() => {
  const videos=[...document.querySelectorAll('.workshop-clip video[data-src]')];
  if(!videos.length||!('IntersectionObserver' in window))return;
  const still=matchMedia('(prefers-reduced-motion:reduce)');
  const visible=new Set();
  function shouldPlay(v){
    return visible.has(v) && !document.hidden && !still.matches && navigator.connection?.saveData!==true;
  }
  function sync(video){
    if(!shouldPlay(video)){
      if(!video.paused)video.pause();
      if(still.matches)delete video.dataset.ready;
      return;
    }
    if(video.ended||video.error)return;
    video.muted=true;
    if(!video.hasAttribute('src'))video.src=video.dataset.src;
    video.play().catch(()=>{if(video.error)delete video.dataset.ready;});
  }
  const observer=new IntersectionObserver(entries=>{
    for(const {target,intersectionRatio} of entries){
      if(intersectionRatio>=.44)visible.add(target);else visible.delete(target);
      sync(target);
    }
  },{threshold:[0,.44]});
  for(const v of videos){
    v.addEventListener('playing',()=>{if(shouldPlay(v))v.dataset.ready='';else v.pause();});
    v.addEventListener('error',()=>{delete v.dataset.ready;});
    observer.observe(v);
  }
  document.addEventListener('visibilitychange',()=>videos.forEach(sync));
  still.addEventListener('change',()=>videos.forEach(sync));
})();