function normalizeLearningSearch(value){return String(value??"").toLocaleLowerCase("uk-UA").normalize("NFKC").replace(/[’ʼ']/g,"").trim();}

function matchesLearningTopic(topic,number,group,filter,query){
    if(filter!=="all"&&group!==filter)return false;
    const q=normalizeLearningSearch(query);
    const aliases={a:"a1 a а1 а",b:"b1 b в1 в",c:"c1 c с1 с",d:"d1 d",e:"be c1e ce d1e de ве се",t:"t т"};
    const haystack=normalizeLearningSearch(`${number} ${topic} ${group} ${aliases[group]||""}`);
    return !q||q.split(/\s+/).every(part=>haystack.includes(part));
}

function matchesLearningTicket(number,query){
    const value=String(query??"").trim();
    return !value||(/^\d{1,2}$/.test(value)&&String(number).startsWith(value));
}

function initLearningCatalog(){
    const catalog=document.getElementById("topics-grid");
    if(!catalog||!document.getElementById("catalog-search"))return;
    const input=document.getElementById("catalog-search");
    const clear=document.getElementById("catalog-clear");
    const reset=document.getElementById("catalog-reset");
    const count=document.getElementById("catalog-visible-count");
    const empty=document.getElementById("catalog-empty");
    const groups=[...catalog.querySelectorAll("[data-catalog-group]")];
    const filters=[...catalog.querySelectorAll("[data-catalog-filter]")];
    let selected="all";
    function update(){
        let visible=0;
        for(const group of groups){
            let groupVisible=0;
            for(const card of group.querySelectorAll(".catalog-topic-card")){
                const ok=matchesLearningTopic(card.dataset.topic,card.dataset.number,group.dataset.catalogGroup,selected,input.value);
                card.hidden=!ok;if(ok){visible++;groupVisible++}
            }
            group.hidden=groupVisible===0;
        }
        clear.hidden=!input.value;
        empty.hidden=visible!==0;
        count.textContent=`Показано: ${visible} з ${catalog.querySelectorAll(".catalog-topic-card").length}`;
        for(const filter of filters){const on=filter.dataset.catalogFilter===selected;filter.classList.toggle("active",on);filter.setAttribute("aria-pressed",String(on));}
    }
    input.addEventListener("input",update);
    clear.addEventListener("click",()=>{input.value="";update();input.focus();});
    reset.addEventListener("click",()=>{selected="all";input.value="";update();input.focus();});
    filters.forEach(filter=>filter.addEventListener("click",()=>{selected=filter.dataset.catalogFilter;update();}));
    update();
    (async()=>{
        try{
            if(typeof questionsLoadingPromise!=="undefined")await questionsLoadingPromise;
            if(typeof allQuestions==="undefined"||!allQuestions.length)return;
            const counts=new Map();
            for(const q of allQuestions){if(q.ticketOnly!==true)counts.set(q.topic,(counts.get(q.topic)||0)+1);}
            let total=0;
            const represented=new Set();
            for(const card of catalog.querySelectorAll(".catalog-topic-card")){
                const n=counts.get(card.dataset.topic)||0;
                const label=card.querySelector(".catalog-topic-count");
                label.textContent=`Запитань: ${n.toLocaleString("uk-UA")}`;
                if(!represented.has(card.dataset.topic)){total+=n;represented.add(card.dataset.topic);}
            }
            document.getElementById("catalog-question-total").textContent=total.toLocaleString("uk-UA");
        }catch(error){console.warn("Не вдалося оновити кількість запитань у каталозі:",error);}
    })();
}

function initLearningTickets(){
    const grid=document.getElementById("fixed-ticket-grid");
    const input=document.getElementById("ticket-search");
    if(!grid||!input)return;
    const label=document.getElementById("ticket-visible-count");
    const empty=document.getElementById("ticket-empty");
    const reset=document.getElementById("ticket-reset");
    function update(){
        const tickets=[...grid.querySelectorAll(".fixed-ticket-btn")];
        let visible=0;
        for(const ticket of tickets){
            const number=ticket.textContent.match(/\d+/)?.[0]||"";
            const ok=matchesLearningTicket(number,input.value);
            ticket.hidden=!ok;if(ok)visible++;
        }
        // The existing shared renderer alone decides whether tickets appear.
        label.textContent=tickets.length?`Показано: ${visible} з ${tickets.length}`:"86 білетів";
        empty.hidden=!tickets.length||visible!==0;
    }
    input.addEventListener("input",update);
    reset.addEventListener("click",()=>{input.value="";update();input.focus();});
    new MutationObserver(update).observe(grid,{childList:true});
    update();
}

initLearningCatalog();
initLearningTickets();
