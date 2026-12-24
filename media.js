(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (en,cn) => zh ? cn : en;
  const ordinary = e => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button);
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const cinema = $('#cinema'), audio = $('#audio'), mini = $('#mini');
  const covers = all('.preview');
  const fine = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const allowMotion = () => motion.matches && !navigator.connection?.saveData;
  let active, pending;
  const sleeve=$('#sleeve'), lyric=$('#lyric');

  // The posters remain ordinary links. Load only the silent preview that is about to play.
  function stopClip() {
    clearTimeout(pending);
    if (!active) return;
    const {video,button} = active;
    active = null;
    video.pause();
    video.classList.remove('show');
    if (button) {
      button.setAttribute('aria-pressed','false');
      button.textContent = t('Preview','预览');
    }
  }
  function preview(video,button,{manual=false,once=false}={}) {
    stopClip();
    if (!video.dataset.clip || document.hidden || document.querySelector('dialog[open]')) return;
    if (!manual && !audio.paused && sleeve.contains(video)) return;
    const request = active = {video,button,manual,once};
    video.muted = true;
    if (video.closest('#work')) video.loop=!once && !video.hasAttribute('data-feature-clip');
    if (video.getAttribute('src')!==video.dataset.clip) video.src=video.dataset.clip;
    else video.currentTime=0;
    video.play().then(()=>{
      if (active!==request) return;
      video.classList.add('show');
      if (button) {
        button.setAttribute('aria-pressed','true');
        button.textContent=t('Stop','停止');
      }
    }).catch(()=>{ if (active===request) stopClip(); });
  }
  const offscreen = window.IntersectionObserver && new IntersectionObserver(entries=>{
    if (entries.some(e=>!e.isIntersecting && active?.video===e.target)) stopClip();
  });
  for (const video of covers) {
    const box = video.closest('.screen,.art,.showcase');
    const featured = video.hasAttribute('data-feature-clip');
    const button = box.querySelector('.try-clip');
    box.addEventListener('pointerenter',event=>{
      if (!fine.matches || event.pointerType==='touch' || !allowMotion()) return;
      if (!video.dataset.clip || active?.video===video) return;
      clearTimeout(pending);
      pending=setTimeout(()=>{
        if (allowMotion() && box.matches(':hover')) preview(video,button);
      },featured ? 250 : 300);
    });
    box.addEventListener('pointerleave',event=>{
      if (event.pointerType==='touch') return;
      clearTimeout(pending);
      if (active?.video===video && !active.manual && !active.once) stopClip();
    });
    if (button) {
      button.hidden=!video.dataset.clip;
      button.addEventListener('click',()=>active?.video===video ? stopClip() : preview(video,button,{manual:true}));
    }
    video.addEventListener('error',()=>{ if(active?.video===video) stopClip(); });
    video.addEventListener('ended',()=>{
      if (active?.video!==video) return;
      if (active.once) stopClip();
      else if (video===hero) video.classList.remove('show');
    });
    offscreen?.observe(video);
  }
  // Touch previews share the hover player. Only the hero and the six large
  // covers participate. On a phone the compact catalogue stays still.
  const work=$('#work'), hero=$('.showcase video');
  const featured=all('[data-feature-clip]');
  const touch=matchMedia('(hover: none) and (pointer: coarse)');
  let scrollFrame, focusClip, landing, deferredLink;
  // Keep normal touch previews out of the way until the visitor scrolls on.
  function inFocus(card) {
    const box=card.getBoundingClientRect();
    return box.height && box.bottom>innerHeight*.25 && box.top<innerHeight*.65;
  }
  function projectChanged() {
    resetPreviews();
    const card=work.querySelector('.linked');
    landing=card;
    deferredLink=card && document.hidden;
    if (deferredLink) return;
    const video=card?.querySelector('video.preview');
    if (!video || !allowMotion()) return;
    pending=setTimeout(()=>{
      if (landing===card && inFocus(card) && allowMotion()) preview(video,null,{once:true});
    },300);
  }
  function centeredClip() {
    if (!touch.matches || !allowMotion() || document.hidden ||
        active?.manual || document.querySelector('dialog[open]')) return null;
    const center=innerHeight/2;
    const rect=hero.getBoundingClientRect();
    const visible=Math.min(innerHeight,rect.bottom)-Math.max(0,rect.top);
    const heroCenter=rect.top+rect.height/2;
    let best=heroCenter>center*.5 && visible>=rect.height*.55 ? hero : null;
    if (!work.classList.contains('selected')) return best;
    let distance=best ? Math.abs(heroCenter-center) : center*.57;
    for (const video of featured) {
      const box=video.parentElement.getBoundingClientRect();
      const delta=Math.abs(box.top+box.height/2-center);
      if (box.height && delta<distance) {
        best=video;
        distance=delta;
      }
    }
    return best;
  }
  function followScroll() {
    scrollFrame=0;
    if (!touch.matches) return;
    if (landing) {
      if (inFocus(landing)) return;
      landing=null;
      if (active?.once) stopClip();
    }
    const next=centeredClip();
    if (focusClip!==next) {
      if (focusClip && active?.video===focusClip) stopClip();
      focusClip=next;
    }
    clearTimeout(pending);
    if (!next || active?.video===next) return;
    // Let a swipe finish before fetching any video. A completed clip remains
    // in place until its cover leaves focus, so small scrolls don't replay it.
    pending=setTimeout(()=>{
      if (centeredClip()===next) preview(next);
    },500);
  }
  function queueScroll() {
    if (touch.matches && !scrollFrame) scrollFrame=requestAnimationFrame(followScroll);
  }
  function resetPreviews() {
    stopClip();
    focusClip=null;
    queueScroll();
  }
  window.addEventListener('scroll',queueScroll,{passive:true});
  window.addEventListener('resize',queueScroll);
  window.addEventListener('pageshow',queueScroll);
  // Touch already follows the centered cover. On desktop, start only on
  // the first visible home view, never over a project link or a prior preview.
  function openHarbor() {
    if (document.hidden) {
      document.addEventListener('visibilitychange',openHarbor,{once:true});
      return;
    }
    if (touch.matches || !allowMotion() || active || landing || hero.hasAttribute('src')) return;
    if (location.hash && location.hash!=='#top') return;
    if (inFocus(hero)) preview(hero,null,{once:true});
  }
  window.addEventListener('pageshow',openHarbor,{once:true});
  window.addEventListener('pagehide',stopClip);
  touch.addEventListener('change',resetPreviews);
  navigator.connection?.addEventListener?.('change',()=>{
    if (navigator.connection.saveData && !active?.manual) stopClip();
  });
  motion.addEventListener('change',resetPreviews);
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden && deferredLink) projectChanged();
    else resetPreviews();
  });
  work.addEventListener('projectchange',projectChanged);
  document.addEventListener('keydown',e=>{if(e.key==='Escape') stopClip();});

  // A single modal for local files and provider players. Always offer a direct link.
  const frame = $('#screening'), links = $('#watch-links');
  function alternate(href,label) {
    const a=document.createElement('a');
    a.href=href;
    a.textContent=label+' ↗';
    a.target='_blank';
    a.rel='noopener';
    links.append(a);
  }
  function watch(anchor) {
    stopClip();
    audio.pause();
    const {title,youtube,bili,part}=anchor.dataset;
    $('#film-name').textContent=title;
    links.replaceChildren();
    const yt='https://www.youtube.com/watch?v='+youtube;
    const bv=bili && 'https://www.bilibili.com/video/'+bili+'/?p='+part;
    const local=anchor.getAttribute('href').startsWith('media/');
    const player=document.createElement(local?'video':'iframe');
    if (local) {
      player.controls=true;
      player.playsInline=true;
      player.poster=anchor.querySelector('img').src;
      player.src=anchor.href;
      player.setAttribute('aria-label',title);
    } else {
      player.title=title;
      player.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen=true;
      player.referrerPolicy='strict-origin-when-cross-origin';
      player.src=zh && bv
        ? 'https://player.bilibili.com/player.html?bvid='+bili+'&p='+part+'&danmaku=0&autoplay=1'
        : 'https://www.youtube-nocookie.com/embed/'+youtube+'?playsinline=1&autoplay=1&rel=0';
    }
    if (zh && bv) alternate(bv,'哔哩哔哩');
    alternate(yt,'YouTube');
    if (!zh && bv) alternate(bv,'Bilibili');
    frame.replaceChildren(player);
    cinema.showModal();
    if (local) player.play().catch(()=>{}); // Native controls remain available.
  }
  if (cinema.showModal) for (const a of all('[data-watch]')) {
    if (location.protocol==='file:' && !a.getAttribute('href').startsWith('media/')) continue;
    a.setAttribute('aria-haspopup','dialog');
    a.addEventListener('click',e=>{
      if (!ordinary(e)) return;
      e.preventDefault();
      watch(a);
    });
  }
  cinema.addEventListener('close',()=>{
    frame.querySelector('video')?.pause();
    frame.replaceChildren();
  });
  cinema.addEventListener('click',e=>{
    if (e.target!==cinema) return;
    const r=cinema.getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) cinema.close();
  });

  // Keep the main and compact controls in sync with one audio element.
  const songs=all('[data-song]'), seek=$('#position');
  const picker=$('.album-picker'), releases=all('#music [data-release]');
  const choices=all('.album-picker button');
  let cues=[];
  let index=0, away=false, engaged=false, seeking=false;
  const format=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
  const label=(name,value)=>all('[data-action="'+name+'"]').forEach(b=>b.setAttribute('aria-label',value));
  function sync() {
    const playing=!audio.paused && !audio.ended;
    document.body.classList.toggle('listening',playing);
    label('play',(playing?t('Pause','暂停'):t('Play','播放'))+' · '+songs[index].dataset.title);
    if (!away && !playing) engaged=false;
    mini.hidden=!(away && engaged);
  }
  function progress(position=audio.currentTime) {
    const line=cues.findLast(([time])=>time<=position)?.[1] || '';
    if (lyric.textContent!==line) lyric.textContent=line;
    seek.value=position;
    seek.style.setProperty('--played',(100*Number(seek.value)/Number(seek.max))+'%');
    $('#elapsed').textContent=format(position);
    seek.setAttribute('aria-valuetext',format(position)+' / '+$('#duration').textContent);
  }
  function select(i) {
    index=(i+songs.length)%songs.length;
    const a=songs[index], mv=a.nextElementSibling;
    const record=a.closest('[data-release]');
    for (const panel of releases) panel.hidden=panel!==record;
    for (const button of choices) {
      button.setAttribute('aria-pressed',String(button.getAttribute('aria-controls')===record.id));
    }
    $('#release-link').href=record.dataset.release;
    for(const item of songs) {
      if(item===a) item.setAttribute('aria-current','true');
      else item.removeAttribute('aria-current');
    }
    stopClip();
    const pic=sleeve.querySelector('img'), clip=sleeve.querySelector('video');
    const poster=a.dataset.art;
    // Scroll the track list only. Changing songs should never move the page.
    const row=a.parentElement, list=row.parentElement;
    const top=row.offsetTop, bottom=top+row.offsetHeight;
    if (top<list.scrollTop) list.scrollTop=top;
    else if (bottom>list.scrollTop+list.clientHeight) list.scrollTop=bottom-list.clientHeight;
    if (pic.getAttribute('src')!==poster) pic.src=poster;
    clip.dataset.clip=a.dataset.preview;
    sleeve.parentElement.querySelector('.try-clip').hidden=!a.dataset.preview;
    sleeve.classList.toggle('audio-only', !mv);
    sleeve.removeAttribute('aria-haspopup');
    if (mv?.hasAttribute('aria-haspopup')) sleeve.setAttribute('aria-haspopup','dialog');
    const source=mv || a;
    for (const key of ['href','aria-label','data-title','data-youtube','data-bili','data-part']) {
      if (source.hasAttribute(key)) sleeve.setAttribute(key,source.getAttribute(key));
      else sleeve.removeAttribute(key);
    }
    $('#song-index').textContent=[index+1,songs.length].map(n=>String(n).padStart(2,'0')).join(' / ');
    $('#mini img').src=a.querySelector('img').src;
    $('#mini span').textContent=a.dataset.title;
    cues=JSON.parse(a.dataset.lyrics);
    seek.max=a.dataset.seconds;
    $('#duration').textContent=format(+seek.max);
    progress(0);
    sync();
  }
  function start() {
    stopClip();
    const song=songs[index];
    $('#media-error').hidden=true;
    if (audio.src!==song.href || audio.error) audio.src=song.href;
    audio.play().catch(error=>{
      if(error.name!=='AbortError') $('#media-error').hidden=false;
      sync();
    });
  }
  function toggle() {if (audio.paused) start(); else audio.pause();}
  const change=n=>{select(n);start();};
  // All EPs share a queue. Choosing a sleeve while paused must stay silent.
  for (const button of choices) button.addEventListener('click',()=>{
    const record=document.getElementById(button.getAttribute('aria-controls'));
    if (!record.hidden) return;
    const playing=!audio.paused && !audio.ended;
    const first=songs.indexOf(record.querySelector('[data-song]'));
    seeking=false;
    if (playing) change(first);
    else {
      audio.removeAttribute('src');
      audio.load();
      $('#media-error').hidden=true;
      select(first);
    }
  });
  songs.forEach((a,i)=>{
    a.setAttribute('aria-label',t('Play or pause','播放或暂停')+' · '+a.dataset.title);
    a.addEventListener('click',e=>{
      if (!ordinary(e)) return;
      e.preventDefault();
      if(index===i) toggle();
      else change(i);
    });
  });
  sleeve.addEventListener('click',e=>{
    if (!ordinary(e)) return;
    if (sleeve.classList.contains('audio-only')) { e.preventDefault(); toggle(); }
    else if (sleeve.hasAttribute('aria-haspopup')) { e.preventDefault(); watch(sleeve); }
  });
  const actions={play:toggle,prev:()=>change(index-1),next:()=>change(index+1),mute:()=>{
    audio.muted=!audio.muted;
    document.body.classList.toggle('quiet',audio.muted);
    label('mute',audio.muted?t('Unmute','取消静音'):t('Mute','静音'));
  }};
  all('[data-action]').forEach(btn=>btn.addEventListener('click',actions[btn.dataset.action]));
  $('#stop-music').addEventListener('click',()=>{
    engaged=false;
    audio.pause();
    audio.currentTime=0;
    sync();
  });
  audio.addEventListener('playing',()=>{
    engaged=true;
    $('#player-state').textContent=t('Playing ','正在播放 ')+songs[index].dataset.title;
    sync();
  });
  audio.addEventListener('pause',()=>{
    $('#player-state').textContent='';
    sync();
  });
  audio.addEventListener('ended',()=>{
    if (index+1<songs.length) change(index+1);
    else {engaged=false; sync();}
  });
  audio.addEventListener('loadedmetadata',()=>{
    if (!Number.isFinite(audio.duration)) return;
    seek.max=audio.duration;
    $('#duration').textContent=format(Math.round(audio.duration));
  });
  audio.addEventListener('timeupdate',()=>{ if (!seeking) progress(); });
  seek.addEventListener('input',()=>{seeking=true;progress(Number(seek.value));});
  seek.addEventListener('change',()=>{
    const position=Number(seek.value);
    if (!audio.src) audio.src=songs[index].href;
    audio.currentTime=position;
    seeking=false;
  });
  seek.addEventListener('pointercancel',()=>{seeking=false;});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{away=!entry.isIntersecting;sync();}).observe($('.transport'));
  }
  select(0);
  // Selecting an album cancels previews, so handle the incoming link last.
  projectChanged();
  picker.hidden=false;
  $('.transport').hidden=false;
})();
