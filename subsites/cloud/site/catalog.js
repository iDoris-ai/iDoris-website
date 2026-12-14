function services() {
  const cards = [
    [
      'Pilothouse Cloud',
      t(
        'Connect your machines. See each container, its assigned identities, subscription limits and renewal dates. Back up authorized conversations incrementally.',
        '从企业自己的主机或托管主机开始，查看容器、授权、订阅额度与续费日期。增量备份已授权的工作对话。',
        'เชื่อมเครื่องของคุณ ดูแต่ละคอนเทนเนอร์ ตัวตนที่มอบหมาย วงเงินการสมัครใช้ และวันต่ออายุ สำรองบทสนทนาที่ได้รับอนุญาตทีละส่วน',
      ),
      1,
      t('Manage hosts', '管理主机', 'จัดการเครื่อง'),
    ],
    [
      t('Knowledge Base · KB', '企业知识库 · KB', 'ฐานความรู้ · KB'),
      t(
        'Install a private index and model where your team works. Review conflicting sources and publish approved answers to project agents.',
        '在企业环境独立部署索引与模型。审核有冲突的资料，让项目智能体引用有来源、已批准的知识。',
        'ติดตั้งดัชนีและโมเดลส่วนตัวในที่ที่ทีมทำงาน ตรวจแหล่งที่ขัดกัน แล้วเผยแพร่คำตอบที่อนุมัติให้เอเจนต์ของโปรเจกต์',
      ),
      4,
      t('Review a rule', '试用知识审批', 'ลองตรวจกฎ'),
    ],
    [
      t('Improvement · RSI', '持续改进 · RSI', 'การปรับปรุงต่อเนื่อง · RSI'),
      t(
        'Turn mistakes into test cases. Replay a proposed workflow against past outcomes and approve changes before release. Model tuning requires separate approval.',
        '把错误变成可复测的案例。用历史结果验证候选流程，经过人工审核再发布。模型微调另行审批。',
        'เปลี่ยนความผิดพลาดเป็นเคสทดสอบ เล่นซ้ำเวิร์กโฟลว์ที่เสนอเทียบกับผลเดิม และอนุมัติก่อนเผยแพร่ การปรับโมเดลต้องขออนุมัติแยก',
      ),
      5,
      t('Replay a workflow', '试用流程回放', 'ลองเล่นซ้ำเวิร์กโฟลว์'),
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
    [t('Your hardware', '企业自有主机', 'เครื่องขององค์กร'), t('iDoris Hosting', 'iDoris 托管主机', 'iDoris Hosting')]
      .map(
        (n, i) =>
          `<button aria-pressed="${!!i === hosted}" class="${!!i === hosted ? 'active' : ''}">${n}</button>`,
      )
      .join('') +
    '</div>' +
    '<div class="flows"><article class="flow"><h3>' +
    t('Your organization', '企业控制', 'องค์กรของคุณ') +
    '</h3><p>' +
    (hosted
      ? t(
          'You assign members and decide which work can run on rented hosts. Keep archive storage, decryption keys and the knowledge base in your environment.',
          '企业决定使用人及允许在托管主机上执行的工作。归档存储、解密密钥和知识库部署在企业环境。',
          'คุณกำหนดสมาชิก และเลือกว่างานใดรันบนเครื่องเช่าได้ เก็บที่จัดเก็บคลังบทสนทนา กุญแจถอดรหัส และฐานความรู้ไว้ในสภาพแวดล้อมขององค์กร',
        )
      : t(
          'Your console controls enrollment, accounts, encrypted archives, local inference and backups. For sensitive tasks, keep processing on machines you administer.',
          '企业控制管理台、主机接入、账号、加密归档、本地推理和备份。敏感任务可限定在企业掌握管理权的主机上。',
          'คอนโซลของคุณควบคุมการลงทะเบียน บัญชี คลังที่เข้ารหัส การประมวลผลในเครื่อง และการสำรองข้อมูล งานที่เป็นความลับให้ประมวลผลบนเครื่องที่องค์กรดูแลเอง',
        )) +
    '</p></article><article class="flow"><h3>' +
    t('iDoris operations', 'iDoris 运维', 'การดูแลระบบของ iDoris') +
    '</h3><p>' +
    (hosted
      ? t(
          'Hosting requires device status and access identifiers. Infrastructure administrators may have access to data during processing. Archive encryption alone cannot prevent this.',
          '托管需要设备状态和接入标识。底层系统管理员存在接触运行中数据的可能，仅加密归档无法排除该风险。',
          'Hosting ต้องใช้สถานะเครื่องและตัวระบุการเข้าถึง ผู้ดูแลโครงสร้างพื้นฐานอาจเห็นข้อมูลขณะประมวลผล การเข้ารหัสคลังบทสนทนาอย่างเดียวตัดความเสี่ยงนี้ไม่ได้',
        )
      : t(
          'The proposed offline license needs contract details, seats and expiry. No standing console login. Support sessions require your approval, expire automatically and leave an audit trail.',
          '离线许可只需合同信息、席位和有效期。交付后不保留后台登录权限。远程支持需逐次授权，限时并留痕。',
          'ใบอนุญาตออฟไลน์ที่เสนอใช้รายละเอียดสัญญา จำนวนที่นั่ง และวันหมดอายุ ไม่มีสิทธิ์เข้าคอนโซลถาวร การสนับสนุนต้องให้คุณอนุมัติเป็นครั้ง หมดเวลาเอง และมีบันทึกตรวจสอบ',
        )) +
    '</p></article></div><p class="intro">' +
    t(
      'Design targets for pilot verification. External AI providers receive the requests you route to them. Request an access audit, network check and restore test before acceptance.',
      '以上是试点待验收的设计目标。外部模型供应商会收到路由给它的请求。验收时应检查权限、外发流量与备份恢复。',
      'นี่คือเป้าหมายการออกแบบสำหรับตรวจรับโครงการนำร่อง ผู้ให้บริการ AI ภายนอกจะได้รับคำขอที่คุณส่งต่อไป ก่อนรับมอบควรขอตรวจสิทธิ์ ตรวจเครือข่าย และทดสอบกู้คืน',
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
      t('Private knowledge base', '私有知识库', 'ฐานความรู้ส่วนตัว'),
      t(
        '฿18,000 setup + ฿24,000/year · one knowledge service',
        '部署 ฿18,000 ＋ 每年 ฿24,000 · 一套知识服务',
        'ค่าติดตั้ง ฿18,000 ＋ ปีละ ฿24,000 · บริการความรู้หนึ่งชุด',
      ),
    ],
    [
      t('RSI workflow evaluation', 'RSI 流程评测', 'การประเมินเวิร์กโฟลว์ RSI'),
      t(
        '฿12,000 setup + ฿36,000/year · one workflow, requires KB',
        '部署 ฿12,000 ＋ 每年 ฿36,000 · 一个流程，需配知识库',
        'ค่าติดตั้ง ฿12,000 ＋ ปีละ ฿36,000 · หนึ่งเวิร์กโฟลว์ ต้องมี KB',
      ),
    ],
    [
      t('Remote maintenance', '远程代维', 'การดูแลระยะไกล'),
      t('฿24,000/year · 8 scheduled hours', '每年 ฿24,000 · 含 8 小时预约服务', 'ปีละ ฿24,000 · นัดได้ 8 ชั่วโมง'),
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
    tag(t('Estimated first year', '预计首年费用', 'ประมาณการปีแรก')) +
    '<h2>' +
    money(setup + recurring) +
    '</h2>' +
    row(t('One-time setup', '一次性部署', 'ค่าติดตั้งครั้งเดียว'), '', money(setup)) +
    row(t('Annual licenses', '年度许可', 'ค่าอนุญาตรายปี'), '', money(license)) +
    row(t('Optional maintenance', '可选代维', 'การดูแลทางเลือก'), '', money(care * 24000)) +
    row(t('Next year at these rates', '同价续年', 'ปีถัดไปในอัตรานี้'), '', money(recurring)) +
    '<a class="btn dark" target="_blank" rel="noopener" href="https://t.me/iDoris_ServiceSale_bot?text=' +
    encodeURIComponent(
      'iDoris Cloud pilot: Seats ' +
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
    t('Discuss this setup', '咨询这套方案', 'ปรึกษาชุดนี้') +
    ' ↗</a>'
}
function questions() {
  const expanded = [...$('questions').querySelectorAll('details')].map((d) => d.open)
  const qa = [
    [
      t('Is this available today?', '现在能正式购买吗？', 'ซื้อได้จริงวันนี้หรือยัง'),
      t(
        'iDoris Cloud is a product preview. The console uses fictional records. Contact us about a scoped pilot. Hosting is available separately.',
        'iDoris Cloud 处于产品预览阶段，后台使用虚构资料。欢迎洽谈试点范围，基础主机托管可单独购买。',
        'iDoris Cloud เป็นตัวอย่างผลิตภัณฑ์ คอนโซลใช้ข้อมูลสมมติ ติดต่อเราเพื่อคุยขอบเขตโครงการนำร่อง Hosting ซื้อแยกได้',
      ),
    ],
    [
      t('What happens after handover?', '交接后你们还能登录吗？', 'หลังส่งมอบ iDoris ยังเข้าสู่ระบบได้หรือไม่'),
      t(
        'For customer-owned infrastructure, you create the administrator and recovery keys. Remove setup access, rotate temporary credentials and test that the installer can no longer log in. Hosting infrastructure has separate operator privileges.',
        '自有部署由企业建立管理员和恢复密钥。交付时撤销安装权限、轮换临时凭据、复测安装人员无法登录。租用设备仍有独立的底层运维权限。',
        'สำหรับโครงสร้างที่องค์กรเป็นเจ้าของ คุณสร้างผู้ดูแลและกุญแจกู้คืนเอง ถอดสิทธิ์ตอนติดตั้ง หมุนเวียนข้อมูลรับรองชั่วคราว และทดสอบว่าผู้ติดตั้งเข้าสู่ระบบไม่ได้อีก โครงสร้างของ Hosting มีสิทธิ์ผู้ปฏิบัติการแยกต่างหาก',
      ),
    ],
    [
      t('Why pay every year if we operate it?', '自己管理，为什么还要付年费？', 'ดูแลเองแล้ว ทำไมยังต้องจ่ายรายปี'),
      t(
        'Your license covers the software, fixes, tested upgrades and connectors for supported releases. You decide when to install. Scheduled work by our engineers is optional. Annual fees do not grant us access.',
        '年费购买软件使用权、缺陷修复、验证过的升级包和支持范围内的接口适配。企业决定何时安装。工程师代操作另选，续费不会给我们登录权限。',
        'ค่าอนุญาตครอบคลุมซอฟต์แวร์ การแก้ไข อัปเกรดที่ทดสอบแล้ว และตัวเชื่อมของรุ่นที่รองรับ คุณเป็นผู้ตัดสินใจว่าจะติดตั้งเมื่อใด งานตามนัดของวิศวกรเป็นทางเลือก ค่ารายปีไม่ได้ให้สิทธิ์เราเข้าถึงระบบ',
      ),
    ],
    [
      t(
        'Can a disconnected machine confirm access removal?',
        '成员离职时主机离线，权限能立即收回吗？',
        'เครื่องที่ออฟไลน์ยืนยันการเพิกถอนสิทธิ์ได้หรือไม่',
      ),
      t(
        'The plan blocks new access at the console. Existing sessions on an offline machine may persist. Keep the workspace on hold until the device confirms revocation, and check external provider sessions separately.',
        '计划先由控制台阻止新增访问。离线设备上的已有会话可能仍然有效，必须等设备确认撤权后才能重新分配工作区。外部服务会话还需单独核查。',
        'แผนนี้ให้คอนโซลบล็อกการเข้าถึงใหม่ก่อน เซสชันที่ค้างบนเครื่องออฟไลน์อาจยังใช้ได้ ให้พักพื้นที่ทำงานไว้จนกว่าเครื่องจะยืนยันการเพิกถอน และตรวจเซสชันของผู้ให้บริการภายนอกแยกต่างหาก',
      ),
    ],
    [
      t('Can we leave or change knowledge systems?', '停止续费或更换知识库怎么办？', 'หยุดต่ออายุหรือเปลี่ยนระบบความรู้ได้อย่างไร'),
      t(
        'The planned exit mode retains local reading, export, revocation and deletion. Export Markdown and JSONL plus source and access manifests. Rebuild indexes, remap roles and test a restore before switching. New automation and updates stop. Host rental is separate.',
        '计划保留本地只读、导出、撤权和删除。迁出 Markdown、JSONL、来源与权限清单，重建索引、映射角色并试恢复。停订后停止新增自动化和更新。主机租约独立。',
        'โหมดยกเลิกที่วางไว้ยังอ่านในเครื่อง ส่งออก เพิกถอน และลบได้ ส่งออก Markdown กับ JSONL พร้อมรายการแหล่งที่มาและสิทธิ์ สร้างดัชนีใหม่ แมปบทบาท และทดสอบกู้คืนก่อนย้าย ระบบอัตโนมัติใหม่และการอัปเดตจะหยุด การเช่าเครื่องคิดแยก',
      ),
    ],
    [
      t('Which computers can we connect?', '可以用 AMD 小主机吗？', 'ต่อคอมพิวเตอร์แบบใดได้บ้าง'),
      t(
        'We plan to validate Linux on AMD x86-64 first alongside existing Mac hosts. Model acceleration, storage and memory need a hardware check. One organization can use several machines.',
        '计划优先验证 AMD x86-64 Linux 小主机与现有 Mac 主机协作。模型加速、磁盘和内存需按实机检查。一个组织可连接多台机器。',
        'เราวางแผนตรวจ Linux บน AMD x86-64 ก่อน ควบคู่กับเครื่อง Mac ที่มีอยู่ การเร่งโมเดล ที่เก็บข้อมูล และหน่วยความจำต้องตรวจตามเครื่องจริง องค์กรหนึ่งใช้ได้หลายเครื่อง',
      ),
    ],
    [
      t('Can several containers share a login?', '能让多个容器共用个人账号吗？', 'คอนเทนเนอร์หลายตัวใช้บัญชีส่วนตัวเดียวกันได้หรือไม่'),
      t(
        'Each person authenticates separately. Only approved service credentials may be granted across workloads within the allowed project and provider terms. Removing a member requires checking external sessions as well.',
        '个人账号由本人分别登录。多个工作负载只在供应商条款及项目许可范围内使用获授权的服务身份。移除成员时还须核查外部会话。',
        'แต่ละคนยืนยันตัวตนแยกกัน จะใช้ข้ามงานได้เฉพาะข้อมูลรับรองบริการที่อนุมัติแล้ว ภายในโปรเจกต์และเงื่อนไขของผู้ให้บริการ การนำสมาชิกออกต้องตรวจเซสชันภายนอกด้วย',
      ),
    ],
    [
      t('Does every conversation become training data?', '所有对话都会被归档或训练吗？', 'ทุกบทสนทนาถูกเก็บหรือนำไปฝึกโมเดลหรือไม่'),
      t(
        'Only declared, supported work sources are in scope. Training needs separate approval. Knowledge access follows project roles. The design excludes private accounts and cross-customer training.',
        '只接入已告知、获授权且支持采集的工作来源。知识查询受项目权限限制，训练需另行批准。排除私人账号及跨客户训练。',
        'อยู่ในขอบเขตเฉพาะแหล่งงานที่แจ้งไว้ ได้รับอนุญาต และรองรับการเก็บ การฝึกโมเดลต้องอนุมัติแยก การเข้าถึงความรู้เป็นไปตามบทบาทในโปรเจกต์ การออกแบบนี้ไม่รวมบัญชีส่วนตัวและการฝึกข้ามลูกค้า',
      ),
    ],
    [
      t('How do we recover if a machine fails?', '机器损坏或断网怎么办？', 'เครื่องเสียหรือเครือข่ายขาด จะกู้คืนอย่างไร'),
      t(
        'The design queues new records locally for retry and de-duplicates uploads. Keep a separate backup and test restoration with your recovery material. A lost key without a recovery copy can make archives unreadable.',
        '断网时新增记录计划先在本机排队，再续传去重。企业应保管独立备份并用恢复材料演练。密钥及恢复副本全部丢失可能导致归档无法读取。',
        'การออกแบบให้บันทึกใหม่เข้าคิวในเครื่องเพื่อส่งซ้ำ และตัดรายการซ้ำตอนอัปโหลด ควรมีข้อมูลสำรองแยก และซ้อมกู้คืนด้วยเอกสารกู้คืนของคุณ หากกุญแจหายโดยไม่มีสำเนากู้คืน คลังบทสนทนาอาจอ่านไม่ได้',
      ),
    ],
  ]
  $('questions').innerHTML = qa
    .map(([q, a], i) => `<details${expanded[i] ? ' open' : ''}><summary>${q}</summary><p>${a}</p></details>`)
    .join('')
}
function render() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang
  staticNodes.forEach((node) => {
    node.textContent = lang === 'zh' ? node.dataset.zh : lang === 'th' ? node.dataset.th : node.dataset.en
  })
  document.querySelectorAll('#lang [data-lang]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.lang === lang)
  })
  document.querySelector('.hero img').alt = t(
    'Doris and a robot with the key to connected hosts',
    'Doris 和小机器人手持钥匙，连接多台主机',
    'Doris และหุ่นยนต์ถือกุญแจของเครื่องที่เชื่อมต่อกัน',
  )
  $('status').textContent = ''
  view()
  services()
  privacy()
  planOptions()
  price()
  questions()
}
$('lang').onclick = (e) => {
  const next = e.target.closest('[data-lang]')?.dataset.lang
  if (!next || next === lang) return
  lang = next
  filter = ''
  const current = new URL(location.href)
  current.searchParams.set('lang', lang)
  history.replaceState(null, '', current)
  render()
}
$('seats').oninput = price
render()
