const $ = (id) => document.getElementById(id);
const languages = ['en', 'zh', 'th'];
const url = new URL(location.href);
let lang = languages.includes(url.searchParams.get('lang')) ? url.searchParams.get('lang') : 'en';
const t = (...texts) => texts[languages.indexOf(lang)];
const ticket = $('ticket');
const meals = [
  { icon: '🍳', name: ['Basil rice & egg', '打抛饭加蛋', 'ข้าวกะเพราไข่ดาว'], price: 60 },
  { icon: '🍜', name: ['Noodle soup', '清汤米粉', 'ก๋วยเตี๋ยวน้ำใส'], price: 45 },
];
let phase = 'menu';
let selected = 0;
let quantity = 1;
let time = '12:15';
let order = 0;
let stamps = 0;
let soldOut = -1;
let draft;
const action = (key, label, style = 'cta') =>
  '<button class="' + style + '" data-action="' + key + '">' + label + '</button>';

function render() {
  const merchant = ['edit', 'accept', 'verify', 'handover'].includes(phase);
  const role = merchant ? t('Stall owner', '摊主', 'เจ้าของร้าน') : t('Customer', '顾客', 'ลูกค้า');
  const meal = meals[selected];
  const number = String(order).padStart(2, '0');
  const total = quantity * meal.price;
  const bill =
    '<div class="bill"><strong>#' +
    number +
    ' · ' +
    time +
    '</strong><div class="row"><span>' +
    t(...meal.name) +
    ' × ' +
    quantity +
    '</span><b>฿' +
    total +
    '</b></div></div>';
  const reset = action('reset', t('Start over', '重置', 'เริ่มใหม่'), 'link');
  let body = '';
  switch (phase) {
    case 'menu':
      body =
        '<h3>' +
        t('Mali’s kitchen', 'Mali 小吃摊', 'ครัวมะลิ') +
        '</h3>' +
        meals
          .map(
            (m, i) =>
              '<button class="food" aria-pressed="' +
              (i === selected) +
              '" data-action="meal' +
              i +
              '"' +
              (soldOut === i ? ' disabled' : '') +
              '><span aria-hidden="true">' +
              m.icon +
              '</span><strong>' +
              t(...m.name) +
              '</strong>' +
              (soldOut === i ? t('Sold out', '售罄', 'หมด') : '฿' + m.price) +
              '</button>',
          )
          .join('') +
        '<div class="row"><label for="qty">' +
        t('Portions', '份数', 'จำนวน') +
        '</label><select id="qty">' +
        [1, 2, 3, 4, 5]
          .map((n) => '<option' + (quantity === n ? ' selected' : '') + '>' + n + '</option>')
          .join('') +
        '</select><label for="time">' +
        t('Pickup', '取餐时间', 'เวลารับ') +
        '</label><select id="time">' +
        ['12:15', '12:30', '12:45']
          .map((v) => '<option' + (time === v ? ' selected' : '') + '>' + v + '</option>')
          .join('') +
        '</select></div>' +
        action('order', t('Request pickup', '提交预订', 'ส่งออเดอร์') + ' · ฿' + total) +
        action(
          'edit',
          t('Owner · Edit sample menu', '我是摊主 · 修改示例菜单', 'เจ้าของร้าน · แก้เมนูตัวอย่าง'),
          'link',
        );
      break;
    case 'edit':
      body =
        '<h3>' +
        t('Check your prices', '上架前核对价格', 'ตรวจราคาก่อนขาย') +
        '</h3><p>' +
        t(
          'Sample draft only. Enter whole baht from 1 to 999.',
          '使用示例草稿。请填 1 至 999 的整数泰铢。',
          'เมนูตัวอย่าง ใส่ราคาจำนวนเต็ม 1 ถึง 999 บาท',
        ) +
        '</p>' +
        meals
          .map(
            (m, i) =>
              '<label class="price-edit">' +
              t(...m.name) +
              ' ฿<input id="price' +
              i +
              '" required type="number" min="1" max="999" step="1" inputmode="numeric"></label>',
          )
          .join('') +
        action('save', t('Show the updated menu', '确定，查看新菜单', 'ยืนยัน ดูเมนูใหม่')) +
        action('cancel', t('Cancel', '取消', 'ยกเลิก'), 'link');
      break;
    case 'accept':
      body =
        '<h3>' +
        t('New order · Unpaid', '新订单 · 待付款', 'ออเดอร์ใหม่ · ยังไม่จ่าย') +
        '</h3>' +
        bill +
        action('accept', t('Accept for ', '接单 · ', 'รับออเดอร์เวลา ') + time) +
        action(
          'sold',
          t('Sold out · Let them reselect', '售罄 · 请顾客重选', 'ของหมด ให้ลูกค้าเลือกใหม่'),
          'wide',
        ) +
        action('cancel', t('Decline this order', '本单不接', 'ปฏิเสธออเดอร์'), 'link');
      break;
    case 'verify':
      body =
        '<h3>' +
        t('At pickup · Check payment', '顾客到摊 · 待核款', 'ลูกค้ามารับ · ตรวจเงิน') +
        '</h3>' +
        bill +
        '<p>' +
        t(
          'The customer scans your own PromptPay QR at the stall. Check your bank app for the amount. A screenshot alone is insufficient.',
          '顾客在摊前扫你自己的 PromptPay 收款码。请打开银行应用核对实际到账，不能只凭截图。',
          'ลูกค้าสแกนพร้อมเพย์ของร้าน ตรวจยอดเข้าในแอปธนาคาร อย่าเชื่อแค่รูปสลิป',
        ) +
        '</p>' +
        action('paid', t('Simulate receipt of ', '模拟已到账 ', 'จำลองเงินเข้า ') + '฿' + total) +
        action('wait', t('Payment missing', '还没到账', 'เงินยังไม่เข้า'), 'wide') +
        '<p id="pending" role="status"></p>';
      break;
    case 'handover':
      body =
        '<h3>' +
        t('Payment verified', '已核款 · 等待交餐', 'ตรวจเงินแล้ว') +
        '</h3>' +
        bill +
        action('done', t('Hand over & stamp', '确认已取餐并盖章', 'ส่งอาหารและประทับตรา'));
      break;
    case 'closed':
      body =
        '<h3>' +
        t('Sold out for today', '今天卖完啦', 'วันนี้หมดแล้ว') +
        '</h3>' +
        action('reset', t('Restart demo', '重新体验', 'เริ่มใหม่'));
      break;
    case 'done':
      body =
        '<h3>' +
        t('Enjoy your lunch!', '取餐完成，慢慢享用！', 'รับอาหารแล้ว ทานให้อร่อยนะ') +
        '</h3>' +
        bill +
        '<p>' +
        t('Stamps collected', '已集章', 'สะสมแล้ว') +
        ' · <strong>✿ × ' +
        stamps +
        '</strong></p><p>' +
        t(
          'Save the menu link to order the same meal next time.',
          '收藏店铺链接，下次可以照着再点。',
          'เก็บลิงก์ร้านไว้ ครั้งหน้าสั่งเมนูเดิมได้เลย',
        ) +
        '</p>' +
        action('again', t('Order again', '再来一单', 'สั่งอีกครั้ง'));
      break;
  }
  ticket.innerHTML =
    '<div class="row top"><span>' +
    role +
    ' · ' +
    t('Demo', '模拟', 'จำลอง') +
    '</span>' +
    reset +
    '</div>' +
    body;
  if (phase === 'edit')
    draft.forEach((p, i) => {
      $('price' + i).value = p;
    });
}

ticket.addEventListener('input', (e) => {
  if (phase === 'edit') draft = meals.map((m, i) => $('price' + i).value);
});
ticket.addEventListener('change', (e) => {
  if (e.target.id === 'qty') {
    quantity = Number(e.target.value);
    render();
    $('qty').focus({ preventScroll: true });
  }
  if (e.target.id === 'time') time = e.target.value;
});
ticket.addEventListener('click', (e) => {
  const button = e.target.closest('[data-action]');
  if (!button || button.disabled) return;
  const key = button.dataset.action;
  switch (key) {
    case 'reset':
      phase = 'menu';
      selected = order = stamps = 0;
      quantity = 1;
      soldOut = -1;
      time = '12:15';
      meals[0].price = 60;
      meals[1].price = 45;
      break;
    case 'meal0':
    case 'meal1':
      selected = Number(key.slice(-1));
      break;
    case 'edit':
      draft = meals.map((m) => m.price);
      phase = 'edit';
      break;
    case 'save':
      if (!meals.every((m, i) => $('price' + i).reportValidity())) return;
      meals.forEach((m, i) => {
        m.price = Number(draft[i]);
      });
      phase = 'menu';
      break;
    case 'order':
      order++;
      phase = 'accept';
      break;
    case 'accept':
      phase = 'verify';
      break;
    case 'sold':
      if (soldOut >= 0) {
        phase = 'closed';
        break;
      }
      soldOut = selected;
      selected = 1 - selected;
      phase = 'menu';
      break;
    case 'again':
    case 'cancel':
      phase = 'menu';
      break;
    case 'wait':
      $('pending').textContent = t(
        'Order on hold. Check again before handing it over.',
        '暂缓交餐，等银行确认。',
        'พักออเดอร์ไว้ รอยอดเข้าก่อนส่งอาหาร',
      );
      return;
    case 'paid':
      phase = 'handover';
      break;
    case 'done':
      stamps++;
      phase = 'done';
      break;
  }
  render();
  if (key.startsWith('meal')) {
    ticket.querySelector('[data-action="' + key + '"]').focus({ preventScroll: true });
    return;
  }
  ticket.focus({ preventScroll: true });
  if (ticket.getBoundingClientRect().top < 0 || ticket.getBoundingClientRect().bottom > innerHeight) {
    ticket.scrollIntoView({ block: 'nearest' });
  }
});

function translate() {
  document.documentElement.lang = lang;
  document.title = t('Food stall Bot', '小店自取 Bot', 'Bot รับออเดอร์หน้าร้าน') + ' · iDoris e-Staff';
  $('lang').value = lang;
  document.querySelectorAll('[data-zh]').forEach((node) => {
    if (!node.dataset.en) node.dataset.en = node.textContent;
    node.textContent = node.dataset[lang];
  });
  document.querySelectorAll('.brand,.back').forEach((a) => {
    a.href = '../../?lang=' + lang;
  });
  render();
}
$('lang').onchange = (e) => {
  lang = e.target.value;
  url.searchParams.set('lang', lang);
  history.replaceState(null, '', url.pathname + url.search + location.hash);
  translate();
};
translate();
