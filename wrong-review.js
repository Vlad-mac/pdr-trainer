let wrongReviewSequence = 0;

function wrongReviewSummaryHeader(){return `<div class="wrong-section-head"><div><span class="wrong-eyebrow">ОГЛЯД</span><h2>Твоя добірка для повторення</h2></div><button type="button" class="wrong-refresh" onclick="renderWrongReviewOverview()" aria-label="Оновити добірку"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11a9 9 0 1 1 2 6m-2-11v5h5"/></svg> Оновити</button></div>`;}

function renderWrongReviewState(container,kind,errors=[],questions=[]){
    const escape=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const num=value=>Number(value).toLocaleString("uk-UA");
    const header=wrongReviewSummaryHeader();
    const icon=(name)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${name==="check"?'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>':name==="lock"?'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>':'<circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/>'}</svg>`;
    if(kind==="loading"){container.innerHTML=header+'<div class="wrong-loading" role="status"><span class="wrong-spinner" aria-hidden="true"></span><span>Завантажуємо збережені помилки...</span></div>';return;}
    if(kind!=="ok"){
        const isGuest=kind==="guest";
        container.innerHTML=header+`<div class="wrong-state"><div class="wrong-state-icon">${icon(isGuest?"lock":"alert")}</div><div><h3>${isGuest?"Увійди, щоб побачити свою добірку":"Не вдалося завантажити добірку"}</h3><p>${isGuest?"Твої помилки зберігаються у профілі.":"Спробуй оновити сторінку або натисни «Оновити»."}</p></div>${isGuest?'<a href="auth.html" class="btn btn-primary">Увійти</a>':""}</div>`;return;
    }
    const ids=[...new Set(errors.map(item=>String(item.question_id)))];
    if(!ids.length){container.innerHTML=header+`<div class="wrong-state wrong-state-success"><div class="wrong-state-icon">${icon("check")}</div><div><h3>Немає збережених помилок</h3><p>Продовжуй практику: нові помилки автоматично з’являтимуться тут.</p></div><a href="topics.html" class="btn btn-secondary">До тестів</a></div>`;return;}
    const byId=new Map();questions.forEach(q=>{if(!byId.has(String(q.id)))byId.set(String(q.id),q.topic)});
    const topicCount=new Map();
    ids.forEach(id=>{const topic=byId.get(id)||"Інші запитання";topicCount.set(topic,(topicCount.get(topic)||0)+1)});
    const topics=[...topicCount].sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0]),"uk"));
    const list=topics.slice(0,5).map(([topic,count])=>`<div class="wrong-focus-row"><div><span>${escape(topic)}</span><strong>${num(count)}</strong></div><div class="wrong-focus-track" role="progressbar" aria-label="${escape(topic)}: ${num(count)} помилок" aria-valuemin="0" aria-valuemax="${ids.length}" aria-valuenow="${count}"><i style="width:${100*count/ids.length}%"></i></div></div>`).join("");
    container.innerHTML=header+`<div class="wrong-overview-grid"><article class="wrong-count-card"><span class="wrong-count-icon">${icon("alert")}</span><span class="wrong-count-label">Запитань зі збереженими помилками</span><strong>${num(ids.length)}</strong><span class="wrong-count-note">Підготуйся до повторення у власному темпі.</span></article><article class="wrong-focus-card"><div class="wrong-focus-title"><h3>Теми, які потребують уваги</h3><span>${num(topics.length)} тем</span></div>${list}${topics.length>5?`<p class="wrong-more">Та ще ${num(topics.length-5)} інших тем</p>`:""}</article></div>`;
}

async function renderWrongReviewOverview(){
    const container=document.getElementById("wrong-review-summary");
    if(!container)return;
    const request=++wrongReviewSequence;
    const userId=currentUser?.id;
    if(!userId){renderWrongReviewState(container,"guest");return;}
    renderWrongReviewState(container,"loading");
    try {
        // Read only the signed-in user's saved mistakes. Do not change training or save logic.
        const errors=[];const pageSize=1000;
        for(let offset=0;;offset+=pageSize){
            const {data,error}=await supabaseClient.from("user_stats").select("question_id").eq("user_id",userId).eq("correct",false).order("question_id",{ascending:true}).range(offset,offset+pageSize-1);
            if(error)throw error;
            if(request!==wrongReviewSequence||currentUser?.id!==userId)return;
            const page=data||[];errors.push(...page);
            if(page.length<pageSize)break;
        }
        await questionsLoadingPromise;
        if(request!==wrongReviewSequence||currentUser?.id!==userId)return;
        renderWrongReviewState(container,"ok",errors,allQuestions||[]);
    }catch(error){if(request===wrongReviewSequence&&currentUser?.id===userId){console.error("Не вдалося завантажити огляд помилок:",error);renderWrongReviewState(container,"error");}}
}

async function launchWrongReviewTraining(){
    if(!currentUser){location.href="auth.html";return;}
    await startWrongTestsTraining();
    const training=document.getElementById("training");
    if(training?.querySelector(".quiz-box"))training.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
}
