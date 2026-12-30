const hotelRooms = {};
DB.hotels.forEach(h => hotelRooms[h] = []);DB.price.forEach(p => {
  if(!hotelRooms[p.hotel]) hotelRooms[p.hotel] = [];
  if(!hotelRooms[p.hotel].includes(p.room)) hotelRooms[p.hotel].push(p.room);
});

const hotelSel = document.getElementById('hotelSel');
const guestInput = document.getElementById('guestInput');
const goBtn = document.getElementById('goBtn');
const resultPanel = document.getElementById('resultPanel');
const logoBtn = document.getElementById('logoBtn');

const PLACEHOLDER_HTML = `
  <div class="placeholder" id="placeholder">
    <p><span class="ph-text-pc">左の項目を選択すると</span><span class="ph-text-mobile">上の項目を選択すると</span><br>ここに最終料金が表示されます</p>
  </div>`;

// Japanese reading (yomi) for each hotel, used only to sort the dropdown
// in natural あいうえお order (kanji/romaji names don't sort correctly on their own).
const HOTEL_YOMI = {
  'アートホテル旭川': 'あーとほてるあさひかわ',
  'アパホテル＆リゾート札幌': 'あぱほてるあんどりぞーとさっぽろ',
  'イビススタイルズ札幌': 'いびすすたいるずさっぽろ',
  '祝いの宿 登別グランドホテル': 'いわいのやどのぼりべつぐらんどほてる',
  'ANAクラウンプラザホテル 千歳': 'えーえぬえーくらうんぷらざほてるちとせ',
  'ANAクラウンプラザホテル 札幌': 'えーえぬえーくらうんぷらざほてるさっぽろ',
  'ガトーキングダム札幌': 'がとーきんぐだむさっぽろ',
  '札幌北広島クラッセホテル': 'さっぽろきたひろしまくらっせほてる',
  '札幌プリンスホテル': 'さっぽろぷりんすほてる',
  'JRタワー日航札幌': 'じぇーあーるたわーにっこうさっぽろ',
  '定山渓温泉 ホテル鹿の湯': 'じょうざんけいおんせんほてるしかのゆ',
  '定山渓ビューホテル': 'じょうざんけいびゅーほてる',
  '定山渓万世閣ホテルミリオーネ': 'じょうざんけいまんせいかくほてるみりおーね',
  'ソラリア西鉄ホテル札幌': 'そらりあにしてつほてるさっぽろ',
  '洞爺サンパレスリゾート＆スパ': 'とうやさんぱれすりぞーとあんどすぱ',
  '洞爺万世閣ホテルレイクサイドテラス': 'とうやまんせいかくほてるれいくさいどてらす',
  'ニューオータニイン札幌': 'にゅーおーたにいんさっぽろ',
  '登別温泉 ホテルまほろば': 'のぼりべつおんせんほてるまほろば',
  '登別万世閣': 'のぼりべつまんせいかく',
  '美瑛白金温泉 ホテルパークヒルズ': 'びえいしろがねおんせんほてるぱーくひるず',
  'プレミアホテル-TSUBAKI-札幌': 'ぷれみあほてるつばきさっぽろ',
  'プレミアホテル中島公園札幌': 'ぷれみあほてるなかじまこうえんさっぽろ',
  '望楼NOGUCHI函館': 'ぼうろうのぐちはこだて',
  'グランドパーク小樽': 'ぐらんどぱーくおたる',
  'ホテル大雪(層雲峡）': 'ほてるたいせつそううんきょう',
  'マイステイズプレミア札幌パーク': 'まいすていずぷれみあさっぽろぱーく',
  '緑の風リゾートきたゆざわ': 'みどりのかぜりぞーときたゆざわ',
  'パークホテル雅亭': 'ぱーくほてるみやびてい',
  '平成館 しおさい亭': 'へいせいかんしおさいてい',
  '平成館 海羊亭': 'へいせいかんかいようてい',
  '石水亭': 'せきすいてい'
};
const hotelsSorted = [...DB.hotels].sort((a, b) => {
  const ya = HOTEL_YOMI[a] || a, yb = HOTEL_YOMI[b] || b;
  return ya.localeCompare(yb, 'ja');
});

hotelsSorted.forEach(h => {
  const opt = document.createElement('option');
  opt.value = h; opt.textContent = h;
  hotelSel.appendChild(opt);
});

let minD = null, maxD = null;
DB.price.forEach(p => {
  if(minD === null || p.start < minD) minD = p.start;
  if(maxD === null || p.end > maxD) maxD = p.end;
});

/* ---- inline calendar ---- */
const calTitle = document.getElementById('calTitle');
const calGrid = document.getElementById('calGrid');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');

let selectedDate = null; // 'YYYY-MM-DD'
let viewYear, viewMonth; // viewMonth is 0-indexed

function pad2(n){ return n < 10 ? '0' + n : '' + n; }

function initCalendarView(){
  const todayStr = new Date().toISOString().slice(0, 10);
  let base = (minD && minD > todayStr) ? minD : todayStr;
  if(maxD && base > maxD) base = maxD;
  const [y, m] = base.split('-').map(Number);
  viewYear = y;
  viewMonth = m - 1;
}

function renderCalendar(){
  calTitle.textContent = `${viewYear}年 ${viewMonth + 1}月`;

  const monthStart = `${viewYear}-${pad2(viewMonth + 1)}-01`;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthEnd = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(daysInMonth)}`;
  prevMonthBtn.disabled = !!(minD && monthEnd < minD);
  nextMonthBtn.disabled = !!(maxD && monthStart > maxD);

  calGrid.innerHTML = '';
  const firstDow = new Date(viewYear, viewMonth, 1).getDay();
  const todayStr = new Date().toISOString().slice(0, 10);

  for(let i = 0; i < firstDow; i++){
    const empty = document.createElement('span');
    empty.className = 'cal-cell empty';
    calGrid.appendChild(empty);
  }

  for(let d = 1; d <= daysInMonth; d++){
    const dateStr = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(d)}`;
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'cal-cell';
    cell.textContent = d;

    const outOfRange = (minD && dateStr < minD) || (maxD && dateStr > maxD);
    if(outOfRange){
      cell.classList.add('disabled');
      cell.disabled = true;
    } else {
      cell.addEventListener('click', () => {
        selectedDate = dateStr;
        renderCalendar();
      });
    }
    if(dateStr === todayStr) cell.classList.add('today');
    if(dateStr === selectedDate) cell.classList.add('selected');
    calGrid.appendChild(cell);
  }
}

prevMonthBtn.addEventListener('click', () => {
  viewMonth--;
  if(viewMonth < 0){ viewMonth = 11; viewYear--; }
  renderCalendar();
});
nextMonthBtn.addEventListener('click', () => {
  viewMonth++;
  if(viewMonth > 11){ viewMonth = 0; viewYear++; }
  renderCalendar();
});

initCalendarView();
renderCalendar();

function fmt(n){ return n.toLocaleString('ja-JP'); }

// Always show room types in a consistent order: シングル, ツイン, トリプル first,
// then any other room names (e.g. ANA's コンフォート/プレミアム variants) keep their
// original relative order from the data.
const ROOM_ORDER = ['シングル', 'ツイン', 'トリプル'];
function roomSortKey(roomName){
  for(let i = 0; i < ROOM_ORDER.length; i++){
    if(roomName.includes(ROOM_ORDER[i])) return i;
  }
  return ROOM_ORDER.length;
}
function sortRooms(rooms){
  return rooms
    .map((room, idx) => ({ room, idx }))
    .sort((a, b) => (roomSortKey(a.room) - roomSortKey(b.room)) || (a.idx - b.idx))
    .map(x => x.room);
}

const ANA_HOTEL = DB.fit_ana.hotel;
const SOLARIA_HOTEL = DB.fit_solaria.hotel;

// FIT pricing at these hotels can be less reliable than the group rate, so
// show a caution note whenever the guest count falls into their FIT range.
const FIT_UNCERTAIN_HOTELS = {
  '登別万世閣': 14,
  '洞爺万世閣ホテルレイクサイドテラス': 14,
  [DB.fit_ana.hotel]: DB.fit_ana.threshold
};

// General notes shown whenever this hotel is selected, regardless of guest count.
const HOTEL_GENERAL_NOTES = {
  'JRタワー日航札幌': 'こちらの料金はモデレートツインを基準に算出しています。'
};

function findRowIn(list, hotel, room, dateStr){
  return list.find(p => p.hotel === hotel && p.room === room && p.start <= dateStr && p.end >= dateStr) || null;
}

function findPriceRow(hotel, room, dateStr){
  return findRowIn(DB.price, hotel, room, dateStr);
}

function getAccommodationTax(hotel, afterTax){
  const rows = DB.tax.filter(r => r.hotel === hotel);
  for(const r of rows){
    const max = (r.max === null || r.max === undefined) ? Infinity : r.max;
    if(afterTax >= r.min && afterTax < max) return r.tax;
  }
  return 0;
}

function getBathTax(hotel){
  const v = DB.bath[hotel];
  return (v === null || v === undefined) ? 0 : v;
}

function weekdayIndexUTC(dateStr){
  const [y,m,d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m-1, d)).getUTCDay();
}

function isClosedRow(row){
  return typeof row.base === 'string' || typeof row.fri === 'string' || typeof row.sat === 'string';
}

function surchargeFor(row, dow){
  if(dow === 5) return row.fri;
  if(dow === 6) return row.sat;
  return 0;
}

/**
 * Works out the room base/surcharge to use and the FIT surtax (diff) to add,
 * given the hotel's own FIT/団体(group) rules.
 * Returns { ok:true, row, diff } or { ok:false, reason }
 */
function monthDay(dateStr){
  return dateStr.slice(5); // 'MM-DD'
}

function isInSeasonalClosure(hotel, dateStr){
  const closure = DB.seasonal_closure && DB.seasonal_closure[hotel];
  if(!closure) return false;
  const md = monthDay(dateStr);
  if(closure.start_md <= closure.end_md){
    return md >= closure.start_md && md <= closure.end_md;
  }
  return md >= closure.start_md || md <= closure.end_md;
}

function resolveQuote(hotel, room, dateStr, guests){
  if(isInSeasonalClosure(hotel, dateStr)) return { ok:false, reason:'seasonal_closed' };

  // ソラリア西鉄: FIT has its own completely separate price table
  if(hotel === SOLARIA_HOTEL && guests <= DB.fit_solaria.threshold){
    const row = findRowIn(DB.fit_solaria.price, hotel, room, dateStr);
    if(!row) return { ok:false, reason:'no_data' };
    if(isClosedRow(row)) return { ok:false, reason:'closed' };
    return { ok:true, row, diff:0 };
  }

  // everyone else (including ソラリア西鉄 when over its FIT threshold)
  // starts from the 団体(group) table
  const groupRow = findPriceRow(hotel, room, dateStr);
  if(!groupRow) return { ok:false, reason:'no_data' };
  if(isClosedRow(groupRow)) return { ok:false, reason:'closed' };

  if(hotel === ANA_HOTEL){
    if(guests > DB.fit_ana.threshold) return { ok:true, row:groupRow, diff:0 };
    const tier = DB.fit_ana.tiers.find(t => guests >= t.min && guests <= t.max);
    const diff = tier ? tier.amount : 0;
    return { ok:true, row:groupRow, diff };
  }

  const dateOverride = DB.fit_date_override && DB.fit_date_override[hotel];
  if(dateOverride){
    if(guests > dateOverride.threshold) return { ok:true, row:groupRow, diff:0 };
    const matched = dateOverride.ranges.find(rg => dateStr >= rg.start && dateStr <= rg.end);
    const diff = matched ? matched.amount : dateOverride.default_amount;
    return { ok:true, row:groupRow, diff };
  }

  const specialEntry = DB.fit_special_period && DB.fit_special_period[hotel];
  if(specialEntry){
    if(guests > specialEntry.threshold) return { ok:true, row:groupRow, diff:0 };
    if(specialEntry.zero_fit_ranges){
      const inZero = specialEntry.zero_fit_ranges.some(rg => dateStr >= rg.start && dateStr <= rg.end);
      if(inZero) return { ok:true, row:groupRow, diff:0 };
    }
    const special = specialEntry.special_ranges.some(rg => dateStr >= rg.start && dateStr <= rg.end);
    const bracket = specialEntry.rooms[room];
    const diff = bracket ? (special ? bracket.special : bracket.normal) : 0;
    return { ok:true, row:groupRow, diff };
  }

  // standard single-rule hotels (includes ソラリア西鉄 above its FIT threshold)
  const entry = DB.fit_simple[hotel];
  if(entry && entry.threshold > 0 && guests <= entry.threshold){
    if(DB.fit_inquiry_hotels && DB.fit_inquiry_hotels.includes(hotel)){
      return { ok:false, reason:'fit_inquiry' };
    }
    return { ok:true, row:groupRow, diff:entry.amount };
  }
  return { ok:true, row:groupRow, diff:0 };
}

function renderVoid(title, msg){
  resultPanel.innerHTML = `
    <div class="void-card">
      <div class="ic">${title}</div>
      <p>${msg}</p>
    </div>`;
}

function computeFinalPrice(hotel, dateStr, quote){
  const { row } = quote;
  if(row.base === 0 && row.fri === 0 && row.sat === 0) return null;
  const dow = weekdayIndexUTC(dateStr);
  const surcharge = surchargeFor(row, dow);

  const preTax = row.base + surcharge + quote.diff;
  const afterTax = Math.round(preTax * 1.1);
  const accTax = getAccommodationTax(hotel, afterTax);
  const bathTax = getBathTax(hotel);
  const totalBeforeRound = afterTax + accTax + bathTax;
  return Math.ceil(totalBeforeRound / 100) * 100;
}

function renderResults(hotel, dateStr, guests, roomResults){
  const cardsHtml = roomResults.map(({ room, quote }) => {
    if(!quote.ok){
      const msg = quote.reason === 'closed' ? '休館日'
        : quote.reason === 'seasonal_closed' ? (DB.seasonal_closure[hotel] && DB.seasonal_closure[hotel].label)
        : quote.reason === 'fit_inquiry' ? 'FIT料金は別途お問い合わせが必要です。'
        : '情報なし';
      return `
        <div class="room-card room-card--empty">
          <div class="room-info">
            <span class="room-name">${room}</span>
          </div>
          <span class="room-empty-msg">${msg}</span>
        </div>`;
    }
    const finalPrice = computeFinalPrice(hotel, dateStr, quote);
    const priceDisplay = finalPrice === null ? '-' : `¥${fmt(finalPrice)}`;
    return `
      <div class="room-card">
        <div class="room-info">
          <span class="room-name">${room}</span>
        </div>
        <span class="room-price">${priceDisplay}</span>
      </div>`;
  }).join('');

  const topNotesArr = [];
  const fitThreshold = FIT_UNCERTAIN_HOTELS[hotel];
  if(fitThreshold !== undefined && guests <= fitThreshold){
    topNotesArr.push('FIT料金は予想金額のため、多少の誤差がある場合がございます。');
  }
  if(HOTEL_GENERAL_NOTES[hotel]){
    topNotesArr.push(HOTEL_GENERAL_NOTES[hotel]);
  }
  const fitNoteHtml = topNotesArr.length
    ? `<div class="top-notes">${topNotesArr.map(n => `<div class="top-note">${n}</div>`).join('')}</div>`
    : '';

  const pickPolicy = v => Array.isArray(v)
    ? ((v.find(p => dateStr >= p.start && dateStr <= p.end) || {}).text || null)
    : v;
  const childPolicy = pickPolicy(DB.child_policy && DB.child_policy[hotel]);
  const cancelPolicy = pickPolicy(DB.cancel_policy && DB.cancel_policy[hotel]);
  const extraNotice = DB.extra_notice && DB.extra_notice[hotel];
  const policyHtml = (childPolicy || cancelPolicy || extraNotice) ? `
    <div class="policy-card">
      ${childPolicy ? `<div class="policy-row"><span class="policy-label">子供料金</span><span class="policy-text">${childPolicy}</span></div>` : ''}
      ${cancelPolicy ? `<div class="policy-row"><span class="policy-label">キャンセル料</span><span class="policy-text">${cancelPolicy}</span></div>` : ''}
      ${extraNotice ? `<div class="policy-row"><span class="policy-label">その他のご案内</span><span class="policy-text">${extraNotice}</span></div>` : ''}
    </div>` : '';

  resultPanel.innerHTML = `
    <div class="result-card">
      <div class="badges">
        <span class="badge hotel">${hotel}</span>
        <span class="badge">${dateStr}</span>
        <span class="badge">${guests}名</span>
      </div>
      ${fitNoteHtml}
      <div class="room-results">
        ${cardsHtml}
      </div>
      <div class="results-caption">税・宿泊税・入湯税 込み</div>
      <div class="note">※ 表示された料金には、人数に応じたFIT/団体の追加料金判定が反映されています。</div>
    </div>
    ${policyHtml}`;
}

goBtn.addEventListener('click', () => {
  const hotel = hotelSel.value;
  const dateStr = selectedDate;
  const guests = parseInt(guestInput.value, 10);

  if(!hotel || !dateStr || !guests || guests < 1){
    renderVoid('!', 'ホテル・チェックイン日・人数をすべて選択、入力してください。');
    return;
  }

  const rooms = sortRooms(hotelRooms[hotel] || []);
  if(rooms.length === 0){
    renderVoid('無', `<strong>${hotel}</strong> のお部屋情報が見つかりませんでした。`);
    return;
  }

  const roomResults = rooms.map(room => ({ room, quote: resolveQuote(hotel, room, dateStr, guests) }));
  renderResults(hotel, dateStr, guests, roomResults);
});

logoBtn.addEventListener('click', () => {
  hotelSel.value = '';
  guestInput.value = '';
  selectedDate = null;
  initCalendarView();
  renderCalendar();
  resultPanel.innerHTML = PLACEHOLDER_HTML;
});