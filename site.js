(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const gh = 'https://github.com/';
  const source = id => gh + 'loaff123/' + id;
  const pages = 'https://loaff123.github.io/';
  const icon = (id = 'external') => '<svg class="icon" aria-hidden="true"><use href="#' + id + '"/></svg>';
  const gallery = $('#gallery');
  const dialog = $('dialog');
  const initialSize = 6;
  const languageFromUrl = () => location.hash === '#zh' || new URLSearchParams(location.search).get('lang') === 'zh';
  const preset = new URLSearchParams(location.search).get('category');
  let zh = languageFromUrl(), expanded = false;
  let filter = ['tools','business','creative'].includes(preset) ? preset : 'all';
  const tr = (en, cn) => zh ? cn : en;
  const pick = list => list[Number(zh)];
  const translations = $$('[data-zh]').map(el => [el, el.textContent, el.dataset.zh]);

  function drawGallery() {
    const matching = projects.filter(p => filter === 'all' || p.type === filter);
    const visible = filter === 'all' && !expanded ? matching.slice(0, initialSize) : matching;
    const info = $('#category-info');
    info.hidden = filter === 'all';
    const business = pages + 'listwell/showcase/' + tr('', '#zh');
    if (filter === 'business') {
      info.innerHTML = '<p>' + tr('I built these five demos with fictional records. Each has a browser interface and a command-line tool.', '这五个演示项目都使用虚构数据，既能在浏览器里操作，也能用命令行运行。') +
        '</p><a class="link" href="' + business + '">' + tr('Business portfolio', '商业应用作品集') + icon() + '</a>';
    } else if (filter === 'tools') {
      info.innerHTML = '<p>' + tr('Change the inputs in three interactive examples or inspect the original test cases on GitHub.', '试着改变三个交互示例的输入，或去 GitHub 检查原始测试用例。') +
        '</p><a class="link" href="#research-tools">' + tr('Six more tools', '另外六个工具') + icon('down') + '</a>';
    } else if (filter === 'creative') {
      info.textContent = tr('Use a desktop browser for keyboard controls and the WebGPU demo.', '需要键盘或 WebGPU 的作品，建议在电脑上体验。');
    }
    gallery.innerHTML = visible.map((p,i) => {
      const note = p.type === 'tools';
      const url = p.itch ? 'https://roguevariable.itch.io/' + p.itch + (['abyssal-ping','gilded-loom'].includes(p.id) ? '?ref=site' : '') :
        pages + p.id + '/' + (p.hash || (p.type === 'business' ? tr('', '#zh') : ''));
      const action = note ? tr('Try example', '操作示例') : p.itch ? tr('Play on itch.io', '在 itch.io 上玩') :
        p.id === 'dawngate-fleet' ? tr('Watch film', '观看短片') : tr('Open demo', '打开演示');
      const target = note ? 'button data-note="' + p.id + '" aria-haspopup="dialog"' : 'a href="' + url + '"';
      const end = note ? '</button>' : '</a>';
      const picture = note ? 'svg' : 'webp';
      const img = '<img src="assets/' + p.id + '.' + picture + '" ' + (i<3 ? 'fetchpriority="high"' : 'loading="lazy"') + ' alt="">';
      return '<article class="card"><' + target + ' class="image ' + p.type + ' ' + p.id + '" aria-label="' + action + ' · ' + p.name + '">' + img + end +
        '<div class="card-body"><div class="card-title"><h3>' + p.name + '</h3><span class="mono">' + (p.type === 'business' ? tr('Demo · ', '示例 · ') : '') + pick(p.tag) + '</span></div>' +
        '<p>' + pick(p.copy) + '</p><div class="project-links"><' + target + '>' + action + icon(note ? 'arrow' : 'external') + end +
        '<a href="' + source(p.id) + '" aria-label="' + tr('Source code', '源代码') + ' · ' + p.name + '">' + tr('Code', '源码') + icon() + '</a></div></div></article>';
    }).join('');
    $('#expand').hidden = filter !== 'all';
    $('#expand').setAttribute('aria-expanded', expanded);
    $('#expand').innerHTML = (expanded ? tr('Show fewer', '收起作品') : tr('Show all ' + projects.length + ' demos', '展开全部 ' + projects.length + ' 个演示')) + icon('plus');
    $$('.tabs button').forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === filter));
  }

  function render() {
    document.documentElement.lang = tr('en-AU', 'zh-Hans');
    document.title = tr('Siyan Zhao — Software & interactive work', 'Siyan Zhao — 软件与交互作品');
    translations.forEach(([el,en,cn]) => { el.textContent = tr(en,cn); });
    $$('[data-resume]').forEach(a => a.href = 'resume.html' + tr('', '#zh'));
    $('[data-business]').href = pages + 'listwell/showcase/' + tr('', '#zh');
    $('#menu').ariaLabel = tr('Menu', '菜单');
    $('#nav').ariaLabel = tr('Site', '站点导航');
    $('.tabs').ariaLabel = tr('Project category','项目分类');
    $('.graph>svg').ariaLabel = tr('Three weighted edges','三条带权重的边');
    $('#close').ariaLabel = tr('Close','关闭');
    drawGallery();
    $('#pulls').innerHTML = contributions.map(p => {
      const repo = gh + p.repo;
      const version = p.release ? '<a href="' + repo + '/blob/' + p.path + '">v' + p.release + icon() + '</a>' : '<span class="merged">' + tr('Merged', '已合并') + '</span>';
      return '<div class="row"><a href="' + repo + '/pull/' + p.pr + '">' + p.name + ' <b>#' + p.pr + '</b>' + icon() + '</a><p>' + pick(p.copy) + '</p>' + version + '</div>';
    }).join('');
    $('#experiments').innerHTML = projects.filter(p => p.title).map(p =>
      '<button data-note="' + p.id + '" aria-haspopup="dialog"><span class="mono">' + p.name + icon('arrow') +
      '</span><strong>' + pick(p.title) + '</strong><span>' + pick(p.prompt) + '</span></button>'
    ).join('');
    $('#research').innerHTML = research.map(([name, path, en, cn]) => {
      const repo = source(name.toLowerCase());
      return '<div class="row"><a href="' + repo + '">' + name + icon() + '</a><p>' + tr(en,cn) +
        '</p><a href="' + repo + '/blob/main/' + path + '">' + tr('Example', '查看实例') + icon() + '</a></div>';
    }).join('');
  }

  // Keep fragment links useful when a visitor switches languages or shares a section.
  function updateLanguage(next) {
    zh = next;
    const url = new URL(location.href);
    if (zh) url.searchParams.set('lang','zh');
    else url.searchParams.delete('lang');
    if (url.hash === '#zh') url.hash = '';
    history.replaceState(null, '', url);
    render();
  }
  $('#language').addEventListener('click', () => updateLanguage(!zh));
  window.addEventListener('hashchange', () => {
    if (languageFromUrl() !== zh || location.hash === '#zh') updateLanguage(languageFromUrl());
  });

  const menu = $('#menu');
  function showMenu(open) {
    $('#nav').classList.toggle('open', open);
    menu.setAttribute('aria-expanded',open);
  }
  menu.addEventListener('click', () => showMenu(!$('#nav').classList.contains('open')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#nav').classList.contains('open')) { showMenu(false); menu.focus(); }
  });
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) showMenu(false);
    const btn = e.target.closest('[data-note]');
    if (btn) {
      window.renderNote($('#note'), btn.dataset.note, zh);
      dialog.showModal();
      dialog.scrollTop = 0;
    }
  });
  $('#close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    const box = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => $('#note').replaceChildren());
  $$('.tabs button').forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.filter;
    const url = new URL(location.href);
    if (filter === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category',filter);
    url.hash = 'work';
    history.replaceState(null, '', url);
    expanded = false;
    drawGallery();
  }));
  $('#expand').addEventListener('click', () => {
    expanded = !expanded;
    drawGallery();
    if (expanded) gallery.children[initialSize].querySelector('.image').focus({preventScroll:true});
    (expanded ? gallery.children[initialSize] : $('#work')).scrollIntoView({block:'start'});
  });
  $$('.comparison button').forEach(b => b.addEventListener('click', () => {
    const before = b.dataset.state === 'before';
    $('.graph').classList.toggle('before',before);
    $$('.comparison button').forEach(other => other.setAttribute('aria-pressed', other === b));
    $$('.labels text').forEach((t,i) => t.textContent = before ? '0.00' : ((i+1)*.25).toFixed(2));
    $('#sum').textContent = before ? 'Σ = 0.00' : 'Σ = 1.50';
  }));

  const clock = new Intl.DateTimeFormat('en-AU', {timeZone:'Australia/Melbourne',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'short'});
  const tick = () => { $('#local-time').textContent = clock.format(new Date()); };
  tick();
  setInterval(tick, 15000);
  if (location.hash === '#zh') updateLanguage(true);
  else render();
})();
