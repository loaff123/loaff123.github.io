// Small, self-contained models of three public examples. No external data is loaded.
(() => {
  'use strict';

  const notes = {
    querywitness: {
      name: 'QueryWitness',
      title: ['One row, two counts', '只有一行，为什么两次计数不同？'],
      intro: [
        'One row gives me two answers, 0 and 1. The only value in the table is NULL. That’s enough to test whether I can replace COUNT(x) with COUNT(*).',
        '表里只有一行，唯一的值是 NULL。两种写法算出了 0 和 1。只靠这一行，我就能看出把 COUNT(x) 换成 COUNT(*) 会改变结果。'
      ],
      limit: [
        'QueryWitness looks for small SQLite databases where two queries disagree. This page models the two counts directly. One disagreement settles this rewrite, but a search that finds none cannot prove equivalence.',
        'QueryWitness 会在小型 SQLite 数据库中寻找让两条查询产生不同结果的反例。这里直接演示两种计数规则。一个反例就能推翻这次改写，但搜索没找到反例，也不能证明两条查询等价。'
      ],
      evidence: 'benchmarks/v1/witnesses/count_nullable/fixture.sql',
      link: ['See the SQL fixture', '查看 SQL 反例'],
      mount: counts
    },
    bijectionlens: {
      name: 'BijectionLens',
      title: ['Which zero gets a partner?', '哪个数该和零配对？'],
      intro: [
        'At a tolerance of 0.8, I can pair 0.75 with either 0 or 1.5. If I take the first option, the next number has nowhere to go. Each value on the right can only be used once.',
        '容差设为 0.8 时，左边的 0.75 可以与右边的 0 或 1.5 配对。选了第一个，左边剩下的 0 就没有对象了。右边的每个数都只能用一次。'
      ],
      limit: [
        'For two values I can check both possible orders by hand. BijectionLens builds a graph of allowed pairs for larger lists. The tolerance is an absolute distance. A valid pairing need not be unique.',
        '只有两个数时，我可以手算两种排列。列表更长时，BijectionLens 会把允许的配对连成图，再找完整匹配。容差按绝对距离计算，满足条件的配对可能不止一种。'
      ],
      evidence: 'README.md#L23-L54',
      link: ['Check the Python example', '查看 Python 示例'],
      mount: matching
    },
    joinwitness: {
      name: 'JoinWitness',
      title: ['How four orders add up to 510', '四笔订单怎么加出了 510？'],
      intro: [
        'Four orders total 250. After I add customer details with a left join, I get eight rows totalling 510. The order amounts never changed. Some of them got counted more than once.',
        '四笔订单合计 250。我用左连接补上客户资料，结果变成了八行，合计 510。订单金额没变，有的订单却被重复算了好几次。'
      ],
      limit: [
        'JoinWitness predicts these totals from the number of matches for each key. In this example I expect one customer record per order. Multiple matches can be intentional in a different report.',
        'JoinWitness 根据每个键的匹配次数预测行数和金额。这个例子里，我希望每笔订单只对应一条客户记录。换一份报表，一对多的匹配也可能正是需要的结果。'
      ],
      evidence: 'README.md#L11-L50',
      link: ['Inspect both CSV tables', '查看两张 CSV 表'],
      mount: joins
    }
  };

  window.renderNote = function renderNote(host, slug, zh = false) {
    const note = notes[slug];
    if (!Object.hasOwn(notes, slug)) return;
    const t = (en, cn) => zh ? cn : en;
    const repo = 'https://github.com/loaff123/' + slug;
    host.innerHTML = `<article class="notebook" lang="${t('en', 'zh-Hans')}">
      <div class="nb-label">${note.name}</div>
      <h2 id="note-title">${t(...note.title)}</h2>
      <p>${t(...note.intro)}</p>
      <div class="nb-demo"></div>
      <p class="nb-limit">${t(...note.limit)}</p>
      <div class="nb-links">
        <a href="${repo}/blob/main/${note.evidence}" target="_blank" rel="noopener noreferrer">${t(...note.link)} <span aria-hidden="true">↗</span></a>
        <a href="${repo}" target="_blank" rel="noopener noreferrer">${t('Repository', '项目仓库')} <span aria-hidden="true">↗</span></a>
      </div>
    </article>`;
    note.mount(host.querySelector('.nb-demo'), t);
  };

  function counts(el, t) {
    const rows = [null];
    el.innerHTML = `<div class="nb-line"><strong>${t('Values in column x', 'x 列的值')}</strong>
        <button type="button" data-reset>${t('Reset', '重置')}</button></div>
      <div class="nb-rows"></div>
      <div class="nb-buttons">
        <button type="button" data-number>${t('Add 7', '添加 7')}</button>
        <button type="button" data-null>${t('Add NULL', '添加 NULL')}</button>
        <button type="button" data-drop>${t('Remove last', '删除末行')}</button>
      </div>
      <div class="nb-result" role="status" aria-atomic="true"></div>`;
    function update() {
      const nonNull = rows.filter(x => x !== null).length;
      const skipped = rows.length - nonNull;
      el.querySelector('.nb-rows').innerHTML = rows.map(x => x === null
        ? '<span class="nb-missing">NULL</span>' : '<span>7</span>').join('') ||
        `<i>${t('Empty table', '空表')}</i>`;
      el.querySelector('[data-drop]').disabled = !rows.length;
      el.querySelector('[data-number]').disabled = el.querySelector('[data-null]').disabled = rows.length >= 6;
      el.querySelector('.nb-result').innerHTML = `<div class="nb-pair">
          <div><code>COUNT(x)</code><b>${nonNull}</b></div>
          <div><code>COUNT(*)</code><b>${rows.length}</b></div>
        </div><p>${skipped ? t(
          `COUNT(x) skips ${skipped} NULL ${skipped === 1 ? 'value' : 'values'}. COUNT(*) counts every row.`,
          `COUNT(x) 跳过了 ${skipped} 个 NULL。COUNT(*) 把每一行都算进去。`
        ) : t('Both counts agree because no row contains NULL.', '表里没有 NULL，两种写法的结果相同。')}
        ${rows.length >= 6 ? t('This demo holds six rows.', '演示最多保留六行。') : ''}</p>`;
    }
    el.querySelector('[data-number]').onclick = () => { rows.push(7); update(); };
    el.querySelector('[data-null]').onclick = () => { rows.push(null); update(); };
    el.querySelector('[data-drop]').onclick = () => { rows.pop(); update(); };
    el.querySelector('[data-reset]').onclick = () => { rows.splice(0, rows.length, null); update(); };
    update();
  }

  function matching(el, t) {
    // Work in integer hundredths to make the inclusive distance check transparent.
    const left = [75, 0], right = [0, 150];
    el.innerHTML = `<div class="nb-line"><label for="nb-tolerance">${t('Absolute tolerance', '绝对容差')}</label>
        <button type="button" data-reset>${t('Reset', '重置')}</button></div>
      <div class="nb-range"><span>0</span><input type="range" id="nb-tolerance" min="0" max="150" step="5" value="80"><span>1.5</span>
        <strong></strong></div>
      <div class="nb-result" role="status" aria-atomic="true"></div>`;
    const slider = el.querySelector('input');
    function diagram(title, pairs) {
      const count = pairs.filter(j => j >= 0).length;
      const links = pairs.map((j, i) => j < 0 ? '' :
        `<line x1="47" y1="${19 + 38*i}" x2="121" y2="${19 + 38*j}"/>`).join('');
      const nodes = [left,right].map((items,k) => items.map((value,i) => {
        const matched = k ? pairs.includes(i) : pairs[i] >= 0;
        return `<g class="${matched ? '' : 'nb-loose'}"><circle cx="${k ? 121 : 47}" cy="${19 + 38*i}" r="4"/>
            <text text-anchor="${k ? 'start' : 'end'}" x="${k ? 132 : 36}" y="${24 + 38*i}">${value / 100}</text></g>`;
      }).join('')).join('');
      const description = pairs.map((j,i) => left[i]/100 + (j<0 ? t(' unpaired',' 未配对') : ' → '+right[j]/100)).join(', ');
      return `<div><strong>${title}</strong><svg viewBox="0 0 169 76" role="img" aria-label="${description}">${links}${nodes}</svg>
        <small>${count} / 2 ${t('paired', '已配对')}</small></div>`;
    }
    function update() {
      const tolerance = +slider.value;
      const valid = (i,j) => Math.abs(left[i] - right[j]) <= tolerance;
      const used = new Set();
      const first = left.map((_,i) => {
        const j = right.findIndex((_,j) => !used.has(j) && valid(i,j));
        if (j >= 0) used.add(j);
        return j;
      });
      const full = [[0,1],[1,0]].filter(order => order.every((j,i) => valid(i,j)));
      const explanation = full.length === 0
        ? t('Neither order works. Both options for 0.75 are 0.75 away. Raise the tolerance to 0.75 to allow them.', '两种排列都不行。0.75 到两边的距离都是 0.75。把容差调到 0.75 就可以配对。')
        : full.length === 1
          ? t('Only one order works. Pair 0.75 with 1.5 to leave 0 for 0. Try lowering the tolerance below 0.75.', '只有一种完整配对。把 0.75 配给 1.5，两个 0 就能配在一起。试着把容差降到 0.75 以下。')
          : t('Both orders work. Even 0 and 1.5 fit the tolerance now.', '两种排列都行。即使是 0 和 1.5，距离也在容差范围内。');
      const value = (tolerance/100).toFixed(2);
      slider.setAttribute('aria-valuetext', value);
      el.querySelector('.nb-range strong').textContent = value;
      el.querySelector('.nb-result').innerHTML = `<div class="nb-pair nb-graphs">
          ${diagram(t('First available','按顺序选'),first)}
          ${diagram(t('Try both orders','检查两种排列'),full[0] || first)}
        </div><p>${explanation}</p>`;
    }
    slider.oninput = update;
    el.querySelector('[data-reset]').onclick = () => { slider.value = '80'; update(); };
    update();
  }

  function joins(el, t) {
    const amounts = [100,90,-30,90];
    const matches = [3,2,2,0];
    el.innerHTML = `<div class="nb-line"><strong>${t('Change the lookup matches', '调整客户表中的匹配数')}</strong>
        <button type="button" data-reset>${t('Reset', '重置')}</button></div>
      <table><thead><tr><th>${t('Customer','客户')}</th><th>${t('Order','金额')}</th><th>${t('Matches','匹配数')}</th><th>${t('Sum','小计')}</th></tr></thead>
      <tbody>${amounts.map((amount,i) => `<tr>
        <th scope="row">C00${i+1}</th><td>${amount}</td>
        <td><select aria-label="${t('Matches for ', '匹配数 ')}C00${i+1}">${[0,1,2,3,4].map(n => `<option ${n===matches[i]?'selected':''}>${n}</option>`).join('')}</select></td>
        <td></td></tr>`).join('')}</tbody></table>
      <div class="nb-result" role="status" aria-atomic="true"></div>`;
    const selects = Array.from(el.querySelectorAll('select'));
    function update() {
      let sum = 0, rows = 0;
      selects.forEach((select,i) => {
        const copies = Math.max(1,Number(select.value));
        const subtotal = amounts[i] * copies;
        select.closest('tr').lastElementChild.textContent = subtotal;
        sum += subtotal;
        rows += copies;
      });
      const hidden = 30 * Math.max(0,Number(selects[2].value)-1);
      el.querySelector('.nb-result').innerHTML = `<div class="nb-pair">
          <div>${t('Rows','行数')}<b>4 → ${rows}</b></div>
          <div>${t('Total','合计')}<b>250 → ${sum}</b></div>
        </div><p>${t('A left join keeps an unmatched order once.', '左连接会把没有匹配的订单保留一次。')}
          ${hidden ? t(`Extra copies of the −30 order reduce the sum by ${hidden}.`, `重复计算 −30 的订单让合计少了 ${hidden}。`)
            : t('Increase C003 to two matches to see what a repeated negative amount does.', '把 C003 的匹配数调到 2，观察负数重复计算的效果。')}</p>`;
    }
    selects.forEach(s => { s.onchange=update; });
    el.querySelector('[data-reset]').onclick = () => {
      selects.forEach((s,i) => { s.value = matches[i]; });
      update();
    };
    update();
  }
})();
