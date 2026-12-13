const $ = (id) => document.getElementById(id)
const query = new URL(location.href)
let zh = query.searchParams.get('lang') === 'zh'
const t = (en, cn) => (zh ? cn : en)
const money = (n) => '฿' + n.toLocaleString('en-US')
const staticNodes = [...document.querySelectorAll('[data-zh]')]
staticNodes.forEach((node) => (node.dataset.en = node.textContent))

let scheduled = false
let hosted = false
let tab = location.hash === '#members' ? 6 : 0
let membership = 'personal'
let allocation = ''
let revoking = false
const memberHistory = []
let archived = false
let approved = false
let tested = false
let owner = 'Mina'
let filter = ''
const hosts = [
  { name: 'Studio-01', type: 'AMD · Linux', managed: false, boxes: ['studio-dev', 'studio-review'] },
  { name: 'Build-02', type: 'Mac mini', managed: true, boxes: ['build-ci'] },
  { name: 'Lab-03', type: 'AMD · Linux', managed: false, boxes: ['lab-test'] },
]
const accounts = ['OpenAI API', 'Anthropic API', 'Codex · Mina', 'Claude Code · Mina']
const grants = [
  ['studio-dev', 0],
  ['studio-dev', 1],
  ['studio-review', 0],
  ['studio-dev', 2],
]
const icons = [
  'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z',
  'M3 4h18v6H3zM3 14h18v6H3zM6 7h2m-2 10h2',
  'M3 5h18v14H3zM3 10h18M6 15h5',
  'M3 4h18v5H3zM5 9v11h14V9m-10 4h6',
  'M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-4-2-10 1v14',
  'M4 12a8 8 0 0 1 14-5l2 2V4m0 5h-5m5 4a8 8 0 0 1-14 5l-2-2v5m0-5h5',
  'M16 21v-2a6 6 0 0 0-12 0v2M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M20 8v6m-3-3h6',
]
const btn = (action, name, style = '') =>
  `<button class="small ${style}" data-action="${action}">${name}</button>`
const row = (name, desc, right) =>
  `<div class="row"><div><strong>${name}</strong><small>${desc}</small></div><div class="side">${right}</div></div>`
const title = (name, right = '') => `<div class="bar"><h3>${name}</h3>${right}</div>`
const chip = (text, warn = false) => `<span class="chip ${warn ? 'amber' : ''}">${text}</span>`
const note = (text) => `<p class="notice">${text}</p>`
const tag = (text) => `<div class="cap">${text}</div>`
const boxes = () => hosts.flatMap((h) => h.boxes)
const identity = (b, i) => b + ' ← ' + accounts[i]

function view() {
  const names = t(
    ['Overview', 'Hosts', 'Accounts', 'Archive', 'Knowledge', 'Improve', 'Members'],
    ['组织总览', '主机与容器', '账号与订阅', '对话归档', '知识库', '持续改进', '成员与席位'],
  )
  $('menu').innerHTML = [0, 6, 1, 2, 3, 4, 5]
    .map(
      (i) =>
        `<button data-action="go${i}" class="${tab === i ? 'active' : ''}" aria-pressed="${tab === i}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="${icons[i]}"/></svg>${names[i]}</button>`,
    )
    .join('')
  const add =
    hosts.length < 8
      ? btn('add', t('+ Add host', '＋ 添加主机'), 'primary')
      : chip(t('Demo limit', '演示上限'))
  const hostRows = hosts
    .map((h, i) =>
      row(
        h.name,
        (h.managed ? t('Hosted', '托管') : t('Self-hosted', '自有')) + ' · ' + h.type,
        tab === 0
          ? chip(h.boxes.length + t(h.boxes.length === 1 ? ' container' : ' containers', ' 个容器')) +
              chip(t('Online', '在线'))
          : h.boxes.map((box) => btn('box' + boxes().indexOf(box), box)).join('') +
              (h.boxes.length < 4 ? btn('launch' + i, t('+ Run', '＋ 启动')) : ''),
      ),
    )
    .join('')
  const metric = (i, n, s) =>
    `<button class="metric" data-action="go${i}"><small>${s}</small><b>${n}</b></button>`
  const views = [
    () =>
      title(t('Fleet overview', '组织总览'), add) +
      '<div class="grid">' +
      metric(1, hosts.length, t('Online hosts', '在线主机')) +
      metric(2, grants.length, t('Access grants', '有效授权')) +
      metric(3, archived ? 4 : 3, t('Backed up', '已归档记录')) +
      '</div>' +
      row(
        t('Studio · internal API budget', 'Studio · 内部 API 预算'),
        t('70% left · resets in 2 days', '余量 70% · 两天后重置'),
        '<progress value="70" max="100"></progress>' + btn('go2', t('Review', '查看订阅')),
      ) +
      row(
        'North Studio',
        (membership === 'active' ? 3 : 2) + t(' of 10 seats assigned', ' / 10 席已分配'),
        btn('go6', t('Manage members', '管理成员')),
      ) +
      tag(t('Managed hosts', '主机清单')) +
      hostRows,
    () =>
      title(t('Hosts & containers', '主机与容器'), add) +
      note(
        t(
          'Select a container to manage its grants. Run creates a new instance of a demo image.',
          '选择容器管理授权。点击启动可从演示镜像创建新实例。',
        ),
      ) +
      hostRows +
      row(
        t('Studio workspace', '工作区交接') + ' · ' + owner,
        t('Switch owner and remove personal grants.', '更换负责人，同时撤回原成员的个人授权。'),
        revoking
          ? btn('go6', t('Pending revocation', '有撤权待确认'))
          : btn('handover', t('Transfer', '移交')),
      ),
    () =>
      title(t('Accounts & subscriptions', '账号与订阅'), btn('bind', t('+ Assign', '＋ 绑定'), 'primary')) +
      note(
        t(
          'Personal sign-in stays with its owner. Shared workloads use approved project credentials. No real secrets here.',
          '个人登录只随本人使用。共享任务使用获准的项目凭据。演示不接收真实密钥。',
        ),
      ) +
      row(
        t('Studio · internal API budget', 'Studio · 内部 API 预算'),
        t('70% remaining · reset in 2 days', '剩余 70% · 两天后重置'),
        scheduled
          ? chip(t('Review scheduled', '已安排复核')) + btn('schedule', t('Cancel', '取消'))
          : btn('schedule', t('Schedule review', '安排用量复核')),
      ) +
      row(
        'Anthropic API',
        t('Balance unavailable · verify with provider', '余额未知 · 需到供应商核实'),
        chip(t('Manual', '手动核对'), true),
      ) +
      row(
        'Codex / Claude Code',
        t('Personal seats · renewal in 14 days', '个人席位 · 14 天后续费'),
        chip(t('Named user', '实名席位')),
      ) +
      tag(t('Container ← identity', '容器 ← 身份')) +
      (grants
        .map(([b, i], k) =>
          row(
            identity(b, i),
            i < 2 ? t('Project service', '项目服务') : t('Personal', '个人登录'),
            btn('revoke' + k, t('Revoke', '撤销')),
          ),
        )
        .join('') || t('No assignments', '暂无绑定')),
    () =>
      title(
        t('Conversation archive', '对话归档'),
        archived ? chip(t('Up to date', '已同步')) : btn('sync', t('Back up +1', '增量备份 +1'), 'primary'),
      ) +
      '<input id="search" type="search" placeholder="' +
      t('Search demo records', '搜索示例记录') +
      '" aria-label="' +
      t('Search', '关键词搜索') +
      '"><div id="matches"></div><div class="side">' +
      btn('md', t('Export Markdown', '导出 Markdown')) +
      btn('jsonl', t('Export JSONL', '导出 JSONL')) +
      '</div>',
    () =>
      title(t('Knowledge review', '知识审批'), chip('KB')) +
      note(
        t(
          'The archive is evidence. Only approved rules are available to the support agent.',
          '归档保留证据。客服智能体只能调用经过批准的规则。',
        ),
      ) +
      row(
        t('Delivery policy · v2', '交付规则 · v2'),
        t(
          'Source A · draft says 2 days. Source B · signed scope says 3.',
          '材料 A · 草稿写 2 天。材料 B · 已签范围写 3 天。',
        ),
        chip(approved ? t('Reviewed', '已审核') : t('Conflict', '冲突'), !approved),
      ) +
      row(
        t('Studio project only', '仅适用 Studio 项目'),
        t('Use the signed scope as the source.', '引用已签范围，以材料 B 为准。'),
        approved
          ? btn('undo', t('Withdraw', '撤回'))
          : btn('approve', t('Approve 3 days', '批准 3 天'), 'dark'),
      ) +
      tag(t('Support agent preview', '客服智能体预览')) +
      (approved
        ? t('Delivery takes 3 days. [Source B · Studio]', '交付周期为 3 天。[材料 B · Studio]')
        : t('Conflicting sources. Ask the project owner.', '材料有冲突，请项目负责人确认。')),
    () =>
      title(t('Workflow evaluation', '工作流评测'), chip('RSI')) +
      note(
        t(
          'Demo replay on three fixtures. No training or production changes.',
          '使用三条演示样例离线回放。不会训练模型或更改生产环境。',
        ),
      ) +
      row(
        t('Candidate v2', '候选版本 v2'),
        t('Check project and approval before answering.', '回答前先核对项目和审批状态。'),
        approved
          ? btn('test', t('Run replay', '运行回放'), 'primary')
          : btn('go4', t('Review knowledge first', '先审核知识'), 'dark'),
      ) +
      (tested
        ? [
            t('Studio · signed rule', 'Studio · 已签规则'),
            t('Other project · refuse', '其他项目 · 拒绝引用'),
            t('Missing evidence · escalate', '缺少证据 · 转人工'),
          ]
            .map((s, i) =>
              row(
                s,
                t('Simulated result', '模拟结果'),
                chip(i === 0 ? t('3 days', '3 天') : t('Passed', '通过')),
              ),
            )
            .join('')
        : tag(t('Pending replay', '等待回放'))),
    memberPanel,
  ]
  $('screen').innerHTML = views[tab]()
  if (tab === 3) {
    $('search').value = filter
    $('search').oninput = (e) => {
      filter = e.target.value
      matches()
    }
    matches()
  }
}

function records() {
  return [
    ['a1', 'Studio', t('Delivery draft · two days', '交付草稿 · 两天')],
    ['a2', 'Studio', t('Signed delivery terms · three days', '正式交付约定 · 三天')],
    ['a3', 'Lab', t('Handover checklist for build host', '构建主机交接清单')],
    ['a4', 'Lab', t('Backup restore test complete', '备份恢复检查完成')],
  ]
    .slice(0, archived ? 4 : 3)
    .map(([id, project, text]) => ({ id, project, text, source: 'agentd-demo', sample: true }))
    .filter((r) => (r.project + ' ' + r.text).toLowerCase().includes(filter.trim().toLowerCase()))
}
function matches() {
  const list = records()
  $('matches').innerHTML =
    tag(list.length + t(' matches · export selection', ' 条匹配 · 导出当前结果')) +
    list.map((r) => row(r.text, r.project + ' / ' + r.id, chip(t('Indexed', '已索引')))).join('')
  for (const b of $('screen').querySelectorAll('button[data-action="jsonl"],button[data-action="md"]'))
    b.disabled = !list.length
}
function download(format) {
  const md = format === 'md'
  const content = records()
    .map((r) =>
      md ? '## ' + r.project + ' / ' + r.id + ' · agentd-demo\n\n' + r.text + '\n' : JSON.stringify(r),
    )
    .join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content + '\n'], { type: 'text/plain;charset=utf-8' }))
  a.download = 'cloud-demo.' + format
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
function ask(name, fields, description, apply) {
  const d = $('modal')
  d.setAttribute('aria-label', name)
  d.innerHTML =
    title(name, btn('close', '×')) +
    '<form>' +
    fields
      .map(
        ([label, choices, selected]) =>
          '<label>' +
          label +
          '<select>' +
          choices
            .map(
              (opt, i) =>
                '<option value="' + i + '" ' + (i === selected ? 'selected' : '') + '>' + opt + '</option>',
            )
            .join('') +
          '</select></label>',
      )
      .join('') +
    note(description) +
    '<p role="alert"></p><button type="submit" class="small dark">' +
    t('Confirm simulation', '确认模拟操作') +
    '</button></form>'
  d.querySelector('[data-action=close]').setAttribute('aria-label', t('Close', '关闭'))
  d.querySelector('form').onsubmit = (e) => {
    e.preventDefault()
    const error = apply(...[...d.querySelectorAll('select')].map((s) => Number(s.value)))
    if (error) {
      d.querySelector('[role=alert]').textContent = error
      return
    }
    d.close()
    notify()
  }
  d.showModal()
}
function notify() {
  view()
  $('status').textContent = t(
    'Demo updated locally. No live devices were changed.',
    '演示数据已更新，未操作真实设备。',
  )
}
function assign(index = 0) {
  ask(
    t('Assign an identity', '分配身份'),
    [
      [t('Container', '容器'), boxes(), index],
      [t('Approved identity', '已登记身份'), accounts],
    ],
    t(
      'Mina signs in only on her own studio-dev instance. Lab belongs to another project.',
      'Mina 只能在本人负责的 studio-dev 登录。Lab 属于其他项目。',
    ),
    (n, i) => {
      const b = boxes()[n]
      if (b.startsWith('lab-')) return t('Project mismatch. Access denied.', '项目不符，拒绝授权。')
      if (i > 1 && (b !== 'studio-dev' || owner !== 'Mina'))
        return t('Personal seat requires its owner.', '个人席位须由本人使用。')
      if (grants.some(([box, j]) => box === b && i === j))
        return t('Already assigned. Choose a different pair.', '已有绑定，请选择其他组合。')
      grants.push([b, i])
      tab = 2
    },
  )
}
function memberPanel() {
  const active = membership === 'active'
  const invited = membership === 'invited'
  const state = revoking
    ? t('Waiting for device confirmation', '等待设备确认撤权')
    : active
      ? 'North Studio · ' + t('Member', '成员')
      : invited
        ? t('Invitation pending', '等待接受邀请')
        : t('Personal', '个人')
  const next = revoking
    ? btn('ack', t('Simulate device receipt', '模拟设备回执'), 'dark')
    : active
      ? btn('suspend', t('Remove access', '停用成员'))
      : invited
        ? btn('join', t('Accept as Pat', '模拟 Pat 接受'), 'primary') +
          btn('withdraw', t('Cancel', '撤回邀请'))
        : btn('invite', t('Invite Pat', '邀请 Pat'), 'primary')
  return (
    title(t('Organization members', '组织成员'), chip((active ? 3 : 2) + ' / 10 ' + t('seats', '席'))) +
    note(
      t(
        'Any verified email can join by invitation. Try inviting Pat, assigning a workspace and then removing access. No email is sent.',
        '任何已验证邮箱都可受邀入组。试着邀请 Pat，分配工作区，再停用成员。本演示不会发送邮件。',
      ),
    ) +
    row('Mina · Kai', t('Administrator and member', '管理员及成员'), chip('North Studio')) +
    row('Pat · pat@example.org', state, next) +
    (revoking
      ? note(
          t(
            'New access is blocked. The device must confirm the old session has ended before this workspace can be reassigned.',
            '已阻止新增访问。设备确认旧会话结束前，原工作区不能重新分配。',
          ),
        )
      : '') +
    (active && !revoking
      ? row(
          t('Workspace', '工作区'),
          allocation || t('No access yet', '尚未分配资源'),
          allocation
            ? btn('unassign', t('Release', '收回'))
            : btn('allocate', t('Assign host', '分配主机'), 'dark'),
        )
      : '') +
    tag(t('What Pat sees', 'Pat 的可见范围')) +
    row(
      t('Personal space', '个人空间'),
      t('Unaffected by membership', '始终保留，组织无权查看'),
      chip(t('Available', '可用')),
    ) +
    (active && !revoking
      ? row('North Studio', allocation || t('No machines', '无可用主机'), chip(t('Member', '组织成员')))
      : '') +
    tag(t('Demo audit trail', '模拟审计记录')) +
    memberHistory.map(([en, cn]) => '<small>' + t(en, cn) + '</small>').join('')
  )
}
function recordMember(en, cn) {
  memberHistory.unshift([en, cn])
  memberHistory.splice(5)
  notify()
}
window.addEventListener('hashchange', () => {
  if (['#members', '#console'].includes(location.hash)) {
    tab = location.hash === '#members' ? 6 : 0
    view()
  }
})
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-action]')?.dataset.action
  if (!a) return
  $('status').textContent = ''
  const idx = Number(a.match(/\d+$/)?.[0])
  if (a === 'ack' && revoking) {
    allocation = ''
    revoking = false
    return recordMember(
      'Device confirmed · session ended and workspace released',
      '设备已确认，会话结束，工作区已释放',
    )
  }
  if (a === 'suspend' && membership === 'active') {
    membership = 'personal'
    revoking = !!allocation
    return recordMember('Member disabled · seat released', '成员已停用，许可席位已释放')
  }
  if (a === 'unassign' && membership === 'active' && allocation && !revoking) {
    revoking = true
    return recordMember('Workspace access revoked · member retained', '已发出收回指令，保留成员身份')
  }
  if (revoking && ['allocate', 'invite'].includes(a)) return
  if (a === 'invite' && membership === 'personal') {
    membership = 'invited'
    return recordMember('Invitation created · no resource access', '已发起邀请，尚无资源权限')
  }
  if (a === 'join' && membership === 'invited') {
    membership = 'active'
    return recordMember('Verified email matched · seat assigned', '验证邮箱与邀请一致，计入 1 席')
  }
  if (a === 'withdraw' && membership === 'invited') {
    membership = 'personal'
    return recordMember('Invitation invalidated', '已撤回邀请')
  }
  if (a === 'allocate' && membership === 'active') {
    const eligible = hosts.filter((h) => h.name !== 'Lab-03')
    return ask(
      t('Assign a Studio host', '分配 Studio 项目主机'),
      [[t('Isolated workspace on', '独立工作区所在主机'), eligible.map((h) => h.name)]],
      t(
        'Access is limited to Pat’s workspace. Existing sign-ins and archives remain private.',
        '仅开放 Pat 的独立工作区，不继承主机上其他人的会话或归档。',
      ),
      (i) => {
        allocation = eligible[i].name + ' / pat'
        recordMember('Granted ' + allocation, '已授权 ' + allocation)
      },
    )
  }
  if (a === 'close') return $('modal').close()
  if (a.startsWith('go')) {
    tab = idx
    const link = new URL(location.href)
    link.hash = tab === 6 ? 'members' : 'console'
    history.replaceState(null, '', link)
    view()
    if (e.target.closest('#services')) $('console').scrollIntoView()
    return
  }
  if (a === 'add')
    return ask(
      t('Add a host', '添加主机'),
      [
        [t('Source', '来源'), t(['Self-hosted', 'iDoris Hosting'], ['企业自有', 'iDoris 托管'])],
        [t('Machine', '设备'), ['AMD · Linux', 'Mac mini']],
      ],
      t(
        'Production plan: enroll with a one-time code, check the fingerprint and approve access. This sample adds a Studio machine.',
        '计划通过一次性注册码接入，核验指纹后审批。本次模拟添加 Studio 主机。',
      ),
      (m, p) => {
        hosts.push({
          name: 'Studio-0' + (hosts.length + 1),
          type: p ? 'Mac mini' : 'AMD · Linux',
          managed: !!m,
          boxes: [],
        })
        tab = 1
      },
    )
  if (a.startsWith('launch'))
    return ask(
      t('Launch container', '启动容器'),
      [[t('Image template', '镜像模板'), ['review:v1', 'build:v2']]],
      t('No account is embedded in the image. Assign access separately.', '镜像不含账号，启动后单独授权。'),
      (i) => {
        hosts[idx].boxes.push(
          (idx === 2 ? 'lab-' : 'studio-') + (i ? 'build' : 'review') + '-' + (boxes().length + 1),
        )
      },
    )
  if (a === 'bind' || a.startsWith('box')) return assign(idx || 0)
  if (a === 'handover' && !revoking)
    return ask(
      t('Transfer Studio', '移交 Studio'),
      [[t('New owner', '接手人'), [owner === 'Mina' ? 'Kai' : 'Mina']]],
      t(
        'End existing personal sessions. Project service grants remain for review.',
        '结束原成员的个人会话。项目服务授权保留待复核。',
      ),
      () => {
        owner = owner === 'Mina' ? 'Kai' : 'Mina'
        for (let i = grants.length - 1; i >= 0; i--) if (grants[i][1] > 1) grants.splice(i, 1)
      },
    )
  if (a.startsWith('revoke')) grants.splice(idx, 1)
  if (a === 'schedule') scheduled = !scheduled
  if (a === 'sync') {
    archived = true
    filter = ''
  }
  if (a === 'md' || a === 'jsonl') return download(a)
  if (a === 'approve') approved = true
  if (a === 'undo') {
    approved = false
    tested = false
  }
  if (a === 'test' && approved) tested = true
  notify()
})
