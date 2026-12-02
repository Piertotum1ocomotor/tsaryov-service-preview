(()=>{const demo=document.querySelector('.oil-demo');if(!demo)return;
const controls=demo.querySelector('.oil-controls'),play=demo.querySelector('.oil-play'),status=demo.querySelector('.oil-description'),counter=demo.querySelector('.oil-kicker span');
const steps=[...demo.querySelectorAll('[data-step]')], reduced=matchMedia('(prefers-reduced-motion: reduce)');
const messages=['Выберите этап или запустите схему целиком.','Старое масло стекает из поддона в сливную ёмкость.','Отработанный фильтр снимают и ставят новый.','Заливают новое масло и после запуска проверяют уровень и отсутствие подтёков.'];
let timer=0,running=false;
function draw(step){demo.dataset.oilStage=step; counter.textContent=String(step||1).padStart(2,'0')+' / 03'; status.textContent=messages[step]; steps.forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.step)===step)));}
function stop(label){clearTimeout(timer);running=false;play.textContent=label||'Повторить замену';}
function advance(step){draw(step); if(step<3)timer=setTimeout(()=>advance(step+1),step===1?2700:2500);else timer=setTimeout(()=>stop(),2600);}
steps.forEach(button=>button.addEventListener('click',()=>{stop('Показать все этапы');draw(Number(button.dataset.step));}));
play.addEventListener('click',()=>{if(running){stop('Запустить заново');return;}if(reduced.matches){draw(Number(demo.dataset.oilStage)%3+1);return;}running=true;play.textContent='Остановить показ';draw(0);timer=setTimeout(()=>advance(1),130);});
function sync(){stop(reduced.matches?'Следующий этап':'Показать замену');}
reduced.addEventListener?.('change',sync); controls.hidden=false;sync();})();