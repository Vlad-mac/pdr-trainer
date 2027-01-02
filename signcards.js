(() => {
  'use strict';
  const root = document.getElementById('pdr-signcards');
  if (!root) return;
  const section = root.dataset.section;
  const TOTAL = Number(root.dataset.count);
  if (!/^33\.[1-7]$/.test(section) || !Number.isInteger(TOTAL) || TOTAL < 1) return;
  const R2='https://pub-5cd46f03b5b748d48fb9da62ba1e573f.r2.dev/official-signs/';
  const STORAGE='pdr-signcards-v1:'+section;
  const category=['','Попереджувальні знаки','Знаки пріоритету','Заборонні знаки','Наказові знаки','Інформаційно-вказівні знаки','Знаки сервісу','Таблички до дорожніх знаків'][Number(section.slice(-1))];
  const accents=['','#ff5269','#f5bf4a','#ff6679','#58a6ff','#58a6ff','#66b8ff','#b9c9de'];
  root.style.setProperty('--sc-accent',accents[Number(section.slice(-1))]);
  const guideNodes = [document.querySelector('main .tools'),document.getElementById('content'),document.getElementById('noResults')].filter(Boolean);
  root.innerHTML = `
    <div class="sc-switch" role="tablist" aria-label="Режим навчання">
      <button type="button" class="sc-tab" id="sc-guide-tab" role="tab" aria-selected="true" aria-controls="content"><span aria-hidden="true">▤</span> Довідник</button>
      <button type="button" class="sc-tab" id="sc-learn-tab" role="tab" aria-selected="false" aria-controls="sc-learn"><span aria-hidden="true">▱</span> Картки <span class="sc-count">${TOTAL}</span></button>
    </div>
    <section class="sc-learn" id="sc-learn" role="tabpanel" aria-labelledby="sc-learn-tab" hidden>
      <div class="sc-heading">
        <div><span class="sc-kicker">ІНТЕРАКТИВНЕ НАВЧАННЯ</span><h2>Запам’ятовуй дорожні знаки</h2><p>Розпізнай знак, перевір себе та відміть, що вже знаєш.</p></div>
        <span class="sc-section-pill">${section}</span>
      </div>
      <div class="sc-progress">
        <div class="sc-progress-top"><span>Твій прогрес у розділі</span><strong id="sc-progress-label">0 / ${TOTAL}</strong></div>
        <div class="sc-progress-track" role="progressbar" aria-label="Знаки, які ти позначив як відомі" aria-valuemin="0" aria-valuemax="${TOTAL}" aria-valuenow="0"><div id="sc-progress-fill"></div></div>
        <div class="sc-mini-stats"><span><i class="sc-dot sc-green"></i> Знаю <b id="sc-known">0</b></span><span><i class="sc-dot sc-orange"></i> Повторити <b id="sc-again-count">0</b></span><span><i class="sc-dot sc-grey"></i> Нові <b id="sc-new-count">${TOTAL}</b></span></div>
      </div>
      <div class="sc-filters" role="group" aria-label="Вибір карток">
        <button type="button" data-filter="all" aria-pressed="true">Усі</button>
        <button type="button" data-filter="unlearned" aria-pressed="false">Не вивчені</button>
        <button type="button" data-filter="again" aria-pressed="false">Повторити</button>
        <button type="button" data-filter="known" aria-pressed="false">Вивчені</button>
      </div>
      <div class="sc-loading" id="sc-loading" role="status">Завантаження карток…</div>
      <div class="sc-trainer" id="sc-trainer" hidden>
        <div class="sc-toolbar"><span id="sc-position">1 / ${TOTAL}</span><button type="button" class="sc-tool" id="sc-shuffle" title="Перемішати картки"><span aria-hidden="true">⤨</span> Перемішати</button></div>
        <div class="sc-stage" id="sc-stage">
          <div class="sc-card" id="sc-card">
            <div class="sc-top"><span class="sc-category"><i></i><span id="sc-category"></span></span><span class="sc-face-label" id="sc-face-label">ПИТАННЯ</span></div>
            <button type="button" class="sc-front" id="sc-front" aria-label="Перевернути картку та показати відповідь">
              <span class="sc-image-frame"><img id="sc-sign-image" alt="Зображення дорожнього знака" draggable="false" decoding="async"></span>
              <strong id="sc-question">Що означає цей знак?</strong>
              <span class="sc-tap-hint">↻ Натисни, щоб побачити відповідь</span>
            </button>
            <div class="sc-image-error" id="sc-image-error" hidden>Не вдалося завантажити знак. <button type="button" class="sc-tool" id="sc-image-retry">Спробувати ще раз</button></div>
            <div class="sc-back" id="sc-back" hidden>
              <div class="sc-answer-head"><span class="sc-answer-image"><img id="sc-answer-image" alt="" decoding="async" draggable="false"></span><div><span class="sc-number" id="sc-number"></span><h3 id="sc-name"></h3></div></div>
              <div class="sc-description" id="sc-description" tabindex="0" aria-label="Пояснення знака"></div>
              <button type="button" class="sc-back-btn" id="sc-back-btn">↻ Показати знак</button>
            </div>
          </div>
        </div>
        <div class="sc-controls" id="sc-controls">
          <button type="button" class="sc-rate sc-repeat" id="sc-repeat" aria-label="Позначити для повторення"><span aria-hidden="true">←</span><strong>Повторити</strong></button>
          <button type="button" class="sc-turn" id="sc-turn" aria-label="Перевернути картку" title="Перевернути картку">↻</button>
          <button type="button" class="sc-rate sc-know" id="sc-know" aria-label="Позначити, що знаєш знак"><strong>Знаю</strong><span aria-hidden="true">✓</span></button>
        </div>
        <div class="sc-bottom"><button type="button" class="sc-tool" id="sc-undo" disabled><span aria-hidden="true">↶</span> Скасувати</button><span>← Повторити · Знаю →</span></div>
      </div>
      <div class="sc-finish" id="sc-finish" hidden>
        <div class="sc-finish-icon" aria-hidden="true">✓</div>
        <h3 id="sc-finish-title">Раунд завершено!</h3><p id="sc-finish-text"></p>
        <div class="sc-finish-actions"><button type="button" id="sc-finish-review">Повторити невивчені</button><button type="button" id="sc-finish-start">Почати заново</button></div><button type="button" class="sc-tool" id="sc-finish-undo" hidden>↶ Скасувати останню дію</button>
      </div>
      <p class="sc-storage-note" id="sc-storage-note">Прогрес зберігається на цьому пристрої.</p>
      <p id="sc-status-live" class="sc-sr" aria-live="polite"></p>
    </section>`;
  const $=id=>root.querySelector('#'+id);
  const guideTab=$('sc-guide-tab'), learnTab=$('sc-learn-tab'), learning=$('sc-learn');
  const loading=$('sc-loading'),trainer=$('sc-trainer'),finish=$('sc-finish'),card=$('sc-card'),stage=$('sc-stage');
  const front=$('sc-front'),back=$('sc-back'),image=$('sc-sign-image'),answerImage=$('sc-answer-image'),undo=$('sc-undo');
  const repeat=$('sc-repeat'),know=$('sc-know'),turn=$('sc-turn'),filters=[...root.querySelectorAll('[data-filter]')];
  const saved=Object.create(null);
  let persistent=true;
  try {
    const parsed=JSON.parse(localStorage.getItem(STORAGE)||'{}');
    if(parsed&&typeof parsed==='object') for(const [id,v] of Object.entries(parsed)) if(/^\d+(?:\.\d+)+$/.test(id)&&(v==='known'||v==='again')) saved[id]=v;
  } catch(_) {persistent=false;}
  let signs=null,loadingData=false,mode='guide',filter='all',queue=[],cursor=0,historyStack=[];
  let current=null,revealed=false,drag=null,ignoreClickUntil=0,locked=false;
  const getProgress=()=> {
    const ids=signs?signs.map(x=>x.id):Object.keys(saved);
    const k=Math.min(TOTAL,ids.filter(id=>saved[id]==='known').length);
    const a=Math.max(0,Math.min(TOTAL-k,ids.filter(id=>saved[id]==='again').length));
    return {k,a,n:TOTAL-k-a};
  };
  function save() {
    try{localStorage.setItem(STORAGE,JSON.stringify(saved));}
    catch(_){persistent=false;}
    $('sc-storage-note').textContent=persistent?'Прогрес зберігається на цьому пристрої.':'Прогрес зберігається лише до закриття цієї сторінки.';
  }
  function progress(){
    const {k,a,n}=getProgress();
    $('sc-progress-label').textContent=k+' / '+TOTAL;
    $('sc-known').textContent=k;$('sc-again-count').textContent=a;$('sc-new-count').textContent=n;
    $('sc-progress-fill').style.width=(100*k/TOTAL).toFixed(2)+'%';
    root.querySelector('.sc-progress-track').setAttribute('aria-valuenow',String(k));
    root.querySelector('.sc-progress-track').setAttribute('aria-valuetext','Знаю '+k+' із '+TOTAL);
    $('sc-storage-note').textContent=persistent?'Прогрес зберігається на цьому пристрої.':'Прогрес зберігається лише до закриття цієї сторінки.';
  }
  async function loadData(){
    if(signs||loadingData)return;
    loadingData=true;loading.hidden=false;loading.textContent='Завантаження карток…';
    try{
      const res=await fetch('../signcards-data/'+section+'.json?v=1',{credentials:'same-origin'});
      if(!res.ok)throw Error('load');
      const data=await res.json();
      if(data.section!==section||!Array.isArray(data.signs)||data.signs.length!==TOTAL)throw Error('data');
      const seen=new Set();
      for(const s of data.signs) {
        if(typeof s.id!=='string'||!s.id.startsWith(section.slice(-1)+'.')||!/^\d+(?:\.\d+)+$/.test(s.id)||seen.has(s.id)||typeof s.name!=='string'||!Array.isArray(s.description)||!s.description.length||!s.description.every(v=>typeof v==='string'&&v.trim()))throw Error('data');
        seen.add(s.id);
      }
      signs=data.signs;
      for(const id of Object.keys(saved))if(!seen.has(id))delete saved[id];
      loading.hidden=true;start('all');
    }catch(_){
      loading.textContent='Не вдалося завантажити картки. ';
      const b=document.createElement('button');b.type='button';b.className='sc-tool';b.textContent='Спробувати ще раз';b.addEventListener('click',loadData);loading.appendChild(b);
    }finally{loadingData=false;}
  }
  function setMode(next,updateHash=true){
    mode=next;
    const active=mode==='cards';
    guideTab.setAttribute('aria-selected',String(!active));learnTab.setAttribute('aria-selected',String(active));
    guideTab.tabIndex=active?-1:0;learnTab.tabIndex=active?0:-1;
    learning.hidden=!active;guideNodes.forEach(n=>n.classList.toggle('sc-guide-hidden',active));
    if(updateHash&&typeof history.replaceState==='function'){
      try{
        if(active){const u=new URL(location.href);u.hash='cards';history.replaceState(null,'',u.href);}
        else if(location.hash==='#cards'){const u=new URL(location.href);u.hash='';history.replaceState(null,'',u.href);}
      }catch(_){}
    }
    if(active){progress();loadData();}
  }
  guideTab.addEventListener('click',()=>setMode('guide'));
  learnTab.addEventListener('click',()=>setMode('cards'));
  root.querySelector('.sc-switch').addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='Home'||e.key==='End'){
      e.preventDefault();const next=(e.key==='ArrowLeft'||e.key==='Home')?'guide':'cards';setMode(next);(next==='guide'?guideTab:learnTab).focus();
    }
  });
  function byFilter(s,f){
    if(f==='known')return saved[s.id]==='known';
    if(f==='again')return saved[s.id]==='again';
    if(f==='unlearned')return saved[s.id]!=='known';
    return true;
  }
  function start(f){
    if(!signs)return;
    filter=f;queue=signs.filter(s=>byFilter(s,f));cursor=0;historyStack=[];locked=false;
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
    render();
  }
  const urlFor=s=>R2+section+'/'+s.id+'.png';
  function showImage(s,retry=false){
    $('sc-image-error').hidden=true;
    const u=urlFor(s);
    image.src=retry?u+'?retry='+Date.now():u;
    answerImage.src=u;
  }
  image.addEventListener('error',()=>{if(current)$('sc-image-error').hidden=false;});
  image.addEventListener('load',()=>{$('sc-image-error').hidden=true;});
  $('sc-image-retry').addEventListener('click',()=>{if(current)showImage(current,true);});
  function reveal(next,animate=true){
    if(!current)return;
    revealed=next;
    front.hidden=revealed;back.hidden=!revealed;
    $('sc-image-error').hidden=revealed||!image.complete||image.naturalWidth>0;
    $('sc-face-label').textContent=revealed?'ВІДПОВІДЬ':'ПИТАННЯ';
    turn.setAttribute('aria-label',revealed?'Показати знак':'Показати відповідь');
    if(animate){card.classList.remove('sc-flash');void card.offsetWidth;card.classList.add('sc-flash');}
    $('sc-status-live').textContent=revealed?'Відповідь: '+current.id+' '+current.name:'Зображення знака';
  }
  function render(){
    progress();locked=false;drag=null;card.style.transform='';card.classList.remove('sc-dragging');
    current=queue[cursor]||null;
    trainer.hidden=!current;finish.hidden=!!current;
    undo.disabled=historyStack.length===0;$('sc-finish-undo').hidden=historyStack.length===0;
    if(!current){
      const n=queue.length;
      $('sc-finish-title').textContent=n?'Раунд завершено!':'Тут поки немає карток';
      $('sc-finish-text').textContent=n?'Опрацьовано '+n+' із '+n+' карток цього раунду. Можна продовжити тренування.':filter==='again'?'Ти ще не позначив жодного знака для повторення.':filter==='known'?'Знаки, які ти позначиш «Знаю», з’являться тут.':'Усі знаки вже позначені як вивчені!';
      $('sc-finish-review').disabled=getProgress().k===TOTAL;
      return;
    }
    $('sc-position').textContent='Картка '+(cursor+1)+' / '+queue.length;
    $('sc-shuffle').disabled=queue.length-cursor<2;
    $('sc-category').textContent=category;
    $('sc-question').textContent=section==='33.7'?'Що означає ця табличка?':'Що означає цей знак?';
    $('sc-number').textContent=(section==='33.7'?'Табличка ':'Знак ')+current.id;
    $('sc-name').textContent=current.name;
    const desc=$('sc-description');desc.replaceChildren();
    for(const p of current.description){const el=document.createElement('p');el.textContent=p;desc.appendChild(el);}
    desc.scrollTop=0;
    showImage(current);reveal(false,false);
    card.classList.remove('sc-enter','sc-flash');void card.offsetWidth;card.classList.add('sc-enter');
    if(queue[cursor+1]){const i=new Image();i.decoding='async';i.src=urlFor(queue[cursor+1]);}
  }
  function rate(value){
    if(!current||locked)return;
    locked=true;
    historyStack.push({index:cursor,id:current.id,previous:saved[current.id]||null});
    saved[current.id]=value;save();
    cursor++;
    render();
    $('sc-status-live').textContent=value==='known'?'Знак позначено як відомий.':'Знак додано до повторення.';
  }
  function revert(){
    const h=historyStack.pop();if(!h)return;
    if(h.previous)saved[h.id]=h.previous;else delete saved[h.id];
    cursor=h.index;save();render();$('sc-status-live').textContent='Останню дію скасовано.';
  }
  function shuffle(){
    if(!current)return;
    for(let i=queue.length-1;i>cursor;i--){const j=cursor+Math.floor(Math.random()*(i-cursor+1));[queue[i],queue[j]]=[queue[j],queue[i]];}
    historyStack=[];render();$('sc-status-live').textContent='Картки перемішано.';
  }
  filters.forEach(b=>b.addEventListener('click',()=>{if(signs&&b.dataset.filter!==filter)start(b.dataset.filter);}));
  front.addEventListener('click',e=>{if(Date.now()>=ignoreClickUntil){reveal(true);if(e.detail===0)$('sc-back-btn').focus({preventScroll:true});}});
  $('sc-back-btn').addEventListener('click',e=>{reveal(false);if(e.detail===0)front.focus({preventScroll:true});});
  turn.addEventListener('click',()=>reveal(!revealed));repeat.addEventListener('click',()=>rate('again'));know.addEventListener('click',()=>rate('known'));
  undo.addEventListener('click',revert);$('sc-finish-undo').addEventListener('click',revert);$('sc-shuffle').addEventListener('click',shuffle);
  $('sc-finish-review').addEventListener('click',()=>start('unlearned'));$('sc-finish-start').addEventListener('click',()=>start('all'));
  stage.addEventListener('pointerdown',e=>{
    if(!current||e.button!==0||e.target.closest('.sc-description,.sc-back-btn,.sc-image-error'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,active:false};
  });
  stage.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.active&&Math.abs(dy)>15&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}
    if(!drag.active&&Math.abs(dx)>15&&Math.abs(dx)>Math.abs(dy)*1.15){
      drag.active=true;try{stage.setPointerCapture(e.pointerId);}catch(_){}
      card.classList.add('sc-dragging');
    }
    if(drag.active){drag.dx=dx;card.style.transform='translateX('+Math.max(-190,Math.min(190,dx))+'px) rotate('+Math.max(-9,Math.min(9,dx/18))+'deg)';}
  });
  function endDrag(e){
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag;drag=null;card.classList.remove('sc-dragging');card.style.transform='';
    if(!d.active)return;
    ignoreClickUntil=Date.now()+350;
    if(e.type!=='pointercancel'&&Math.abs(d.dx)>65)rate(d.dx>0?'known':'again');
  }
  stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);
  window.addEventListener('hashchange',()=>{if(location.hash==='#cards')setMode('cards',false);});
  setMode(location.hash==='#cards'?'cards':'guide',false);
})();
