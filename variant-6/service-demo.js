(() => {
  const demo=document.querySelector('#work-demo');
  if(!demo)return;
  const tabs=[...demo.querySelectorAll('[role=tab]')], panels=[...demo.querySelectorAll('.service-demo__panel')];
  if(tabs.length!==panels.length)return;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const timeline=[2800,4300,3400];
  let index=0,stage=0,timer=0,gen=0,running=false,started=false;
  const data=panels.map(panel=>({panel,run:panel.querySelector('.service-demo__run'),status:panel.querySelector('[role=status]'),steps:[...panel.querySelectorAll('.service-demo__steps li')]}));
  function stop(){gen++;clearTimeout(timer);timer=0;running=false;}
  function render(next){
    const {panel,steps,status}=data[index];stage=next;
    panel.dataset.stage=String(stage);
    steps.forEach((row,i)=>{
      const selected=i+1===(stage||1),button=row.querySelector('button');
      row.toggleAttribute('data-active',selected);
      row.querySelector('p').hidden=!selected;
      button.setAttribute('aria-pressed',String(selected));
    });
    if(stage)status.textContent=steps[stage-1].querySelector('button').textContent;
  }
  function label(){
    data[index].run.textContent=reduce.matches?'Следующий этап':running?'Остановить показ':started?'Смотреть заново':'Смотреть процесс';
  }
  function play(){
    if(reduce.matches){render((stage%3)+1);return;}
    stop();running=true;started=true;label();
    const token=gen;
    let panel=panels[index];
    panel.dataset.reset='';render(0);
    panel.getBoundingClientRect();
    delete panel.dataset.reset;
    function advance(n){
      if(gen!==token||reduce.matches)return;
      render(n);
      timer=setTimeout(()=>{
        if(n<3)advance(n+1);else{running=false;label();}
      },timeline[n-1]);
    }
    timer=setTimeout(()=>advance(1),55);
  }
  function pick(n, animate=false){
    stop();index=n;started=false;
    tabs.forEach((tab,i)=>{
      const isCurrent=i===n;
      tab.setAttribute('aria-selected',String(isCurrent));tab.tabIndex=isCurrent?0:-1;
      panels[i].hidden=!isCurrent;
    });
    render(0);label();
    if(animate&&!reduce.matches)play();
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>pick(i,true));
    tab.addEventListener('keydown',e=>{
      let next=i;
      if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;
      else if(e.key==='ArrowRight')next=(i+1)%tabs.length;
      else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;
      e.preventDefault();pick(next);tabs[next].focus();
    });
  });
  data.forEach(({panel,run,steps},i)=>{
    panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tabs[i].id);
    run.hidden=false;
    run.addEventListener('click',()=>{if(running){stop();label();}else play();});
    steps.forEach((row,j)=>{
      row.querySelector('.service-demo__fallback-title').hidden=true;
      const button=row.querySelector('button');button.hidden=false;
      button.addEventListener('click',()=>{stop();started=true;render(j+1);label();});
    });
  });
  reduce.addEventListener('change',()=>{stop();label();});
  demo.querySelector('[role=tablist]').hidden=false;
  pick(0);
})();