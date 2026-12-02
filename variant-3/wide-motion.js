(() => {
  const quick=document.querySelector('.v3-shortcut');
  quick?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{quick.open=false;}));
})();