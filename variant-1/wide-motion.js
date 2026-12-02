(() => {
  const pic = document.querySelector('.v1-photo-open'), modal = document.querySelector('.v1-photo-dialog');
  if(pic && typeof modal?.showModal === 'function'){
    pic.setAttribute('aria-haspopup','dialog');
    pic.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();modal.querySelector('img').src=pic.href;modal.showModal();
    });
    modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
  }
  const signalNotes=["Мигает или горит постоянно? Меняется ли тяга? Скажите, после чего загорелся индикатор.","Уточните, где слышен стук и при какой скорости или на каких неровностях он появляется.","Назовите момент рывка: при старте, разгоне или переключении. Важно, прогрета ли коробка.","Скажите, пропал ли холод сразу или постепенно, слышен ли посторонний шум и с какой стороны дует тёплым.","Подготовьте пробег, год выпуска и список работ с последнего обслуживания."];
  const list=document.querySelector('.symptom-list');
  if(list){
    const chosen=[];
    [...list.children].forEach((row,i)=>{
      const term=row.querySelector('dt');if(!term||!signalNotes[i])return;
      const button=document.createElement('button'), note=document.createElement('dd');
      button.type='button';button.className='v1-symptom-button';
      button.append(...term.childNodes);term.replaceChildren(button);
      note.id='v1-symptom-'+i;note.className='v1-symptom-what';note.hidden=true;note.textContent='Что сказать при записи: '+signalNotes[i];row.append(note);
      button.setAttribute('aria-controls',note.id);
      button.setAttribute('aria-expanded','false');
      chosen.push({button,note});
      button.addEventListener('click',()=>{
        const open=note.hidden;
        for(const pair of chosen){const active=open&&pair.button===button;pair.button.setAttribute('aria-expanded',String(active));pair.note.hidden=!active;}
      });
    });
    document.querySelector('#v1-symptom-hint').hidden=false;
  }
  const sequence=document.querySelector('.visit-steps'), tools=document.querySelector('.v1-visit-control');
  if(sequence && tools){
    const steps=[...sequence.children];
    const buttons=steps.map((li,i)=>{
      const btn=document.createElement('button');
      li.id='v1-visit-step-'+i;btn.type='button';btn.textContent=li.querySelector('strong').textContent;
      btn.setAttribute('aria-controls',li.id);return btn;
    });
    function choose(n){
      tools.style.setProperty('--visit-progress',(n+1)/buttons.length);
      buttons.forEach((b,i)=>{
        const current=i===n;b.setAttribute('aria-pressed',String(current));
        steps[i].classList.toggle('v1-step-hidden',!current);steps[i].classList.toggle('v1-visit-detail',current);
      });
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
    tools.querySelector('.v1-visit-buttons').append(...buttons);
    sequence.parentElement.classList.add('v1-stepped');tools.hidden=false;choose(0);
  }
  const branches=document.querySelector('#branches'), picker=branches?.querySelector('.v1-branch-picker');
  if(picker){
    const buttons=[...picker.querySelectorAll('button')];picker.hidden=false;
    buttons.forEach(b=>b.addEventListener('click',()=>{
      const next=branches.dataset.purpose===b.dataset.purpose?null:b.dataset.purpose;
      if(next)branches.dataset.purpose=next;else delete branches.dataset.purpose;
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.purpose===next)));
    }));
  }
})();