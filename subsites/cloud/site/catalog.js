function services() {
  const cards = [
    [
      'Pilothouse Cloud',
      t(
        'Connect your machines. See each container, its assigned identities, subscription limits and renewal dates. Back up authorized conversations incrementally.',
        '从企业自己的主机或托管主机开始，查看容器、授权、订阅额度与续费日期。增量备份已授权的工作对话。',
      ),
      1,
      t('Manage hosts', '管理主机'),
    ],
    [
      t('Knowledge Base · KB', '企业知识库 · KB'),
      t(
        'Install a private index and model where your team works. Review conflicting sources and publish approved answers to project agents.',
        '在企业环境独立部署索引与模型。审核有冲突的资料，让项目智能体引用有来源、已批准的知识。',
      ),
      4,
      t('Review a rule', '试用知识审批'),
    ],
    [
      t('Improvement · RSI', '持续改进 · RSI'),
      t(
        'Turn mistakes into test cases. Replay a proposed workflow against past outcomes and approve changes before release. Model tuning requires separate approval.',
        '把错误变成可复测的案例。用历史结果验证候选流程，经过人工审核再发布。模型微调另行审批。',
      ),
      5,
      t('Replay a workflow', '试用流程回放'),
    ],
  ]
  $('cards').innerHTML = cards
    .map(
      ([name, copy, i, label]) =>
        `<article class="tile"><div class="art"></div><h3>${name}</h3><p>${copy}</p><button data-action="go${i}" class="link">${label} →</button></article>`,
    )
    .join('')
}
function privacy() {
  $('boundaries').innerHTML =
    '<div class="tabs">' +
    [t('Your hardware', '企业自有主机'), t('iDoris Hosting', 'iDoris 托管主机')]
      .map(
        (n, i) =>
          `<button aria-pressed="${!!i === hosted}" class="${!!i === hosted ? 'active' : ''}">${n}</button>`,
      )
      .join('') +
    '</div>' +
    '<div class="flows"><article class="flow"><h3>' +
    t('Your organization', '企业控制') +
    '</h3><p>' +
    (hosted
      ? t(
          'You assign members and decide which work can run on rented hosts. Keep archive storage, decryption keys and the knowledge base in your environment.',
          '企业决定使用人及允许在托管主机上执行的工作。归档存储、解密密钥和知识库部署在企业环境。',
        )
      : t(
          'Your console controls enrollment, accounts, encrypted archives, local inference and backups. For sensitive tasks, keep processing on machines you administer.',
          '企业控制管理台、主机接入、账号、加密归档、本地推理和备份。敏感任务可限定在企业掌握管理权的主机上。',
        )) +
    '</p></article><article class="flow"><h3>' +
    t('iDoris operations', 'iDoris 运维') +
    '</h3><p>' +
    (hosted
      ? t(
          'Hosting requires device status and access identifiers. Infrastructure administrators may have access to data during processing. Archive encryption alone cannot prevent this.',
          '托管需要设备状态和接入标识。底层系统管理员存在接触运行中数据的可能，仅加密归档无法排除该风险。',
        )
      : t(
          'The proposed offline license needs contract details, seats and expiry. No standing console login. Support sessions require your approval, expire automatically and leave an audit trail.',
          '离线许可只需合同信息、席位和有效期。交付后不保留后台登录权限。远程支持需逐次授权，限时并留痕。',
        )) +
    '</p></article></div><p class="intro">' +
    t(
      'Design targets for pilot verification. External AI providers receive the requests you route to them. Request an access audit, network check and restore test before acceptance.',
      '以上是试点待验收的设计目标。外部模型供应商会收到路由给它的请求。验收时应检查权限、外发流量与备份恢复。',
    ) +
    '</p>'
  $('boundaries')
    .querySelectorAll('button')
    .forEach(
      (b, i) =>
        (b.onclick = () => {
          hosted = !!i
          privacy()
          $('boundaries').querySelectorAll('button')[i].focus({ preventScroll: true })
        }),
    )
}
const selected = [false, false, false]
function planOptions() {
  const choices = [
    [
      t('Private knowledge base', '私有知识库'),
      t(
        '฿18,000 setup + ฿24,000/year · one knowledge service',
        '部署 ฿18,000 ＋ 每年 ฿24,000 · 一套知识服务',
      ),
    ],
    [
      t('RSI workflow evaluation', 'RSI 流程评测'),
      t(
        '฿12,000 setup + ฿36,000/year · one workflow, requires KB',
        '部署 ฿12,000 ＋ 每年 ฿36,000 · 一个流程，需配知识库',
      ),
    ],
    [
      t('Remote maintenance', '远程代维'),
      t('฿24,000/year · 8 scheduled hours', '每年 ฿24,000 · 含 8 小时预约服务'),
    ],
  ]
  $('options').innerHTML = choices
    .map(
      ([name, desc], i) =>
        `<label><input type="checkbox" ${selected[i] ? 'checked' : ''}><span><strong>${name}</strong><small>${desc}</small></span></label>`,
    )
    .join('')
  const boxes = $('options').querySelectorAll('input')
  boxes.forEach(
    (box, i) =>
      (box.onchange = () => {
        selected[i] = box.checked
        if (i === 1 && box.checked) selected[0] = boxes[0].checked = true
        if (i === 0 && !box.checked) selected[1] = boxes[1].checked = false
        price()
      }),
  )
}
function price() {
  const [kb, rsi, care] = selected
  const seats = Number($('seats').value)
  const setup = 18000 + kb * 18000 + rsi * 12000
  const license = 36000 + Math.max(0, seats - 10) * 3600 + kb * 24000 + rsi * 36000
  const recurring = license + care * 24000
  $('count').value = seats
  $('totals').innerHTML =
    tag(t('Estimated first year', '预计首年费用')) +
    '<h2>' +
    money(setup + recurring) +
    '</h2>' +
    row(t('One-time setup', '一次性部署'), '', money(setup)) +
    row(t('Annual licenses', '年度许可'), '', money(license)) +
    row(t('Optional maintenance', '可选代维'), '', money(care * 24000)) +
    row(t('Next year at these rates', '同价续年'), '', money(recurring)) +
    '<a class="btn dark" href="mailto:jason@idoris.ai?subject=Enterprise%20Cloud%20pilot&body=' +
    encodeURIComponent(
      'Seats ' +
        seats +
        ' / KB ' +
        kb +
        ' / RSI ' +
        rsi +
        ' / Care ' +
        care +
        ' / THB ' +
        (setup + recurring),
    ) +
    '">' +
    t('Discuss this setup', '咨询这套方案') +
    ' ↗</a>'
}
function questions() {
  const expanded = [...$('questions').querySelectorAll('details')].map((d) => d.open)
  const qa = [
    [
      t('Is this available today?', '现在能正式购买吗？'),
      t(
        'Enterprise Cloud is a product preview. The console uses fictional records. Contact us about a scoped pilot. Hosting is available separately.',
        'Enterprise Cloud 处于产品预览阶段，后台使用虚构资料。欢迎洽谈试点范围，基础主机托管可单独购买。',
      ),
    ],
    [
      t('What happens after handover?', '交接后你们还能登录吗？'),
      t(
        'For customer-owned infrastructure, you create the administrator and recovery keys. Remove setup access, rotate temporary credentials and test that the installer can no longer log in. Hosting infrastructure has separate operator privileges.',
        '自有部署由企业建立管理员和恢复密钥。交付时撤销安装权限、轮换临时凭据、复测安装人员无法登录。租用设备仍有独立的底层运维权限。',
      ),
    ],
    [
      t('Why pay every year if we operate it?', '自己管理，为什么还要付年费？'),
      t(
        'Your license covers the software, fixes, tested upgrades and connectors for supported releases. You decide when to install. Scheduled work by our engineers is optional. Annual fees do not grant us access.',
        '年费购买软件使用权、缺陷修复、验证过的升级包和支持范围内的接口适配。企业决定何时安装。工程师代操作另选，续费不会给我们登录权限。',
      ),
    ],
    [
      t('Can a disconnected machine confirm access removal?', '成员离职时主机离线，权限能立即收回吗？'),
      t(
        'The plan blocks new access at the console. Existing sessions on an offline machine may persist. Keep the workspace on hold until the device confirms revocation, and check external provider sessions separately.',
        '计划先由控制台阻止新增访问。离线设备上的已有会话可能仍然有效，必须等设备确认撤权后才能重新分配工作区。外部服务会话还需单独核查。',
      ),
    ],
    [
      t('Can we leave or change knowledge systems?', '停止续费或更换知识库怎么办？'),
      t(
        'The planned exit mode retains local reading, export, revocation and deletion. Export Markdown and JSONL plus source and access manifests. Rebuild indexes, remap roles and test a restore before switching. New automation and updates stop. Host rental is separate.',
        '计划保留本地只读、导出、撤权和删除。迁出 Markdown、JSONL、来源与权限清单，重建索引、映射角色并试恢复。停订后停止新增自动化和更新。主机租约独立。',
      ),
    ],
    [
      t('Which computers can we connect?', '可以用 AMD 小主机吗？'),
      t(
        'We plan to validate Linux on AMD x86-64 first alongside existing Mac hosts. Model acceleration, storage and memory need a hardware check. One organization can use several machines.',
        '计划优先验证 AMD x86-64 Linux 小主机与现有 Mac 主机协作。模型加速、磁盘和内存需按实机检查。一个组织可连接多台机器。',
      ),
    ],
    [
      t('Can several containers share a login?', '能让多个容器共用个人账号吗？'),
      t(
        'Each person authenticates separately. Only approved service credentials may be granted across workloads within the allowed project and provider terms. Removing a member requires checking external sessions as well.',
        '个人账号由本人分别登录。多个工作负载只在供应商条款及项目许可范围内使用获授权的服务身份。移除成员时还须核查外部会话。',
      ),
    ],
    [
      t('Does every conversation become training data?', '所有对话都会被归档或训练吗？'),
      t(
        'Only declared, supported work sources are in scope. Training needs separate approval. Knowledge access follows project roles. The design excludes private accounts and cross-customer training.',
        '只接入已告知、获授权且支持采集的工作来源。知识查询受项目权限限制，训练需另行批准。排除私人账号及跨客户训练。',
      ),
    ],
    [
      t('How do we recover if a machine fails?', '机器损坏或断网怎么办？'),
      t(
        'The design queues new records locally for retry and de-duplicates uploads. Keep a separate backup and test restoration with your recovery material. A lost key without a recovery copy can make archives unreadable.',
        '断网时新增记录计划先在本机排队，再续传去重。企业应保管独立备份并用恢复材料演练。密钥及恢复副本全部丢失可能导致归档无法读取。',
      ),
    ],
  ]
  $('questions').innerHTML = qa
    .map(([q, a], i) => `<details${expanded[i] ? ' open' : ''}><summary>${q}</summary><p>${a}</p></details>`)
    .join('')
}
function render() {
  document.documentElement.lang = zh ? 'zh-CN' : 'en'
  staticNodes.forEach((node) => (node.textContent = zh ? node.dataset.zh : node.dataset.en))
  document.querySelector('.hero img').alt = t(
    'Doris and a robot with the key to connected hosts',
    'Doris 和小机器人手持钥匙，连接多台主机',
  )
  $('status').textContent = ''
  view()
  services()
  privacy()
  planOptions()
  price()
  questions()
}
$('lang').onclick = () => {
  zh = !zh
  filter = ''
  const current = new URL(location.href)
  current.searchParams.set('lang', zh ? 'zh' : 'en')
  history.replaceState(null, '', current)
  render()
}
$('seats').oninput = price
render()
