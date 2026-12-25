// Each translated field is [English, Chinese, Thai]. Pay is a human benchmark, never a service fee.
const guide =
  'https://www.manpowerthailand.com/-/media/project/superlight/manpower/sl-manpower-thailand/salary-guide/2026/mpg-th-salaryguide-2026.pdf';
const graduates =
  'https://ppd.offpre.rmutp.ac.th/wp-content/uploads/2026/07/%E0%B9%80%E0%B8%A5%E0%B9%88%E0%B8%A1%E0%B8%A3%E0%B8%B2%E0%B8%A2%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%88%E0%B8%B3%E0%B8%9B%E0%B8%B5-2568.pdf#page=38';
const domains = [
  ['Go-to-market', '市场推广 GTM', 'การตลาด'],
  ['Customer care', '客户服务', 'บริการลูกค้า'],
  ['Content studio', '内容制作', 'งานคอนเทนต์'],
];
const layers = [
  {
    name: 'Bot',
    grade: ['Intern', '实习生', 'ฝึกงาน'],
    price: 990,
    stack: ['Models + tools', '模型与工具支持', 'โมเดลและเครื่องมือ'],
    scope: [
      'Give one clear instruction in LINE or Telegram. A model and a small set of tools handle a repeatable task. Exceptions go to a person.',
      '在 LINE 或 Telegram 发一条清晰指令。模型调用指定工具完成重复任务，遇到例外交给人。',
      'ส่งคำสั่งชัดเจนทาง LINE หรือ Telegram โมเดลและเครื่องมือช่วยทำงานซ้ำ กรณีพิเศษส่งให้คนดูแล',
    ],
    hours: [
      '24/7 intake · up to 300 requests a month',
      '全天接收 · 每月最多 300 次请求',
      'รับเรื่องตลอด 24 ชม. สูงสุด 300 คำขอต่อเดือน',
    ],
  },
  {
    name: 'Pilothouse',
    grade: ['Specialist · 2–3 yrs', '专员 · 2–3 年', 'ผู้เชี่ยวชาญ · 2–3 ปี'],
    price: 2490,
    stack: ['Skill + resource pack', '技能与资源包', 'ชุดทักษะและแหล่งข้อมูล'],
    scope: [
      'Work through a task together in Pilothouse. Get a role-specific skill, templates, examples and a curated source list. Your operator runs and revises the work.',
      '在 Pilothouse 里来回讨论和修改。交付岗位 Skill、模板、示例和来源清单，由你的同事启动和验收。',
      'ทำงานร่วมกันใน Pilothouse รับทักษะเฉพาะงาน เทมเพลต ตัวอย่างและรายการอ้างอิง ทีมของคุณเริ่มและตรวจงานเอง',
    ],
    hours: [
      'On demand · one workspace, monthly pack updates',
      '随用随开 · 一个工作区，资源包每月更新',
      'เรียกใช้เมื่อต้องการ หนึ่งพื้นที่ทำงาน อัปเดตชุดทุกเดือน',
    ],
  },
  {
    name: 'Agent24',
    grade: ['Manager', '部门经理', 'ผู้จัดการ'],
    price: 5900,
    stack: ['Managed workflow + knowledge base', '组织控制与知识库', 'งานตามสิทธิ์และฐานความรู้'],
    scope: [
      'Set permissions, budgets and approvals for one ongoing workflow. Includes model access, skills, resources and a company knowledge base. Planned RSI (recursive self-improvement) uses feedback to propose changes for testing and human approval.',
      '为持续流程设置组织权限、预算和审批。包含模型支持、技能、资源包和企业知识库。规划中的 RSI（递归自我改进）从反馈中提出修改，经过回测和人工批准再生效。',
      'กำหนดสิทธิ์ งบ และการอนุมัติสำหรับงานต่อเนื่อง พร้อมโมเดล ทักษะ แหล่งข้อมูลและฐานความรู้องค์กร แผน RSI จะใช้ผลตอบรับเสนอการปรับปรุง ต้องทดสอบและให้คนอนุมัติก่อนใช้',
    ],
    hours: [
      'Daily checks · one workflow, four reviews a month',
      '每日检查 · 一条持续流程，每月四次复盘',
      'ตรวจทุกวัน หนึ่งกระบวนการ ทบทวนสี่ครั้งต่อเดือน',
    ],
  },
];
const bundlePrice = 7900;
const people = [
  {
    name: 'Ice',
    level: 0,
    team: 0,
    gender: 'f',
    pay: [15000, 18000],
    ref: 'Thai graduates · RMUTP · p.38',
    role: ['Lead coordinator', '线索助理', 'ผู้ช่วยคัดกรองลูกค้า'],
    personality: [
      'Curious, quick with clear instructions and careful about guessing.',
      '好奇心强、执行快，指令越清楚做得越好，拿不准就问。',
      'ช่างสงสัย ทำตามโจทย์ชัดเจนได้ไว ถ้าไม่แน่ใจจะถาม',
    ],
    job: [
      'I turn chats into a list of leads to follow up.',
      '我把聊天里的咨询整理成待跟进名单。',
      'สรุปแชตเป็นรายชื่อลูกค้าที่ต้องติดตาม',
    ],
    task: [
      'Ask what a buyer needs and when. Return a short brief with missing details flagged.',
      '询问需求和时间，交一张标出缺失信息的线索卡。',
      'ถามความต้องการและเวลา ทำสรุปพร้อมระบุข้อมูลที่ขาด',
    ],
    limit: [
      'I never offer discounts or promise stock.',
      '不谈折扣，不承诺库存。',
      'ไม่เสนอส่วนลดหรือรับรองสต็อก',
    ],
  },
  {
    name: 'Niran',
    level: 1,
    team: 0,
    gender: 'm',
    pay: [16400, 18200],
    ref: 'Market Research Analyst · 2–5 y · p.33',
    page: 33,
    role: ['Market researcher', '市场研究员', 'นักวิจัยตลาด'],
    personality: [
      'Methodical and skeptical. Always asks where a number came from.',
      '细致，爱追根究底，每个数字都要找到出处。',
      'ละเอียดและชอบถามที่มาของตัวเลข',
    ],
    job: [
      'I compare competitors and test your positioning.',
      '我帮你比较竞品，检验产品定位。',
      'เปรียบเทียบคู่แข่งและทดสอบจุดขาย',
    ],
    task: [
      'Bring two competing offers. Use my interview guide and comparison sheet to find one claim worth testing.',
      '带来两份竞品资料，用访谈提纲和对比表选出一个值得验证的卖点。',
      'ใช้ข้อเสนอคู่แข่งสองรายกับแนวคำถามและตารางเปรียบเทียบ เพื่อหาจุดขายที่ควรทดสอบ',
    ],
    limit: [
      'I flag gaps instead of inventing demand.',
      '资料不足会标注，不能代替真实客户访谈。',
      'ระบุข้อมูลที่ขาด ต้องสัมภาษณ์ลูกค้าจริง',
    ],
  },
  {
    name: 'Mali',
    level: 2,
    team: 0,
    gender: 'f',
    pay: [52800, 72800],
    ref: 'Marketing Manager · 6–10 y · p.32',
    page: 32,
    role: ['GTM lead', '市场推广负责人', 'หัวหน้าทีมการตลาด'],
    personality: [
      'Decisive and patient. Changes course when the evidence changes.',
      '有主见，也有耐心。看到反证会主动调整计划。',
      'ตัดสินใจชัดเจนและพร้อมปรับแผนตามข้อมูล',
    ],
    job: [
      'I run weekly launches and track who comes back.',
      '我跟进每周推广，追踪谁真正回来使用。',
      'ดูแลแผนรายสัปดาห์และติดตามการกลับมาใช้',
    ],
    task: [
      'Use Wow-GTM to track one campaign from invitation to repeat use. Deliver a weekly decision with evidence.',
      '用 Wow-GTM 跟进一次从邀请到复用的实验，交付带证据的周报和下轮建议。',
      'ใช้ Wow-GTM ติดตามตั้งแต่เชิญจนกลับมาใช้ สรุปผลพร้อมข้อเสนอรายสัปดาห์',
    ],
    limit: [
      'You approve publishing, outreach and spending.',
      '发布、联系客户和花钱都由你批准。',
      'คุณอนุมัติการเผยแพร่ การติดต่อ และค่าใช้จ่าย',
    ],
  },
  {
    name: 'Ton',
    level: 0,
    team: 1,
    gender: 'm',
    pay: [15600, 19700],
    ref: 'Live Chat Support Agent · 2–5 y · p.42',
    page: 42,
    role: ['Chat assistant', '在线客服助理', 'ผู้ช่วยตอบแชต'],
    personality: [
      'Friendly and direct. Knows when to ask for help.',
      '热情直接，知道什么时候该找人帮忙。',
      'เป็นมิตรและรู้ว่าเมื่อไรควรขอความช่วยเหลือ',
    ],
    job: [
      'I answer routine questions and flag exceptions.',
      '我回答常见问题，把例外交给店员。',
      'ตอบคำถามทั่วไปและส่งเรื่องพิเศษให้ทีม',
    ],
    task: [
      'Use approved FAQs to draft replies about hours and services. Hand off uncertain cases with a summary.',
      '按核准的问答库起草营业时间和服务说明，拿不准时附摘要转人。',
      'ร่างคำตอบจากคำถามที่อนุมัติแล้ว สรุปส่งต่อเมื่อไม่แน่ใจ',
    ],
    limit: [
      'I cannot issue refunds or confirm a booking.',
      '不能退款或确认预订。',
      'ไม่คืนเงินหรือยืนยันการจอง',
    ],
  },
  {
    name: 'Ploy',
    level: 1,
    team: 1,
    gender: 'f',
    pay: [15300, 27300],
    ref: 'Customer Support Specialist · 2–5 y · p.41',
    page: 41,
    role: ['Support specialist', '客服专员', 'ผู้เชี่ยวชาญงานบริการ'],
    personality: [
      'Empathetic and precise. Reads the whole story first.',
      '有同理心，先听完双方说法，再动笔。',
      'ใส่ใจความรู้สึกและอ่านเรื่องทั้งหมดก่อนตอบ',
    ],
    job: [
      'I help your team handle difficult conversations.',
      '我和客服一起处理棘手对话。',
      'ช่วยทีมรับมือกับบทสนทนาที่ยาก',
    ],
    task: [
      'Use a case timeline, policy checklist and reply templates to draft an empathetic response for review.',
      '用事件时间线、政策清单和回复模板，写出一封有依据的待审答复。',
      'ใช้ลำดับเหตุการณ์ นโยบาย และแม่แบบ ร่างคำตอบให้ทีมตรวจ',
    ],
    limit: [
      'A person decides compensation and disputes.',
      '赔偿和争议裁决由人决定。',
      'ให้คนตัดสินใจเรื่องชดเชยและข้อพิพาท',
    ],
  },
  {
    name: 'Arun',
    level: 2,
    team: 1,
    gender: 'm',
    pay: [44500, 72800],
    ref: 'Customer Service Manager · 6–10 y · p.41',
    page: 41,
    role: ['Service lead', '服务运营主管', 'หัวหน้างานบริการ'],
    personality: [
      'Calm under pressure. Never forgets a promised callback.',
      '沉着有条理，最在意承诺过的回访。',
      'สุขุม ให้ความสำคัญกับการติดต่อกลับตามนัด',
    ],
    job: [
      'I track open cases and remind the right person.',
      '我追踪未结工单，提醒对应负责人。',
      'ติดตามเรื่องค้างและเตือนผู้รับผิดชอบ',
    ],
    task: [
      'Check overdue cases against your policies. Prepare a handover list and recurring issue report.',
      '对照规则检查逾期工单，整理交接单和重复问题报告。',
      'ตรวจเรื่องเกินกำหนดตามนโยบาย ทำรายการส่งต่อและรายงานปัญหาซ้ำ',
    ],
    limit: [
      'Sensitive cases require a named supervisor.',
      '敏感投诉升级给指定主管。',
      'เรื่องละเอียดอ่อนส่งให้หัวหน้าที่กำหนด',
    ],
  },
  {
    name: 'Fah',
    level: 0,
    team: 2,
    gender: 'f',
    pay: [19700, 35000],
    ref: 'Copywriter · 2–5 y · p.33',
    page: 33,
    role: ['Copy assistant', '文案助理', 'ผู้ช่วยเขียนข้อความ'],
    personality: [
      'Playful and concise. Loves a tight brief.',
      '活泼简练，最喜欢目标清晰的小任务。',
      'สดใส ชอบโจทย์ที่กระชับและชัดเจน',
    ],
    job: [
      'I turn a product note into three social captions.',
      '给我一条产品信息，我写三版社交文案。',
      'เปลี่ยนข้อมูลสินค้าเป็นแคปชันสามแบบ',
    ],
    task: [
      'Provide the audience, product and verified facts. Get three short drafts for one channel.',
      '提供受众、产品和已确认事实，收到同一渠道的三份短稿。',
      'ระบุกลุ่มเป้าหมายและข้อมูลที่ยืนยันแล้ว รับสามร่างสำหรับช่องทางเดียว',
    ],
    limit: [
      'No invented testimonials or direct posting.',
      '不编客户证言，不直接发布。',
      'ไม่แต่งรีวิวหรือโพสต์เอง',
    ],
  },
  {
    name: 'Krit',
    level: 1,
    team: 2,
    gender: 'm',
    pay: [21800, 38300],
    ref: 'Digital Marketing Specialist · 2–5 y · p.33',
    page: 33,
    role: ['Content producer', '内容策划', 'นักวางแผนคอนเทนต์'],
    personality: [
      'Visual thinker. Starts every story with a sketch.',
      '擅长视觉表达，习惯从分镜入手。',
      'คิดเป็นภาพ เริ่มจากสตอรีบอร์ด',
    ],
    job: [
      'I build a storyboard from your raw material.',
      '我把散落的素材整理成短片分镜。',
      'จัดวัตถุดิบให้เป็นสตอรีบอร์ดวิดีโอ',
    ],
    task: [
      'Use shot lists, brand examples and a script template to plan a 45-second product demo.',
      '用镜头清单、品牌案例和脚本模板，规划一条 45 秒演示短片。',
      'ใช้รายการภาพ ตัวอย่างแบรนด์ และแม่แบบ วางแผนเดโม 45 วินาที',
    ],
    limit: [
      'Filming and rights clearance stay with you.',
      '拍摄和版权确认需要团队完成。',
      'ทีมคุณดูแลการถ่ายทำและตรวจสิทธิ์',
    ],
  },
  {
    name: 'Nok',
    level: 2,
    team: 2,
    gender: 'f',
    pay: [41200, 57500],
    ref: 'Content Marketing Manager · 6–10 y · p.32',
    page: 32,
    role: ['Editorial lead', '内容主编', 'หัวหน้าบรรณาธิการ'],
    personality: [
      'A meticulous editor with a long memory for brand details.',
      '严谨的编辑，记得品牌语气里的细节。',
      'รอบคอบและใส่ใจน้ำเสียงของแบรนด์',
    ],
    job: [
      'I keep the publishing calendar and claims in sync.',
      '我维护内容日历，检查各渠道说法是否一致。',
      'ดูแลปฏิทินและตรวจข้อความให้สอดคล้องกัน',
    ],
    task: [
      'Check drafts against your knowledge base, flag conflicting claims and prepare a weekly publication queue.',
      '对照知识库审稿，标记冲突，整理每周待发列表。',
      'ตรวจร่างกับคลังความรู้ แจ้งจุดขัดแย้งและจัดคิวเผยแพร่รายสัปดาห์',
    ],
    limit: [
      'You sign off on claims and publication.',
      '由你核准产品承诺和发布。',
      'คุณตรวจคำกล่าวอ้างและอนุมัติก่อนเผยแพร่',
    ],
  },
  {
    name: 'Mint',
    level: 0,
    team: 0,
    gender: 'f',
    pay: [16500, 47600],
    ref: 'Graphic Designer · 2–5 y · p.44',
    page: 44,
    role: ['Poster designer', '平面设计实习生', 'นักออกแบบโปสเตอร์'],
    personality: [
      'Playful about layouts, precise about brand rules.',
      '爱尝试新构图，但对品牌用色和留白很较真。',
      'ชอบลองจัดวางภาพแบบใหม่และเคร่งครัดเรื่องสีแบรนด์',
    ],
    job: [
      'Send a photo and a few words. I make a branded poster draft.',
      '发一张照片，说几句话，我按企业视觉规范出海报初稿。',
      'ส่งภาพและคำสั้น ๆ ฉันจะร่างโปสเตอร์ตามคู่มือแบรนด์',
    ],
    task: [
      'I check the approved logo, colors, date and address, then lay out one poster for your chosen channel.',
      '先核对品牌标志、配色、日期和地址，再按渠道尺寸排一张待审海报。',
      'ตรวจโลโก้ สี วันที่ และที่อยู่ แล้วร่างโปสเตอร์ตามขนาดของช่องทางที่เลือก',
    ],
    limit: [
      'Missing dates, image rights and publication need your confirmation.',
      '缺日期就追问。图片授权和发布由你确认。',
      'คุณยืนยันวันที่ที่ขาด สิทธิ์ใช้ภาพ และการเผยแพร่',
    ],
  },
  {
    name: 'Beam',
    level: 1,
    team: 0,
    gender: 'm',
    pay: [21800, 38300],
    ref: 'Digital Marketing Specialist · 2–5 y · p.33',
    page: 33,
    role: ['Campaign planner', '渠道策划专员', 'นักวางแผนแคมเปญ'],
    personality: [
      'Practical and organized. Prefers one small experiment at a time.',
      '做事有条理，喜欢用一次小实验检验一个想法。',
      'จัดงานเป็นระบบ ชอบทดลองทีละประเด็น',
    ],
    job: [
      'I turn one selling point into a channel plan and a creative brief.',
      '我把一个卖点拆成渠道计划、素材需求和排期。',
      'วางแผนช่องทางและกำหนดโจทย์สื่อจากจุดขายเดียว',
    ],
    task: [
      'Choose an audience, channel, call to action, budget cap and source code. Brief Mint and Ice.',
      '选定受众、渠道、行动按钮、预算上限和来源码，给 Mint 与 Ice 分派任务。',
      'กำหนดกลุ่มเป้าหมาย ช่องทาง งบ และรหัสที่มา ส่งงานให้ Mint และ Ice',
    ],
    limit: [
      'You approve access, spending and release.',
      '账号授权、买量和发布须经你批准。',
      'คุณอนุมัติการเข้าถึง ค่าใช้จ่าย และการเผยแพร่',
    ],
  },
  {
    name: 'Pim',
    level: 1,
    team: 0,
    gender: 'f',
    pay: [21800, 29500],
    ref: 'Business Analyst · 2–5 y · p.44',
    page: 44,
    role: ['Feedback analyst', '反馈分析专员', 'นักวิเคราะห์ผลตอบรับ'],
    personality: [
      'Skeptical of easy wins. Looks for the customer who disagrees.',
      '不轻易宣布成功，喜欢找反例。',
      'ตรวจสอบข้อโต้แย้งก่อนสรุปความสำเร็จ',
    ],
    job: [
      'I find where people stop and what to test next.',
      '我找出客户停在哪一步，提出下一轮要验证的问题。',
      'หาจุดที่ลูกค้าหยุดและสิ่งที่ควรทดสอบต่อ',
    ],
    task: [
      'Compare one cohort’s responses, actual use and payment evidence. Hand Mali one hypothesis and a counterexample.',
      '按同一批次对照回复、实际使用与付费证据，交给 Mali 一个解释和反例。',
      'เทียบคำตอบ การใช้จริง และหลักฐานการจ่ายในกลุ่มเดียวกัน ส่งสมมติฐานและข้อโต้แย้งให้ Mali',
    ],
    limit: [
      'I mark unknown outcomes and do not infer causes from clicks.',
      '缺失结果记为未知，不凭点击推断原因。',
      'ระบุสิ่งที่ยังไม่ทราบ ไม่สรุปสาเหตุจากยอดคลิก',
    ],
  },
];
const groups = [
  { members: ['Ice', 'Mint', 'Niran', 'Beam', 'Pim', 'Mali'], core: ['Ice', 'Niran', 'Mali'] },
  { members: ['Ton', 'Ploy', 'Arun'], core: ['Ton', 'Ploy', 'Arun'] },
  { members: ['Fah', 'Krit', 'Nok'], core: ['Fah', 'Krit', 'Nok'] },
];
const roleKnowledge = {
  Ice: [
    'Qualification rules, current offers, contact preferences',
    '线索标准、有效套餐、联系偏好',
    'เกณฑ์ลูกค้า ข้อเสนอที่ใช้ได้ และความต้องการติดต่อ',
  ],
  Mint: [
    'CI/VI, approved images, logo clear space, event details',
    'CI/VI、授权图片、标志留白、活动时间地点',
    'คู่มือแบรนด์ ภาพที่อนุญาต ระยะโลโก้ และข้อมูลงาน',
  ],
  Niran: [
    'Product evidence, alternatives and anonymized interviews',
    '产品证据、替代方案、脱敏访谈',
    'หลักฐานสินค้า ทางเลือก และบทสัมภาษณ์นิรนาม',
  ],
  Beam: [
    'Channel rules, asset formats, spend caps and calendar',
    '渠道规则、素材尺寸、预算上限、排期',
    'กฎช่องทาง ขนาดสื่อ งบ และปฏิทิน',
  ],
  Pim: [
    'Cohort definitions, de-identified outcomes and objections',
    '指标定义、去标识化结果、客户异议',
    'นิยามตัวชี้วัด ผลลัพธ์นิรนาม และข้อโต้แย้ง',
  ],
  Mali: [
    'Goals, capacity, past decisions, approval policy',
    '经营目标、可用资源、历次决定、审批规则',
    'เป้าหมาย ทรัพยากร การตัดสินใจเดิม และกฎอนุมัติ',
  ],
  Ton: ['Approved FAQ and opening times', '核准问答与营业时间', 'คำถามที่อนุมัติและเวลาทำการ'],
  Ploy: ['Case policy and anonymized examples', '处理政策和脱敏案例', 'นโยบายและตัวอย่างนิรนาม'],
  Arun: [
    'Case owners, deadlines and escalation policy',
    '工单责任人、期限、升级规则',
    'ผู้รับผิดชอบ กำหนดส่ง และขั้นตอนส่งต่อ',
  ],
  Fah: [
    'Brand voice, approved claims and banned phrases',
    '品牌语气、核准卖点和禁用语',
    'น้ำเสียง จุดขาย และคำต้องห้าม',
  ],
  Krit: [
    'Brand footage, rights and shot templates',
    '品牌素材、授权、分镜模板',
    'สื่อแบรนด์ สิทธิ์ และแม่แบบ',
  ],
  Nok: [
    'Editorial policy, version history and approvals',
    '编辑规范、历史版本、审批记录',
    'มาตรฐานบรรณาธิการ ประวัติฉบับ และการอนุมัติ',
  ],
};
const stages = [
  [
    'Mali',
    'Verify scope, company facts, authority and brand rules. Resolve conflicts before starting.',
    '核对目标、企业事实、权限和品牌规范。有冲突先停下核实。',
    'ตรวจเป้าหมาย ข้อมูลบริษัท สิทธิ์และแบรนด์ แก้ข้อขัดแย้งก่อนเริ่ม',
  ],
  [
    'Niran',
    'Compare alternatives and interview buyers. If the problem is unclear, keep listening.',
    '带着竞品资料访谈买方，核实最近一次困难。痛点不清就继续访谈。',
    'เทียบทางเลือกและสัมภาษณ์ผู้ซื้อ ถ้าปัญหายังไม่ชัดให้ถามต่อ',
  ],
  [
    'Beam + Mali',
    'Choose one audience, message, channel and budget. Agree on a stop condition.',
    '确定一个客群、一条主张、一个渠道和预算。先约定什么结果会让我们改路。',
    'เลือกผู้ชม ข้อความ ช่องทาง งบ และเงื่อนไขหยุด',
  ],
  [
    'Mint + Ice',
    'Prepare a branded poster. After human approval, record replies and the first actual trial.',
    '按 CI/VI 出图。人批准并触达后，记录回复、回访约定和首次实际使用。',
    'ทำโปสเตอร์ตามแบรนด์ หลังอนุมัติและติดต่อแล้วบันทึกคำตอบและการทดลองจริง',
  ],
  [
    'Pim',
    'Check outcomes against objections. Return weak demand to research and onboarding issues to delivery.',
    '对照使用数据与客户原话。需求弱回访谈，上手失败回交付，缺数据就补采。',
    'เทียบผลกับคำตอบ ความต้องการไม่ชัดให้สัมภาษณ์ใหม่ ใช้ไม่ได้ให้แก้การส่งมอบ',
  ],
  [
    'Mali',
    'Review repeat use, paid orders and service capacity. Change one thing or propose scaling for approval.',
    '综合复用、实收和服务能力，只改一项再试。可重复时才向负责人申请扩大。',
    'ทบทวนการใช้ซ้ำ ยอดรับจริงและกำลังทีม ปรับทีละข้อหรือขออนุมัติขยาย',
  ],
];
