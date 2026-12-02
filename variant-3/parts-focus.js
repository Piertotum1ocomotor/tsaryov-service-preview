(() => {
  const section=document.getElementById('parts'), pick=section?.querySelector('.parts-pick');
  if(!pick)return;
  const buttons=[...pick.querySelectorAll('button')], result=pick.querySelector('.parts-pick-result'), image=result.querySelector('svg'), info=result.querySelector('p');
  const details={
    brakes:{crop:'1240 92 350 218',x:1440,y:245,rx:190,ry:240,text:'Тормозные диски. Подбираем детали тормозной системы по VIN.'},
    filter:{crop:'820 225 290 188',x:959,y:355,rx:126,ry:145,text:'Масляный фильтр. Подбор зависит от двигателя и регламента ТО.'},
    plugs:{crop:'1214 420 300 145',x:1357,y:495,rx:150,ry:66,text:'Свечи зажигания. Подбираем по двигателю автомобиля.'}
  };
  const small=matchMedia('(max-width:45rem)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let part=null, post=0;
  function place(){
    if(!part)return;
    const d=details[part], w=section.clientWidth,h=section.clientHeight;
    const s=Math.max(w/1700,h/567), dx=(w-1700*s)*(small.matches ? .79 : .5);
    const dy=small.matches?h-567*s-3*parseFloat(getComputedStyle(document.documentElement).fontSize):(h-567*s)*.59;
    [d.x*s+dx,d.y*s+dy,d.rx*s,d.ry*s].forEach((x,i)=>section.style.setProperty(['--spot-x','--spot-y','--spot-rx','--spot-ry'][i],x+'px'));
  }
  function show(key) {
    part=key;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.part===key)));
    if(!key){ delete section.dataset.detail; result.hidden=true;return; }
    image.setAttribute('viewBox',details[key].crop);
    result.hidden=false;
    info.textContent=details[key].text;
    place();section.dataset.detail=key;
    cancelAnimationFrame(post);
    result.classList.remove('is-changing');
    if(!reduced.matches) post=requestAnimationFrame(()=>result.classList.add('is-changing'));
  }
  buttons.forEach(b=>b.addEventListener('click',()=>show(part===b.dataset.part?null:b.dataset.part)));
  if('ResizeObserver' in window)new ResizeObserver(place).observe(section);else window.addEventListener('resize',place);
  pick.hidden=false;
})();