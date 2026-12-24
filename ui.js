// Only progressively enhance controls. Navigation, content and links are ordinary HTML.
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const zh = document.documentElement.lang.startsWith('zh');
  const compactFilter = $('#compact-filter');
  const nav = $('#nav'), menu = $('#menu');
  const filters = all('[data-filter]'), cards = all('[data-category]');
  const language = $('#language');

  const work=$('#work'), heading=$('#work-title'), search=$('#search');
  const shelves=all('.shelf');
  const normalise=value=>value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const keys=cards.map(card=>normalise(card.dataset.search));
  // Move the actual cards so keyboard navigation follows the visible ranking.
  const chosen=cards.filter(c=>c.dataset.featured).sort((a,b)=>a.dataset.featured-b.dataset.featured);
  const homes=new Map(chosen.map(c=>[c,c.parentElement]));
  let current, linked=null;

  function render(choice,query,url,target=null) {
    if (!filters.some(f=>f.dataset.filter===choice)) choice='featured';
    const featured=choice==='featured';
    if (featured && current!=='featured') $('#gallery').append(...chosen);
    if (!featured && current==='featured') {
      for(const card of cards) (homes.get(card) || card.parentElement).append(card);
    }
    const viewChanged=current!==choice;
    current=choice;
    work.classList.toggle('selected',featured);
    heading.textContent=featured ? heading.dataset.selected : heading.dataset.index;
    $('#all').hidden=!featured;
    $('#featured').hidden=featured;
    $('.catalogue').hidden=featured;
    compactFilter.value=choice;
    if (search.value!==query) search.value=query;
    for(const f of filters) f.setAttribute('aria-pressed',String(f.dataset.filter===choice));
    const tokens=query.trim().split(/\s+/).map(normalise);
    let visible=0;
    cards.forEach((card,i)=>{
      const match=featured ? card.hasAttribute('data-featured') : choice==='all' || choice===card.dataset.category;
      card.hidden=!match || !tokens.every(token=>keys[i].includes(token));
      if (!card.hidden) visible++;
    });
    for(const shelf of shelves){
      const n=shelf.querySelectorAll('article:not([hidden])').length;
      shelf.hidden=n===0;
      shelf.querySelector('.group-title span').textContent=n;
    }
    $('#empty').hidden=visible!==0;
    $('.business-info').hidden=featured || !$('[data-category="business"]:not([hidden])');
    $('.credits').hidden=!$('.project:not([hidden]) .map');
    $('#count').textContent=zh ? '显示 '+visible+' 个作品' : 'Showing '+visible+(visible===1?' project':' projects');
    const alt=new URL(zh?'index.html':'zh.html',location.href);
    alt.search=url.search;
    alt.searchParams.delete('lang');
    alt.hash=url.hash==='#zh'?'':url.hash;
    language.href=alt.href;
    if (target!==linked || viewChanged) {
      linked?.classList.remove('linked');
      linked?.style.removeProperty('scroll-margin-top');
      linked=target;
      linked?.classList.add('linked');
      work.dispatchEvent(new Event('projectchange'));
    }
  }

  // File previews may disallow history changes to the query string.
  function stateURL() {
    const url=new URL(location.href);
    if (url.protocol==='file:' && history.state?.search!=null) url.search=history.state.search;
    return url;
  }
  function route() {
    const url=stateURL();
    const legacy=url.hash==='#zh' || url.searchParams.get('lang')==='zh';
    if (!zh && legacy) {
      const dest=new URL('zh.html',url);
      url.searchParams.delete('lang');
      dest.search=url.search;
      dest.hash=url.hash==='#zh'?'':url.hash;
      location.replace(dest.href);
      return;
    }
    let choice=url.searchParams.get('category');
    let query=(url.searchParams.get('q')||'').slice(0,90);
    if (['#research-tools','#notes'].includes(url.hash)) choice='tools';
    const target=cards.find(c=>c.id===url.hash.slice(1));
    if (target) {
      if(choice!=='all' && choice!==target.dataset.category)
        choice=(!choice || choice==='featured') && target.dataset.featured ? 'featured' : target.dataset.category;
      query='';
      url.searchParams.delete('q');
      if(choice!=='featured') url.searchParams.set('category',choice);
    } else if(query && !choice) choice='all';
    if(!choice || choice==='featured') query='';
    render(choice,query,url,target);
    if (['#research-tools','#notes'].includes(url.hash)) work.scrollIntoView();
    if (target) {
      // Share the offset with native fragment navigation after layout.
      const inset=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      const top=innerHeight*.42-target.offsetHeight/2;
      target.style.scrollMarginTop=Math.max(12,top-inset)+'px';
      target.scrollIntoView({block:'start',behavior:'instant'});
    }
  }

  function change(choice,query='',push=false) {
    const url=stateURL();
    if (choice==='featured') url.searchParams.delete('category');
    else url.searchParams.set('category',choice);
    if (query) url.searchParams.set('q',query);
    else url.searchParams.delete('q');
    url.hash='work';
    const method=push?'pushState':'replaceState';
    try {history[method](null,'',url.href);}
    catch {history[method]({search:url.search},'',url.hash);}
    render(choice,query,url);
  }
  function switchView(choice) {
    change(choice,'',true);
    heading.focus({preventScroll:true});
    work.scrollIntoView();
  }

  function toggleMenu(open) {
    nav.classList.toggle('open',open);
    if (open) nav.querySelector('a').focus({preventScroll:true});
    menu.setAttribute('aria-expanded',String(open));
  }
  document.documentElement.classList.add('interactive');
  menu.hidden = false;
  menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
  document.addEventListener('click',e=> {if (!menu.contains(e.target)) toggleMenu(false);});
  document.addEventListener('keydown', e=> {
    if (e.key === 'Escape' && nav.classList.contains('open')) {toggleMenu(false);menu.focus();}
  });
  compactFilter.addEventListener('change',()=>change(compactFilter.value,search.value,true));
  for(const b of all('.filters button')) b.addEventListener('click',()=>{
    if(b.dataset.filter!==current) change(b.dataset.filter,search.value,true);
  });
  $('#all').addEventListener('click',()=>switchView('all'));
  $('#featured').addEventListener('click',()=>switchView('featured'));
  search.addEventListener('input',()=>change(current,search.value));
  $('#empty button').addEventListener('click',()=>{ change('all'); search.focus(); });
  route();
  window.addEventListener('hashchange',route);
  window.addEventListener('popstate',route);

  if (window.IntersectionObserver && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const reveal=new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting) {
        if (!entry.target.closest('.linked')) entry.target.classList.add('arriving');
        reveal.unobserve(entry.target);
      }
    });
    for(const image of all('[data-featured] .art,.graph>svg')) reveal.observe(image);
    for(const output of all('#cost,#sum')) {
      new MutationObserver(()=>output.classList.add('changed')).observe(output,{childList:true});
      output.addEventListener('animationend',()=>output.classList.remove('changed'));
    }
  }

  const quote = $('#cost');
  if (quote) {
    const sample=$('#sample'), dialog=$('#quote');
    if (dialog.showModal) {
      sample.hidden=false;
      sample.addEventListener('click',()=>dialog.showModal());
      dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close();});
    }
    // Totals in cents for 1–8 hours from Quoteleaf's sample. No customer data.
    const totals = quote.dataset.totals.split(',').map(Number);
    const step = all('[data-step]');
    let hours = 3;
    function showQuote() {
      $('#hours').textContent = hours + (zh ? ' 小时' : ' hr');
      quote.textContent='A$'+(totals[hours-1]/100).toFixed(2);
      step.forEach(button=>{
        button.disabled = hours+Number(button.dataset.step)<1 || hours+Number(button.dataset.step)>totals.length;
      });
    }
    step.forEach(button=>{
      button.hidden = false;
      button.addEventListener('click',()=>{
        hours += Number(button.dataset.step);
        showQuote();
      });
    });
    showQuote();
  }

  const caseTabs = all('.case-tabs button');
  const panels = caseTabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));
  function showCase(index) {
    caseTabs.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',String(i===index));
      tab.tabIndex=i===index ? 0 : -1;
      panels[i].hidden=i!==index;
    });
  }
  caseTabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>showCase(i));
    tab.addEventListener('keydown',e=>{
      const count=caseTabs.length;
      const dest={ArrowLeft:(i+count-1)%count,ArrowRight:(i+1)%count,Home:0,End:count-1}[e.key];
      if (dest===undefined) return;
      e.preventDefault();
      showCase(dest);
      caseTabs[dest].focus();
    });
  });
  showCase(0);
  $('.case-tabs').hidden=false;

  // The three white pixels from Jimp #1597 differ only in opacity.
  const shift=$('#mask-offset');
  function updateMask() {
    const offset=Number(shift.value);
    const original=[0,255,255], result=original.slice();
    const mask=$('#case-jimp .before') ? result : original;
    for (let i=offset;i<result.length;i++) {
      result[i]=Math.round(result[i]*mask[i-offset]/255);
    }
    $('#offset-value').textContent='+'+offset+' px';
    shift.setAttribute('aria-valuetext',offset+(zh?' 像素':' px'));
    all('.result .pixel').forEach((pixel,i)=>{
      pixel.textContent=result[i];
      pixel.classList.toggle('clear',result[i]===0);
    });
    const count=result.filter(Boolean).length;
    $('#case-jimp output').textContent=zh?count+' 个可见':count+' visible';
  }
  shift.disabled=false;
  shift.addEventListener('input',updateMask);
  updateMask();
  for (const panel of panels) {
    const graph=panel.querySelector('.graph');
    const controls=panel.querySelector('.switch');
    const output=panel.querySelector('output');
    controls.hidden=false;
    controls.addEventListener('click',event=>{
      const choice=event.target.closest('button');
      if (!choice) return;
      for(const b of controls.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b===choice));
      const state=choice.dataset.state;
      graph.classList.toggle('before',state==='before');
      if (panel.contains(shift)) updateMask();
      else output.textContent=output.dataset[state];
      graph.querySelectorAll('.labels text').forEach((el,i)=>{
        el.textContent=state==='before'?'0.00':((i+1)*0.25).toFixed(2);
      });
    });
  }
})();
