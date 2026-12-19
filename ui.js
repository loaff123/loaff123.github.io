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

  function route() {
    const state = new URL(location.href);
    const isLegacy = state.hash === '#zh' || state.searchParams.get('lang') === 'zh';
    if (!zh && isLegacy) {
      const dest = new URL('zh.html',location.href);
      state.searchParams.delete('lang');
      dest.search = state.search;
      dest.hash = state.hash === '#zh' ? '' : state.hash;
      location.replace(dest.href);
      return;
    }
    let filter = state.searchParams.get('category');
    if (state.hash === '#research-tools') filter = 'tools';
    if (state.hash.startsWith('#project-')) {
      const selected = cards.find(c => c.id === state.hash.slice(1));
      if (selected && !(filter === 'all' || filter === selected.dataset.category ||
          (!filter && selected.hasAttribute('data-featured')))) filter = selected.dataset.category;
    }
    filterCards(filter, false);
    if (state.hash === '#research-tools') $('#work').scrollIntoView();
    if (state.hash.startsWith('#project-')) document.getElementById(state.hash.slice(1))?.scrollIntoView();
  }

  function filterCards(choice, write) {
    if (!filters.some(f=>f.dataset.filter===choice)) choice = 'featured';
    compactFilter.value = choice;
    let visible = 0;
    cards.forEach(card=>{
      card.hidden = !(choice === 'all' || choice === card.dataset.category ||
          (choice === 'featured' && card.hasAttribute('data-featured')));
      if (!card.hidden) visible++;
    });
    for (const f of filters) f.setAttribute('aria-pressed',String(f.dataset.filter===choice));
    $('#count').textContent = zh ? '显示 '+visible+' 个作品' : 'Showing '+visible+' projects';
    $('#all').hidden = choice !== 'featured';
    const current = new URL(location.href);
    if (choice === 'featured') current.searchParams.delete('category');
    else current.searchParams.set('category',choice);
    if (write) {
      current.hash = 'work';
      // Some browsers restrict query changes for local file previews.
      try {history.replaceState(null,'',current.href);} catch {}
    }
    const alt = new URL(zh?'index.html':'zh.html',location.href);
    alt.search = current.search;
    alt.searchParams.delete('lang');
    alt.hash = current.hash === '#zh' ? '' : current.hash;
    language.href = alt.href;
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
  $('.filters').hidden = false;
  compactFilter.hidden = false;
  compactFilter.addEventListener('change',()=>filterCards(compactFilter.value,true));
  filters.forEach(b=>b.addEventListener('click',()=>filterCards(b.dataset.filter,true)));
  $('#all').addEventListener('click',()=>{
    filterCards('all',true);
    (compactFilter.offsetWidth ? compactFilter : $('[data-filter="all"]')).focus({preventScroll:true});
    $('#work').scrollIntoView();
  });
  route();
  window.addEventListener('hashchange',route);
  window.addEventListener('popstate',route);

  // Observe artwork, never navigation, copy or buttons. Each illustration enters once.
  // A filter or a hash change must not replay an already visible section.
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  if ('IntersectionObserver' in window) {
    const arrivals = new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < .08) continue;
        arrivals.unobserve(entry.target);
        if (motion.matches) entry.target.classList.add('arriving');
      }
    }, {threshold:.08});
    all('.art img, .receipt img, .graph>svg').forEach(el=>arrivals.observe(el));
  }

  // A single DOM update keeps the final value immediately available to screen readers.
  function showResult(output, value) {
    if (value === output.textContent) return;
    output.textContent = value;
    if (!motion.matches) return;
    output.classList.add('changed');
    // Rapid taps restart the same accent instead of queuing a sequence.
    output.getAnimations?.().forEach(effect=>{
      if (effect.animationName === 'confirm-value') effect.currentTime = 0;
    });
  }
  function finishMotion(e) {
    if (e.animationName === 'reveal-art') e.target.classList.remove('arriving');
    if (e.animationName === 'confirm-value') e.target.classList.remove('changed');
  }
  document.addEventListener('animationend',finishMotion);
  document.addEventListener('animationcancel',finishMotion);

  const quote = $('#cost');
  if (quote) {
    // Totals in cents for 1–8 hours from Quoteleaf's sample. No customer data.
    const totals = quote.dataset.totals.split(',').map(Number);
    const step = all('[data-step]');
    let hours = 3;
    function showQuote() {
      $('#hours').textContent = hours + (zh ? ' 小时' : ' hr');
      showResult(quote, 'A$'+(totals[hours-1]/100).toFixed(2));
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

  const states = all('[data-state]');
  $('.switch').hidden = false;
  states.forEach(button=>button.addEventListener('click',()=>{
    states.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const before = button.dataset.state === 'before';
    $('.graph').classList.toggle('before',before);
    all('.labels text').forEach((el,i)=>{el.textContent=before?'0.00':((i+1)*0.25).toFixed(2);});
    showResult($('#sum'),(zh?'合计 ':'Total ')+(before?'0.00':'1.50'));
  }));

  // Keep the three technical demonstrations off the initial request path.
  const dialog = $('#notebook-view');
  let files;
  function loadNotebook() {
    if (files) return files;
    const css = document.createElement('link');
    css.rel='stylesheet'; css.href='notes/notes.css';
    const script = document.createElement('script');
    script.src='notes/notes.js';
    files = Promise.all([css,script].map(el=>new Promise((resolve,reject)=>{
      el.onload = resolve; el.onerror = reject; document.head.append(el);
    })));
    return files;
  }
  if (dialog.showModal) all('[data-note]').forEach(link=>{
    link.setAttribute('aria-haspopup','dialog');
    if (link.classList.contains('textlink')) {
      link.firstChild.textContent=zh?'操作示例':'Try example';
      link.querySelector('use').setAttribute('href','#arrow');
    }
    link.addEventListener('click',async e=>{
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      try {
        await loadNotebook();
        const id = link.dataset.note;
        const card = document.getElementById('project-'+id);
        const entry = all('.notes a').find(item=>item.dataset.note===id);
        window.renderNote($('#note'),id,zh,{
          name:card.querySelector('h3').textContent,
          title:entry.querySelector('h3').textContent,
          repo:card.querySelector('.source').href,
          example:entry.href
        });
        if (!dialog.open) dialog.showModal();
        dialog.scrollTop = 0;
      } catch {location.assign(link.href);}
    });
  });
  dialog.addEventListener('click',e=>{
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) dialog.close();
  });
})();
