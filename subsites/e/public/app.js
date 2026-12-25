const $ = (id) => document.getElementById(id);
const langs = ['en', 'zh', 'th'];
const langParam = new URLSearchParams(location.search).get('lang');
let lang = langs.includes(langParam) ? langParam : 'en';
let domain = -1,
  level = -1;
let selected = new Set();
let notes = '';
let mode = 0;
const translate = (values) => values[langs.indexOf(lang)];
const t = (...values) => translate(values);
const money = (n) => '฿' + n.toLocaleString('en-US');
const month = () => t('/mo', '/月', '/เดือน');
const panel = $('panel');
const paths = {
  launch: 'M3 11v-2l14-5v14L3 13zm5 4 2 6H6l-2-7m16-5v4',
  chat: 'M21 11a9 8 0 0 1-9 8c-1 0-2-.1-3-.4L4 21l1-5a9 8 0 1 1 16-5M8 11h.1m3.9 0h.1m3.9 0h.1',
  pen: 'M4 15 16 3l5 5L9 20l-6 1zM13 6l5 5',
  add: 'M12 5v14M5 12h14',
  check: 'm4 12 5 5L20 6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  both: 'M3 20v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0m4-3a4 4 0 0 1 0 7m1 3a5 5 0 0 1 3 5v1',
};
const icon = (name) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[name] + '"/></svg>';
const text = (i, key) => translate(people[i][key]);
const gender = (i) => (people[i].gender === 'f' ? t('Female', '女', 'หญิง') : t('Male', '男', 'ชาย'));
const salary = (i) => people[i].pay.map(money).join('–');
const group = (d, core = false) =>
  (core ? groups[d].core : groups[d].members).map((name) => people.findIndex((p) => p.name === name));
const full = (d, set = selected) => group(d, true).every((i) => set.has(i));
const teamCost = (d, set) => {
  const bundle = full(d, set),
    core = group(d, true);
  return group(d).reduce(
    (sum, i) => sum + (set.has(i) && !(bundle && core.includes(i)) ? layers[people[i].level].price : 0),
    bundle ? bundlePrice : 0
  );
};
const avatar = (i) =>
  '<div class="portrait p' + i + '" role="img" aria-label="' + people[i].name + '"></div>';
const link = (url, label) => '<a href="' + url + '" target="_blank" rel="noopener">' + label + ' ↗</a>';
const pricing = (
  i
) => `<div class="price"><div><small>${t('Human pay', '真人月薪', 'เงินเดือน')} · ${i === 0 ? t('Graduate', '应届', 'จบใหม่') : (people[i].level === 2 ? '6–10' : '2–5') + t(' yrs', ' 年', ' ปี')}</small><span>${salary(i)}</span></div>
  <div><small>${t('iDoris pilot fee', 'iDoris 试点月费', 'ค่าทดลอง iDoris')}</small><b>${money(layers[people[i].level].price)}</b> ${month()}</div></div>`;

function render() {
  const showFlow = document.querySelector('.flow')?.open ?? location.hash === '#gtm';
  $('count').textContent = selected.size;
  $('domains').innerHTML = [t('All roles', '全部岗位', 'ทุกบทบาท'), ...domains.map(translate)]
    .map(
      (label, k) =>
        `<button class="plain" data-domain="${k - 1}" aria-pressed="${domain === k - 1}">${k ? icon(['launch', 'chat', 'pen'][k - 1]) : ''}${label}</button>`
    )
    .join('');
  $('levels').innerHTML = [
    t('All levels', '全部职级', 'ทุกระดับ'),
    ...layers.map((l) => translate(l.grade) + ' · ' + l.name),
  ]
    .map((label, k) => `<option value="${k - 1}">${label}</option>`)
    .join('');
  $('levels').value = level;
  const shown = domains.map((_, d) =>
    domain === -1 || domain === d ? group(d).filter((i) => level === -1 || people[i].level === level) : []
  );
  const n = shown.flat().length;
  $('found').textContent = t(
    `Showing ${n} of ${people.length} AI coworkers`,
    `正在展示 ${n} 位 · 共 ${people.length} 位电子员工`,
    `แสดง ${n} จาก ${people.length} คน`
  );
  $('cards').innerHTML = shown
    .map((ids, d) => {
      if (!ids.length) return '';
      const core = group(d, true);
      const price = teamCost(d, new Set(group(d)));
      const button = (coreOnly, label, fee) =>
        `<button class="plain package" data-package="${d}" data-core="${coreOnly}">${label} · ${money(fee)}${month()}</button>`;
      const packages =
        level === -1
          ? `<div class="packages">${d === 0 ? button(true, t('Core trio', '核心三人', 'ทีมหลัก 3 คน'), bundlePrice) : ''}
      ${button(false, t('Full team of ' + ids.length, ids.length + ' 人整组', 'ทั้งทีม ' + ids.length + ' คน'), price)}</div>`
          : '';
      const steps =
        d === 0
          ? `<details class="flow" ${showFlow ? 'open' : ''}><summary>${t('See the six-stage GTM workflow', '查看小组如何跑完六个 GTM 阶段', 'ดูหกขั้นตอนการทำงานของทีม')}</summary>
      <ol>${stages.map(([names, ...labels], index) => `<li><b>S${index} · ${names}</b><p>${translate(labels)}</p></li>`).join('')}</ol>
      <p>${t('The core trio is ', '核心三人为 ', 'ทีมหลักคือ ')}${core.map((i) => people[i].name).join(' · ')}${t('. Your team handles planning, artwork and analysis for the other roles.', '。其余渠道排期、海报和反馈分析由你的团队完成，或按需增选。', ' ทีมของคุณรับงานวางแผน ภาพ และวิเคราะห์ที่เหลือ หรือเพิ่มบทบาทได้')}</p></details>`
          : '';
      return `<section class="group" id="${['gtm', 'service', 'content-team'][d]}"><div class="heading"><h2>${translate(domains[d])} <small>${ids.length}</small></h2>${packages}</div>${steps}
    <div class="tiles">${ids.map(card).join('')}</div></section>`;
    })
    .join('');
}
function card(i) {
  const person = people[i],
    added = selected.has(i),
    l = layers[person.level];
  return `<article>
    <div class="photo">${avatar(i)}<span class="tag">${translate(l.grade)}</span>
      <button class="pick" data-pick="${i}" aria-pressed="${added}" aria-label="${added ? t('Remove', '移除', 'นำออก') : t('Add', '添加', 'เพิ่ม')} ${person.name}">${icon(added ? 'check' : 'add')}</button>
    </div>
    <div class="body"><div class="name"><h3>${person.name}</h3><small>${gender(i)}</small><span class="platform">${l.name}</span></div>
      <div class="role">${text(i, 'role')}</div><p>${text(i, 'job')}</p>
      ${pricing(i)}<button class="view" data-view="${i}">${t('View profile', '查看档案', 'ดูโปรไฟล์')} ${icon('arrow')}</button>
    </div></article>`;
}

function language() {
  document.documentElement.lang = lang;
  $('lang').value = lang;
  const foodUrl = 'bot/food/?lang=' + lang;
  $('food-link').href = foodUrl;
  document.querySelectorAll('[data-zh]').forEach((el) => {
    if (!el.dataset.en) el.dataset.en = el.innerHTML;
    el.innerHTML = el.dataset[lang];
  });
  document.title = t('Meet your AI team', '认识你的电子员工', 'รู้จักทีม AI ของคุณ') + ' · iDoris e-Staff';
  $('layers').innerHTML = layers
    .map(
      (l, i) =>
        `<div><small>0${i + 1} / ${translate(l.grade)} · ${l.name}</small><h3>${translate(l.stack)}</h3><p>${translate(l.scope)}</p>${i === 0 ? `<a class="food-link" href="${foodUrl}">${t('Try the pickup Bot', '体验小店自取 Bot', 'ลองใช้ Bot สั่งอาหาร')} →</a>` : ''}</div>`
    )
    .join('');
  $('terms').textContent = t(
    'The three designated core roles receive a bundle price. Additional roles are individually priced. Model and tool quotas are scoped before a pilot. Pilothouse hosting, third-party subscriptions, custom integration and extra usage are quoted separately. No payment is taken here.',
    '每个领域指定的核心三人享受组合价，扩展岗位逐位计价。试点前确认模型及工具额度，Pilothouse 托管、第三方订阅、定制接入和超额用量另行报价。本站不收款。',
    'ราคาชุดใช้กับสามบทบาทหลักเท่านั้น บทบาทเพิ่มคิดแยก ตกลงโควตาโมเดลและเครื่องมือก่อนเริ่ม โฮสติ้ง Pilothouse ค่าบริการภายนอก งานเชื่อมต่อเฉพาะ และการใช้เกินโควตาคิดแยก ไม่มีการชำระเงินที่นี่'
  );
  $('sources').innerHTML =
    link(guide + '#page=32', 'Manpower Thailand 2026') + ' · ' + link(graduates, 'RMUTP 2568');
  document.querySelector('.close').ariaLabel = t('Close', '关闭', 'ปิด');
  render();
}

function show(content) {
  $('content').innerHTML = content;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  panel.querySelector('.close').focus();
}
function profile(i) {
  const p = people[i],
    l = layers[people[i].level];
  show(`<div class="intro">${avatar(i)}<div><small>${translate(l.grade)} · ${l.name} · ${gender(i)}</small>
    <h2 id="panel-title">${p.name}</h2><b>${text(i, 'role')}</b></div></div>
    <p>${text(i, 'personality')}</p>
    <h4>${t('What I deliver', '职责与交付', 'ผลงาน')}</h4><p>${text(i, 'task')}</p>
    <h4>${t('What stays with you', '能力边界', 'สิ่งที่คุณตัดสินใจ')}</h4><p>${text(i, 'limit')}</p>
    <h4>${t('Company knowledge base', '企业知识库', 'ฐานความรู้องค์กร')}</h4><p>${t('Shared company profile plus ', '企业基础档案，以及', 'ข้อมูลบริษัทและ')}${translate(roleKnowledge[p.name])}</p>
    <h4>${t('Working hours & scope', '工作时段与范围', 'เวลาและขอบเขต')}</h4><p>${translate(l.hours)}</p>
    <details><summary>${translate(l.stack)}</summary><p>${translate(l.scope)}</p></details>
    ${pricing(i)}
    <small>${link(i === 0 ? graduates : guide + '#page=' + p.page, p.ref)}</small>
    <button id="choose" class="primary wide">${selected.has(i) ? t('Review my team', '查看我的团队', 'ตรวจสอบทีม') : t('Add to my team', '加入我的团队', 'เพิ่มเข้าทีม')} ${icon('arrow')}</button>`);
  $('choose').onclick = () => {
    selected.add(i);
    render();
    review();
  };
}
function total() {
  return domains.reduce((sum, _, d) => sum + teamCost(d, selected), 0);
}
const modes = () => [
  t('Assistant · support a colleague', 'Assistant · 增强现有岗位', 'Assistant · ช่วยคนในทีม'),
  t('Staff · cover a missing role', 'Staff · 补上缺失岗位', 'Staff · ดูแลงานที่ยังไม่มีคน'),
];
function review(custom = false) {
  const any = selected.size > 0;
  const teams = domains
    .flatMap((d, k) => {
      const peopleHere = group(k).filter((i) => selected.has(i));
      if (!peopleHere.length) return [];
      return ['<h4>' + translate(d) + ' · ' + money(teamCost(k, selected)) + month() + '</h4>'].concat(
        peopleHere.map(
          (i) =>
            `<div class="line">${avatar(i)}<span>${people[i].name} · ${layers[people[i].level].name}</span><button class="plain" data-remove="${i}" aria-label="${t('Remove', '移除', 'นำออก')} ${people[i].name}">×</button></div>`
        )
      );
    })
    .join('');
  show(`<h2 id="panel-title">${custom ? t('Custom setup', '定制方案', 'ปรับแต่งทีม') : t('My team', '我的团队', 'ทีมของฉัน')}</h2>
    ${teams || '<p>' + t('Start with a profile or describe your own role below.', '可以先选员工，也可以直接描述你需要的岗位。', 'เลือกโปรไฟล์หรือเขียนงานที่คุณต้องการด้านล่าง') + '</p>'}
    ${any ? '<h3>' + t('Pilot estimate', '试点估价', 'ราคาทดลองโดยประมาณ') + ' · ' + money(total()) + month() + '</h3>' : ''}
    <p>${t('Core trio pricing applies automatically. Custom work is quoted separately.', '指定核心三人自动享组合价，其他成员另计，定制部分另行报价。', 'คิดราคาเป็นชุดอัตโนมัติเมื่อครบสามบทบาทหลัก งานเฉพาะคิดแยก')}</p>
    <label>${t('What do you need?', '你希望怎样合作？', 'ต้องการความช่วยเหลือแบบไหน')}<select id="mode">${modes()
      .map((m) => '<option>' + m + '</option>')
      .join('')}</select></label>
    <label>${t('Describe the job, channels and approvals', '描述工作、渠道和审批要求', 'ระบุงาน ช่องทาง และการอนุมัติ')}<textarea id="notes" maxlength="400" rows="3"></textarea></label>
    <p>${t('Copy the brief and share it on LINE, or open an email draft. Nothing is sent automatically.', '复制需求后发给 LINE 联系人，或生成邮件草稿。不会自动发送。', 'คัดลอกแล้วส่งทาง LINE หรือเปิดอีเมลฉบับร่าง ระบบไม่ส่งอัตโนมัติ')}</p>
    <div class="row"><button id="copy">${t('Copy brief', '复制需求', 'คัดลอก')}</button><a href="https://line.me/ti/p/hG53cw_6sR" target="_blank" rel="noopener">LINE ↗</a>
    <a id="email" class="primary">${t('Email draft', '邮件草稿', 'ร่างอีเมล')} ↗</a></div>
    <p id="notice" role="status"></p>`);
  $('mode').selectedIndex = mode;
  $('notes').value = notes;
  let brief = '';
  function update() {
    mode = $('mode').selectedIndex;
    notes = $('notes').value;
    const ready = any || notes.trim().length > 0;
    brief = [
      'iDoris e-Staff',
      modes()[mode],
      ...[...selected].map(
        (i) =>
          people[i].name +
          ' / ' +
          text(i, 'role') +
          ' / ' +
          translate(layers[people[i].level].grade) +
          ' / ' +
          layers[people[i].level].name
      ),
      any ? '~ ' + money(total()) + month() : '',
      notes,
    ]
      .filter(Boolean)
      .join('\n');
    $('copy').disabled = !ready;
    $('notice').textContent = '';
    if (ready)
      $('email').href = 'mailto:jason@idoris.ai?subject=iDoris%20e-Staff&body=' + encodeURIComponent(brief);
    else $('email').removeAttribute('href');
  }
  $('mode').onchange = $('notes').oninput = update;
  update();
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(brief);
      $('notice').textContent = t('Copied', '已复制', 'คัดลอกแล้ว');
    } catch {
      $('notice').textContent = brief;
    }
  };
}
$('lang').onchange = (e) => {
  lang = e.target.value;
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);
  language();
};
$('domains').onclick = (e) => {
  const b = e.target.closest('[data-domain]');
  if (b) {
    domain = Number(b.dataset.domain);
    render();
    $('domains').children[domain + 1].focus({ preventScroll: true });
  }
};
$('cards').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-package')) {
    group(Number(b.dataset.package), b.dataset.core === 'true').forEach((i) => selected.add(i));
    render();
    review();
    return;
  }
  if (b.hasAttribute('data-view')) return profile(Number(b.dataset.view));
  const i = Number(b.dataset.pick);
  if (selected.has(i)) selected.delete(i);
  else selected.add(i);
  render();
  document.querySelector('[data-pick="' + i + '"]').focus({ preventScroll: true });
};
$('content').onclick = (e) => {
  const b = e.target.closest('[data-remove]');
  if (b) {
    selected.delete(Number(b.dataset.remove));
    render();
    review();
  }
};
$('levels').onchange = () => {
  level = Number($('levels').value);
  render();
};
$('bag').onclick = () => review();
document.querySelectorAll('.custom').forEach((b) => (b.onclick = () => review(true)));
panel.querySelector('.close').onclick = () => panel.close();
panel.onclick = (e) => {
  if (e.target === panel) panel.close();
};
document.querySelector('a[href="#pay"]').onclick = () => {
  $('pay').open = true;
};
language();
