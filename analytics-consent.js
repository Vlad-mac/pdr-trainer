/* Optional, first-party consent control for PDR Trainer's GA4 page analytics. */
(() => {
  'use strict';
  const ID = 'G-V6Z18XH78T';
  const KEY = 'pdr-analytics-consent-v1';
  const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
  const HOST = 'pdr-trainer.com';
  if (location.protocol !== 'https:' || ![HOST, 'www.' + HOST].includes(location.hostname)) return;
  if (window.top !== window.self) return;
  const path = location.pathname;
  const isPublic = p => /^\/(?:index\.html|topics\.html|training\.html|rules\.html|pronas\.html|offer\.html|terms\.html|refund\.html|privacy\.html)?$/.test(p) ||
    /^\/rules-content\/section-(?:0[1-9]|[12][0-9]|3[01234]|33\.[1-7])\.html$/.test(p);
  const sensitive = /(?:access_token|refresh_token|provider_token|id_token|[?&#]code=|recovery|password|email|orderReference)/i;
  // No authentication, admin, profile, statistics or payment-return page views.
  // Never send raw URLs with search terms, fragments, callback codes or personal data.
  const collect = isPublic(path) && !sensitive.test(location.search + location.hash);
  const disableKey = 'ga-disable-' + ID;
  window[disableKey] = true;
  let started = false;
  let choice = null;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && ['yes','no'].includes(saved.choice) && Date.now()-saved.at < MAX_AGE && saved.at <= Date.now()) choice = saved.choice;
  } catch (_) {}
  function clearAnalyticsCookies() {
    for (const part of document.cookie.split(';')) {
      const name = part.split('=')[0].trim();
      if (name !== '_ga' && !name.startsWith('_ga_')) continue;
      for (const domain of ['', HOST, '.' + HOST, location.hostname]) {
        document.cookie = name+'=; Max-Age=0; path=/; SameSite=Lax; Secure'+(domain ? '; domain='+domain : '');
      }
    }
  }
  function cleanLocation() {
    const clean = new URL(location.origin + path);
    const incoming = new URLSearchParams(location.search);
    // Allow attribution from deliberately tagged, known channel links only.
    const sources = new Set(['google','bing','viber','telegram','facebook','instagram','tiktok','youtube','qr','direct','newsletter']);
    const mediums = new Set(['social','messenger','referral','organic','cpc','email','qr','link']);
    const source = (incoming.get('utm_source') || '').toLowerCase();
    const medium = (incoming.get('utm_medium') || '').toLowerCase();
    if (sources.has(source)) clean.searchParams.set('utm_source',source);
    if (mediums.has(medium)) clean.searchParams.set('utm_medium',medium);
    return clean.href;
  }
  function cleanReferrer() {
    try {
      const ref = new URL(document.referrer);
      if (!['http:','https:'].includes(ref.protocol)) return '';
      if (ref.origin === location.origin && isPublic(ref.pathname)) return ref.origin + ref.pathname;
      return ref.origin + '/';
    } catch (_) { return ''; }
  }
  function enable() {
    if (!collect || choice !== 'yes' || started) return;
    started = true;
    window[disableKey] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag(){window.dataLayer.push(arguments);}
    window.gtag = gtag;
    const page = {page_location:cleanLocation(),page_referrer:cleanReferrer(),page_title:document.title};
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js',new Date());
    gtag('config',ID,{...page,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
    gtag('event','page_view',page);
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(tag);
  }
  function setChoice(next) {
    choice=next;
    try { localStorage.setItem(KEY,JSON.stringify({choice:next,at:Date.now()})); } catch (_) {}
    if (next === 'yes') {
      if (started) {
        window[disableKey] = false;
        window.gtag?.('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      } else enable();
    } else {
      window[disableKey] = true;
      if (started) window.gtag?.('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      clearAnalyticsCookies();
    }
  }
  if (choice === 'yes') enable();
  else clearAnalyticsCookies();
  // The shared site never needs analytics to provide access, payment or learning.
  if (!isPublic(path)) return;
  function mount() {
    if (document.getElementById('pdr-analytics-preferences')) return;
    const host = document.createElement('div');
    host.id = 'pdr-analytics-preferences';
    const shadow=host.attachShadow({mode:'open'});
    shadow.innerHTML = `<style>
      :host{all:initial;display:block;text-align:center;margin:14px auto;padding:0 12px;font:14px/1.5 system-ui,-apple-system,Arial,sans-serif;color:#f4f7ff}
      :host([data-placement="footer"]){display:inline-flex;margin:0;padding:0;align-items:center}
      :host([data-open]){position:fixed;display:block;text-align:left;left:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:2147480200;margin:0;padding:0}
      *,*::before,*::after{box-sizing:border-box} [hidden]{display:none!important}
      button,a{font:inherit} button{cursor:pointer} button:focus-visible,a:focus-visible{outline:3px solid #8bc4ff;outline-offset:3px}
      .settings{border:0;padding:3px 0;color:#b6c1d3;background:transparent;font-size:13px;text-decoration:none}
      .settings:hover{color:#94c5ff;text-decoration:underline}
      .panel{position:relative;width:min(365px,calc(100vw - 24px));max-height:calc(100dvh - 30px);overflow:auto;border:1px solid #344c72;background:#122038;padding:16px;border-radius:16px;box-shadow:0 12px 40px #0006}
      h2{font-size:16px;line-height:1.25;margin:0 34px 8px 0;color:#fff}
      .close{position:absolute;right:9px;top:7px;display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:#c6d4e9;font-size:24px;line-height:1}
      .close:hover{background:#243f66;color:#fff} p{color:#c6d4e9;margin:0 0 10px;font-size:13px;line-height:1.5}
      a{color:#94c5ff;text-decoration:underline} .actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
      .actions button{border:1px solid #5e9de6;border-radius:10px;padding:10px 8px;font-size:13px;font-weight:600;color:#eff6ff;background:#243f66}
      .actions button:hover{background:#315684}
      .status{font-size:12px;color:#a9c6e6;margin:0 0 8px}
    </style>
    <button type="button" class="settings" aria-expanded="false" aria-controls="panel">Налаштування cookie</button>
    <section class="panel" id="panel" aria-label="Налаштування cookies" hidden>
      <button type="button" class="close" aria-label="Закрити без надання згоди" title="Закрити">×</button>
      <h2>Файли cookie</h2>
      <p>Цей сайт використовує файли cookie. Чи дозволяєте ви використання необов’язкових cookie? <a href="/privacy.html">Детальніше</a></p>
      <p class="status" hidden></p>
      <div class="actions"><button type="button" class="no">Заборонити</button><button type="button" class="yes">Дозволити</button></div>
    </section>`;
    const settings=shadow.querySelector('.settings'), panel=shadow.querySelector('.panel'), status=shadow.querySelector('.status');
    const footer=document.querySelector('footer, .rules-footer');
    function show(open) {
      // Only the consent panel floats. After selection the control is an ordinary footer link.
      if(open){
        host.setAttribute('data-open','');host.removeAttribute('data-placement');
        if(host.parentNode!==document.body)document.body.appendChild(host);
      }else{
        host.removeAttribute('data-open');
        if(footer){host.setAttribute('data-placement','footer');if(host.parentNode!==footer)footer.appendChild(host)}
        else{host.removeAttribute('data-placement');if(host.parentNode!==document.body)document.body.appendChild(host)}
      }
      settings.hidden=open;
      settings.setAttribute('aria-expanded',String(open));
      panel.hidden=!open;
      status.hidden=choice===null;
      status.textContent=choice==='yes'?'Необов’язкові cookie дозволено.':'Необов’язкові cookie заборонено.';
    }
    settings.addEventListener('click',()=>show(true));
    shadow.querySelector('.yes').addEventListener('click',()=>{setChoice('yes');show(false);settings.focus({preventScroll:true})});
    shadow.querySelector('.no').addEventListener('click',()=>{setChoice('no');show(false);settings.focus({preventScroll:true})});
    shadow.querySelector('.close').addEventListener('click',()=>{if(choice===null)setChoice('no');show(false);settings.focus({preventScroll:true})});
    document.body.appendChild(host);
    show(choice===null);
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
