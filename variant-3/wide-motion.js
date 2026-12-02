(() => {
  const quick=document.querySelector('.v3-shortcut');
  quick?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{quick.open=false;}));
  const list=document.querySelector('.v3-checklist'), info=list?.querySelector('output');
  if(!info)return;
  const boxes=[...list.querySelectorAll('input')];
  list.addEventListener('change',()=>{
    const count=boxes.filter(input=>input.checked).length;
    info.textContent='Отмечено '+count+' из '+boxes.length;
  });
  info.hidden=false;
})();