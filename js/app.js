const DEFAULT_CRT_TEXT = "> Siap memeriksa catatan SCV nasabah...";
const DEFAULT_PHONE_TEXT = "Gagang telepon masih di tempatnya.";
const MAX_SP_GAME_OVER = 6;

const state = {
  dayIndex: 0,
  customerIndex: 0,
  activeDocTab: "identity",
  sopOpenedToday: false,
  newsPage: 1,
  newsTotalPages: 4,
  activeCustomers: [],
  decisions: {},
  dailyFinance: {},
  savings: Number(localStorage.getItem("lps_savings") || 0),
  calcMemory: "0",
  unlockedEndings: JSON.parse(localStorage.getItem("lps_unlocked_endings") || "[]"),
  yesterdayDecisions: null
};

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getGroupKey(cust) {
  if (cust.type !== "Perorangan") return cust.type;
  const g = cust.gender === "female" ? "female" : "male";
  const a = cust.ageGroup === "old" ? "old" : "young";
  return `${g}-${a}`;
}

function assignIdentityAssets(cust, usedNames, usedPhotos) {
  const nameKey = getGroupKey(cust);
  const namePool = RANDOM_NAMES_BY_GROUP[nameKey] || RANDOM_NAMES_BY_GROUP["male-young"];
  const availNames = namePool.filter((n) => !usedNames.has(n));
  const pickedName = (availNames.length ? availNames : namePool)[
    Math.floor(Math.random() * (availNames.length ? availNames.length : namePool.length))
  ];
  usedNames.add(pickedName);

  let photo = null;
  if (cust.type === "Perorangan") {
    const pool = cust.gender === "female" ? CLIENT_PHOTOS_FEMALE : CLIENT_PHOTOS_MALE;
    const availPhotos = pool.filter((p) => !usedPhotos.has(p));
    const source = availPhotos.length ? availPhotos : pool;
    photo = source[Math.floor(Math.random() * source.length)];
    usedPhotos.add(photo);
  }

  return { name: pickedName, photo };
}

function buildDailyCustomers(day) {
  const usedNames = new Set();
  const usedPhotos = new Set();
  let selected = [];
  if (day.quota && day.quota.approve && day.quota.other) {
    const approvePool = shuffle(day.customers.filter((c) => c.poolCategory === "approve"));
    const otherPool = shuffle(day.customers.filter((c) => c.poolCategory !== "approve"));
    selected = [...approvePool.slice(0, day.quota.approve), ...otherPool.slice(0, day.quota.other)];
  } else {
    selected = shuffle(day.customers);
  }
  return shuffle(selected).map((c) => ({
    ...c,
    ...assignIdentityAssets(c, usedNames, usedPhotos)
  }));
}

function formatNumberID(num) {
  const n = Number(String(num || "").replace(/[^0-9]/g, "")) || 0;
  return n ? n.toLocaleString("id-ID") : "";
}
function parseNumberID(str) {
  return Number(String(str || "").replace(/[^0-9]/g, "")) || 0;
}
function formatRp(num) {
  const n = Number(num || 0);
  return (n < 0 ? "-Rp" : "Rp") + Math.abs(n).toLocaleString("id-ID");
}
function getStampLabel(stamp) {
  if (stamp === "approve") return "DISETUJUI";
  if (stamp === "decline") return "DITOLAK";
  return "BELUM";
}
function getDay() { return DAYS[state.dayIndex]; }
function getCustomer() { return state.activeCustomers[state.customerIndex]; }
function getCustomerDecisions(dayIdx, custId) {
  return (state.decisions[dayIdx] && state.decisions[dayIdx][custId]) || {};
}
function getApprovedTotalForCustomer(dayIdx, cust) {
  const decs = getCustomerDecisions(dayIdx, cust.id);
  return cust.accounts.reduce((sum, acc) => {
    const d = decs[acc.id];
    return d && d.stamp === "approve" ? sum + (Number(d.payout) || 0) : sum;
  }, 0);
}
function isCustomerComplete(dayIdx, cust) {
  const decs = getCustomerDecisions(dayIdx, cust.id);
  return cust.accounts.every((acc) => decs[acc.id] && decs[acc.id].stamp);
}

function getExpenseItemsForDay(dayNum) {
  const cfg = LIVING_EXPENSES_BY_DAY[dayNum];
  if (Array.isArray(cfg)) return cfg;
  return [{ label: "Biaya Hidup Harian", amount: Number(cfg) || 150000 }];
}

function evaluateDaySheets(dayIdx, customersList) {
  let totalSheets = 0;
  let correctSheets = 0;
  let wrongSheets = 0;
  const details = [];

  (customersList || []).forEach((c) => {
    const decs = getCustomerDecisions(dayIdx, c.id);
    c.accounts.forEach((acc) => {
      totalSheets++;
      const item = decs[acc.id] || { stamp: "", payout: 0 };
      const ok = item.stamp === acc.expectedStamp && Number(item.payout) === Number(acc.expectedPayout);
      if (ok) correctSheets++;
      else wrongSheets++;
      details.push({ cust: c, acc, item, ok });
    });
  });

  const dayNum = DAYS[dayIdx].day;
  const grossCommission = correctSheets * COMMISSION_PER_SHEET;
  const expenseItems = getExpenseItemsForDay(dayNum);
  const livingExpenses = expenseItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const netDay = grossCommission - livingExpenses;

  return {
    totalSheets,
    correctSheets,
    wrongSheets,
    grossCommission,
    expenseItems,
    livingExpenses,
    netDay,
    details
  };
}

function countTotalSP() {
  let sp = 0;
  Object.keys(state.decisions).forEach((dIdx) => {
    const idx = Number(dIdx);
    const dayObj = DAYS[idx];
    if (!dayObj) return;
    const list = (state.dailyFinance[idx] && state.dailyFinance[idx].customersSnapshot) || dayObj.customers;
    sp += evaluateDaySheets(idx, list).wrongSheets;
  });
  return sp;
}

function countTotalCommission() {
  let total = 0;
  Object.keys(state.decisions).forEach((dIdx) => {
    const idx = Number(dIdx);
    const dayObj = DAYS[idx];
    if (!dayObj) return;
    const list = (state.dailyFinance[idx] && state.dailyFinance[idx].customersSnapshot) || dayObj.customers;
    total += evaluateDaySheets(idx, list).grossCommission;
  });
  return total;
}

function resetTools() {
  document.getElementById("crt-log").textContent = DEFAULT_CRT_TEXT;
  document.getElementById("phone-display").textContent = DEFAULT_PHONE_TEXT;
}

function renderSOP() {
  const currentDayNum = getDay().day;
  const list = document.getElementById("sop-list");
  list.innerHTML = SOP_BY_DAY
    .filter((item) => item.day <= currentDayNum)
    .map((item) => `
      <div class="sop-rule-item">
        <strong><span class="sop-day-badge">HARI ${item.day}</span>${item.title}</strong>
        <div>${item.desc}</div>
      </div>
    `)
    .join("");
}

function renderWall() {
  const day = getDay();
  document.getElementById("memo-tag").textContent = "MEMO HARI INI";
  document.getElementById("sticky-text").textContent = day.memoText;
  document.querySelector("#calendar-widget .day-num").textContent = String(day.day).padStart(2, "0");

  const doneCount = state.activeCustomers.filter((c) => isCustomerComplete(state.dayIndex, c)).length;
  document.getElementById("badge-done").textContent = `${doneCount}/${state.activeCustomers.length}`;
  document.getElementById("badge-comm").textContent = formatRp(countTotalCommission());
  document.getElementById("badge-savings").textContent = formatRp(state.savings);
  document.getElementById("badge-sp").textContent = String(countTotalSP());
  document.getElementById("btn-open-sop").classList.toggle("sop-blink", !state.sopOpenedToday);
}

function renderFolderList() {
  const list = document.getElementById("folder-list");
  list.innerHTML = "";
  state.activeCustomers.forEach((c, idx) => {
    const complete = isCustomerComplete(state.dayIndex, c);
    const el = document.createElement("div");
    el.className = "folder-tab" + (idx === state.customerIndex ? " active" : "");
    el.innerHTML = `
      <div>
        <div class="folder-name">${c.name}</div>
        <div class="folder-meta">${c.type}</div>
      </div>
      <div class="tab-status ${complete ? "status-done" : "status-pending"}">${complete ? "SELESAI" : "CEK"}</div>
    `;
    el.addEventListener("click", () => {
      state.customerIndex = idx;
      state.activeDocTab = "identity";
      resetTools();
      renderAll();
    });
    list.appendChild(el);
  });
}

function getCustomerPhotoSrc(cust) {
  if (cust.photo) return cust.photo;
  if (cust.type !== "Perorangan") return `img/avatar-${String(cust.type).toLowerCase()}.png`;
  return cust.gender === "female" ? "img/woman1.png" : "img/man1.png";
}

function getProductTabLabel(productName) {
  const p = String(productName || "");
  if (p.includes("Reksa Dana")) return "Reksa Dana";
  if (p.includes("Deposito")) return "Deposito";
  if (p.includes("Giro")) return "Giro";
  if (p.includes("Tabungan")) return "Tabungan";
  if (p.includes("Unit Link")) return "Unit Link";
  if (p.includes("SBN")) return "SBN";
  return p || "Rekening";
}

function renderDocument() {
  const cust = getCustomer();
  const decs = getCustomerDecisions(state.dayIndex, cust.id);
  const sheet = document.getElementById("document-sheet");

  const accountTabsHtml = cust.accounts
    .map((acc, i) => {
      const d = decs[acc.id];
      const dotClass = d ? d.stamp : "";
      const active = state.activeDocTab === i ? "active" : "";
      return `
        <button class="doc-page-tab ${active}" data-tab="${i}">
          <span class="tab-dot ${dotClass}"></span>
          ${getProductTabLabel(acc.product)}
        </button>
      `;
    })
    .join("");

  let bodyHtml = "";
  let stampMarkHtml = "";

  if (state.activeDocTab === "identity") {
    const photoSrc = getCustomerPhotoSrc(cust);
    bodyHtml = `
      <div class="doc-header">
        <div class="doc-title">Lembar Identitas Nasabah — ${cust.id}</div>
        <div class="doc-sub">Bank Asal: ${cust.bank}</div>
      </div>
      <div class="identity-layout">
        <div class="photo-frame">
          <img
            src="${photoSrc}"
            alt="Foto ${cust.name}"
            onerror="this.onerror=null; this.src='img/avatar-default.png';"
          />
          <div style="font-size:10px; font-weight:700; margin-top:4px;">${cust.type.toUpperCase()}</div>
        </div>
        <div class="doc-grid">
          <div class="field-group"><span class="field-label">Nama / Tipe</span><span class="field-value">${cust.name} (${cust.type})</span></div>
          <div class="field-group"><span class="field-label">NIK / NIB</span><span class="field-value highlight">${cust.nik}</span></div>
          <div class="field-group"><span class="field-label">Alamat KTP</span><span class="field-value">${cust.address} (${cust.region})</span></div>
          <div class="field-group"><span class="field-label">Pekerjaan / Jabatan</span><span class="field-value">${cust.job}</span></div>
          <div class="field-group"><span class="field-label">Status Nasabah</span><span class="field-value">${cust.status}</span></div>
          <div class="field-group"><span class="field-label">Bank Asal</span><span class="field-value">${cust.bank}</span></div>
          <div class="field-group" style="grid-column:span 2"><span class="field-label">Catatan Afiliasi</span><span class="field-value">${cust.affiliate}</span></div>
        </div>
      </div>
    `;
  } else {
    const acc = cust.accounts[state.activeDocTab] || cust.accounts[0];
    const d = decs[acc.id];
    bodyHtml = `
      <div class="doc-header">
        <div class="doc-title">Lembar ${getProductTabLabel(acc.product)} — ${acc.product}</div>
        <div class="doc-sub">Nasabah: ${cust.name} (${cust.bank})</div>
      </div>
      <div class="doc-grid">
        <div class="field-group"><span class="field-label">Jenis Produk</span><span class="field-value">${acc.product}</span></div>
        <div class="field-group"><span class="field-label">Nomor Rekening / Bilyet</span><span class="field-value highlight">${acc.accountNo}</span></div>
        <div class="field-group"><span class="field-label">Suku Bunga / Bagi Hasil</span><span class="field-value highlight">${acc.rate.toFixed(2)}%${acc.cashback ? " + cb " + acc.cashback + "%" : ""}</span></div>
        <div class="field-group"><span class="field-label">Saldo / Nominal Simpanan</span><span class="field-value highlight">${formatRp(acc.balance)}</span></div>
        <div class="field-group"><span class="field-label">Tanggal Transaksi / Usia Klaim</span><span class="field-value">${acc.ageYears} Tahun</span></div>
        <div class="field-group"><span class="field-label">Kantor Cabang &amp; Telp</span><span class="field-value">${acc.branch}</span></div>
        <div class="field-group" style="grid-column:span 2"><span class="field-label">Status Kepemilikan</span><span class="field-value">${acc.ownership}</span></div>
      </div>
    `;
    if (d && d.stamp) {
      stampMarkHtml = `<div class="stamp-mark stamped ${d.stamp}">${getStampLabel(d.stamp)}</div>`;
    }
  }

  sheet.innerHTML = `
    <div class="doc-page-tabs" role="tablist">
      <button class="doc-page-tab ${state.activeDocTab === "identity" ? "active" : ""}" data-tab="identity">Identitas</button>
      ${accountTabsHtml}
    </div>
    ${bodyHtml}
    ${stampMarkHtml}
  `;

  sheet.querySelectorAll(".doc-page-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.dataset.tab;
      state.activeDocTab = t === "identity" ? "identity" : Number(t);
      renderDocument();
      syncControls();
    });
  });

  syncControls();
}

function syncControls() {
  const isIdentity = state.activeDocTab === "identity";
  document.getElementById("btn-approve").disabled = isIdentity;
  document.getElementById("btn-decline").disabled = isIdentity;
  document.getElementById("btn-fill-full").disabled = isIdentity;
  const input = document.getElementById("payout-input");
  input.disabled = isIdentity;

  if (isIdentity) {
    input.value = "";
    return;
  }
  const cust = getCustomer();
  const acc = cust.accounts[state.activeDocTab];
  const d = getCustomerDecisions(state.dayIndex, cust.id)[acc.id];
  input.value = d && d.payout ? formatNumberID(d.payout) : "";
}

function saveDecision(stamp) {
  if (state.activeDocTab === "identity") return;
  const cust = getCustomer();
  const acc = cust.accounts[state.activeDocTab];
  const input = document.getElementById("payout-input");
  const rawPayout = stamp === "decline" ? 0 : parseNumberID(input.value);

  if (!state.decisions[state.dayIndex]) state.decisions[state.dayIndex] = {};
  if (!state.decisions[state.dayIndex][cust.id]) state.decisions[state.dayIndex][cust.id] = {};
  state.decisions[state.dayIndex][cust.id][acc.id] = { stamp, payout: rawPayout };
  renderAll();
}

function renderPlafonBar() {
  const cust = getCustomer();
  const total = getApprovedTotalForCustomer(state.dayIndex, cust);
  const pct = Math.min(100, Math.round((total / LPS_PLAFON) * 100));
  const over = total > LPS_PLAFON;

  document.getElementById("plafon-text").textContent = `${formatRp(total)} / Maks ${formatRp(LPS_PLAFON)}`;
  const fill = document.getElementById("meter-fill");
  fill.style.width = pct + "%";
  fill.classList.toggle("over-limit", over);

  const allDone = state.activeCustomers.every((c) => isCustomerComplete(state.dayIndex, c));
  document.getElementById("btn-next-day").classList.toggle("btn-pulse-submit", allDone);
}

function setNewsPage(page) {
  state.newsPage = Math.max(1, Math.min(state.newsTotalPages, page));
  const isMultiPage = state.newsTotalPages > 1;
  const navBar = document.getElementById("newspaper-nav-bar");
  if (navBar) navBar.style.display = isMultiPage ? "flex" : "none";

  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById(`news-page-${i}`);
    if (el) el.style.display = i === state.newsPage ? "block" : "none";
  }

  document.getElementById("news-page-indicator").textContent = `Halaman ${state.newsPage}/${state.newsTotalPages}`;
  document.getElementById("btn-news-prev").disabled = state.newsPage <= 1;
  document.getElementById("btn-news-next").disabled = state.newsPage >= state.newsTotalPages;

  const tagEl = document.getElementById("news-section-tag");
  if (tagEl) {
    tagEl.textContent = NEWS_PAGE_TITLES[state.newsPage] || "HARIAN EKONOMI & LIKUIDASI LPS";
  }
}

function showMorningNewspaper() {
  const day = getDay();
  const container = document.getElementById("news-container");
  container.innerHTML = "";

  state.newsTotalPages = state.dayIndex === 0 || !state.yesterdayDecisions ? 4 : 1;
  document.getElementById("news-edition").textContent = `HARI KERJA ${day.day} / EDISI KHUSUS`;

  if (state.dayIndex === 0 || !state.yesterdayDecisions) {
    container.classList.add("news-welcome");
    container.innerHTML = `
      <div class="news-item" style="grid-column: span 2;">
        <h3>TIM LIKUIDASI LPS RESMI BERTUGAS</h3>
        <p>${day.newsBody}</p>
      </div>
      <div class="news-item">
        <h3>PEDOMAN SOP DIPERBARUI HARIAN</h3>
        <p>Buku saku <strong>SOP</strong> wajib diperiksa setiap hari karena aturan penjaminan bertambah bertahap.</p>
      </div>
      <div class="news-item">
        <h3>MEMO PIMPINAN MENENTUKAN ARAH</h3>
        <p>Perhatikan <strong>MEMO HARI INI</strong> di dinding kubikel sebelum memberi stempel <strong>DISETUJUI</strong> atau <strong>DITOLAK</strong>.</p>
      </div>
    `;
  } else {
    container.classList.remove("news-welcome");
    const prevDayIdx = state.dayIndex - 1;
    const prevBaseCustomers = DAYS[prevDayIdx].customers;
    const prevSnapshot = (state.dailyFinance[prevDayIdx] && state.dailyFinance[prevDayIdx].customersSnapshot) || [];

    const prevCustomers = prevSnapshot.length
      ? prevSnapshot.map((snap) => {
          const base = prevBaseCustomers.find((c) => c.id === snap.id) || {};
          return { ...base, ...snap, name: snap.name || base.name || snap.id, bank: snap.bank || base.bank || "" };
        })
      : prevBaseCustomers;

    prevCustomers.forEach((c) => {
      const decs = state.yesterdayDecisions[c.id] || {};
      const stamps = Object.values(decs).map((d) => d && d.stamp).filter(Boolean);
      const isApproved = stamps.includes("approve") && !stamps.includes("decline");
      const headline = isApproved
        ? (c.newsApprove || "Klaim Nasabah Disetujui Tim Likuidasi")
        : (c.newsDecline || "Klaim Nasabah Ditolak / Dikoreksi Tim Likuidasi");
      const label = stamps.length
        ? stamps.map((s) => (s === "approve" ? "DISETUJUI" : "DITOLAK")).join(", ")
        : "BELUM";

      const item = document.createElement("div");
      item.className = "news-item";
      item.innerHTML = `
        <h3>${headline}</h3>
        <p>Nasabah: <strong>${c.name}</strong><br>
        Keputusan Kemarin: <strong>${label}</strong> (${c.bank})</p>
      `;
      container.appendChild(item);
    });
  }

  setNewsPage(1);
  document.getElementById("modal-newspaper").classList.add("active");
}

function showDailyRecap() {
  const day = getDay();
  const evalRes = evaluateDaySheets(state.dayIndex, state.activeCustomers);

  const prevNet = (state.dailyFinance[state.dayIndex] && state.dailyFinance[state.dayIndex].appliedNet) || 0;
  state.savings = state.savings - prevNet + evalRes.netDay;
  state.dailyFinance[state.dayIndex] = {
    appliedNet: evalRes.netDay,
    grossCommission: evalRes.grossCommission,
    livingExpenses: evalRes.livingExpenses,
    totalSheets: evalRes.totalSheets,
    correctSheets: evalRes.correctSheets,
    wrongSheets: evalRes.wrongSheets,
    customersSnapshot: state.activeCustomers.map((c) => ({
	  id: c.id,
	  name: c.name,
	  bank: c.bank,
	  accounts: c.accounts
	})),
    recapItems: evalRes.details.map(({ cust: c, acc, item }) => ({
      name: c.name,
      product: acc.product,
      stamp: item.stamp || "decline",
      payout: Number(item.payout) || 0
    }))
  };
  localStorage.setItem("lps_savings", String(state.savings));
  renderWall();

  const expenseRowsHtml = evalRes.expenseItems
    .map((item) => `<div class="expense-row"><span>${item.label}</span><span>-${formatRp(item.amount)}</span></div>`)
    .join("");

  const lines = evalRes.details.map(({ cust: c, acc, item, ok }) => {
    const showReason = !ok && acc.expectedStamp === "decline" && acc.reason;
    return `
      <div class="eval-item ${ok ? "" : "err"}">
        <div><strong>${c.name}</strong> — ${acc.product} (${ok ? "BENAR" : "SALAH"})</div>
        <div>Kamu: <strong>${getStampLabel(item.stamp)}</strong> ${formatRp(item.payout)} • Seharusnya: <strong>${getStampLabel(acc.expectedStamp)}</strong> ${formatRp(acc.expectedPayout)}</div>
        ${showReason ? `<div class="eval-reason">Alasan: ${acc.reason}</div>` : ""}
      </div>
    `;
  });

  document.getElementById("eval-title").textContent = `EVALUASI AKHIR HARI KE-${day.day}`;
  document.getElementById("eval-body").innerHTML = `
    <div class="eval-summary">
      <div class="eval-stat">Total Lembar<strong>${evalRes.totalSheets}</strong></div>
      <div class="eval-stat">Benar<strong>${evalRes.correctSheets}</strong></div>
      <div class="eval-stat">Salah (SP +${evalRes.wrongSheets})<strong>${evalRes.wrongSheets}</strong></div>
    </div>
    <div class="eval-finance-box" style="margin:10px 0; padding:10px; background:rgba(0,0,0,0.05); border-radius:6px; font-size:13px;">
      <div class="expense-row"><span>Komisi Kotor (${evalRes.correctSheets} x ${formatRp(COMMISSION_PER_SHEET)})</span><strong>${formatRp(evalRes.grossCommission)}</strong></div>
      <div style="margin-top:6px; font-weight:700;">Rincian Living Expenses:</div>
      ${expenseRowsHtml}
      <div class="expense-row" style="margin-top:4px; border-top:1px dashed #90a4ae; padding-top:4px;">
        <strong>Bersih Hari Ini</strong><strong>${formatRp(evalRes.netDay)}</strong>
      </div>
      <div class="expense-row"><span>Total Savings</span><strong>${formatRp(state.savings)}</strong></div>
    </div>
    <div class="eval-list">${lines.join("")}</div>
  `;

  document.getElementById("btn-continue-eval").textContent = "LANJUT KE CERITA MALAM";
  state.yesterdayDecisions = JSON.parse(JSON.stringify(state.decisions[state.dayIndex] || {}));
  document.getElementById("modal-eval").classList.add("active");
}

function showNightStory() {
  const dayNum = getDay().day;
  const img = document.getElementById("night-image");
  img.src = `img/image${dayNum === 1 ? "1a" : dayNum}.png`;
  img.onerror = function () { this.src = "img/image1a.png"; };
  document.getElementById("night-story-desc").textContent = NIGHT_STORIES[dayNum] || "Hari berakhir.";
  document.getElementById("btn-night-next").textContent = state.dayIndex < DAYS.length - 1
    ? `LANJUT KE HARI ${DAYS[state.dayIndex + 1].day}`
    : "LIHAT AKHIR CERITA";
  document.getElementById("modal-night").classList.add("active");
}

function renderEndingsTracker(currentCode) {
  const slots = [
    { code: "PROMOTION", label: "Ending 1: Promosi Kepala Tim" },
    { code: "SURVIVOR", label: "Ending 2: Bertahan di Cabang" },
    { code: "INSOLVENCY", label: "Ending 3: Krisis Finansial" },
    { code: "TERMINATED", label: "Ending 4: Diberhentikan" }
  ];
  document.getElementById("endings-tracker-header").textContent = `KOLEKSI ENDING (${state.unlockedEndings.length}/4)`;
  document.getElementById("endings-tracker-list").innerHTML = slots
    .map((s) => {
      const unlocked = state.unlockedEndings.includes(s.code);
      return `
        <div class="ending-slot ${unlocked ? "unlocked" : ""}">
          <span>${s.label}</span>
          ${unlocked ? `<span class="ending-slot-tag">${currentCode === s.code ? "BARU" : "TERBUKA"}</span>` : ""}
        </div>
      `;
    })
    .join("");
}

function determineEnding(totalSP, savings) {
  if (totalSP >= MAX_SP_GAME_OVER) {
    return {
      code: "TERMINATED",
      badgeClass: "bad",
      badgeText: "ENDING 4 • GAME OVER (6 SP)",
      headline: "AUDIT INTERNAL MENEMUKAN BANYAK KESALAHAN",
      body: `Total Surat Peringatan mencapai ${totalSP} (batas maksimal ${MAX_SP_GAME_OVER} SP). Dewan pengawas memberhentikanmu.`
    };
  }
  if (savings < 0) {
    return {
      code: "INSOLVENCY",
      badgeClass: "insolvency",
      badgeText: "ENDING 3 • KRISIS FINANSIAL",
      headline: "DEFISIT BIAYA HIDUP MEMBAYANGI AKHIR TUGAS",
      body: `Meski SP terjaga (${totalSP}), saldo Savings berakhir minus (${formatRp(savings)}) akibat akumulasi Living Expenses.`
    };
  }
  if (totalSP === 0 && savings >= PROMOTION_SAVINGS_TARGET) {
    return {
      code: "PROMOTION",
      badgeClass: "good",
      badgeText: "ENDING 1 • PROMOSI KEPALA TIM",
      headline: "KEPERCAYAAN NASABAH & KINERJA TERJAGA PENUH",
      body: "0 Surat Peringatan dan Savings di atas target sepanjang 6 hari likuidasi Bank Artha Nusantara."
    };
  }
  return {
    code: "SURVIVOR",
    badgeClass: "normal",
    badgeText: "ENDING 2 • BERTAHAN DI CABANG",
    headline: "TUGAS SELESAI DENGAN CATATAN",
    body: `Kamu menuntaskan 6 hari tugas dengan ${totalSP} SP dan Savings positif (${formatRp(savings)}).`
  };
}

function showFinalEnding() {
  const totalSP = countTotalSP();
  const totalComm = countTotalCommission();
  const ending = determineEnding(totalSP, state.savings);

  if (!state.unlockedEndings.includes(ending.code)) {
    state.unlockedEndings.push(ending.code);
    localStorage.setItem("lps_unlocked_endings", JSON.stringify(state.unlockedEndings));
  }

  document.getElementById("final-ending-badge").className = `ending-badge ${ending.badgeClass}`;
  document.getElementById("final-ending-badge").textContent = ending.badgeText;
  document.getElementById("final-ending-headline").textContent = ending.headline;
  document.getElementById("final-ending-body").textContent = ending.body;
  document.getElementById("final-ending-sp").textContent =
    `Total SP: ${totalSP} • Total Komisi: ${formatRp(totalComm)} • Savings: ${formatRp(state.savings)}`;
  renderEndingsTracker(ending.code);
  document.getElementById("modal-final-ending").classList.add("active");
}

function startDay(dayIdx, showNews = true) {
  state.dayIndex = dayIdx;
  state.customerIndex = 0;
  state.activeDocTab = "identity";
  state.sopOpenedToday = false;
  state.activeCustomers = buildDailyCustomers(DAYS[dayIdx]);
  resetTools();
  renderAll();
  if (showNews) showMorningNewspaper();
}

function restartGame() {
  state.decisions = {};
  state.dailyFinance = {};
  state.savings = 0;
  localStorage.setItem("lps_savings", "0");
  state.calcMemory = "0";
  updateCalcScreen();
  document.getElementById("modal-final-ending").classList.remove("active");
  startDay(0, true);
}

function renderAll() {
  renderWall();
  renderFolderList();
  renderDocument();
  renderPlafonBar();
  renderSOP();
}

function updateCalcScreen() {
  const screen = document.getElementById("calc-screen");
  if (!screen) return;
  if (state.calcMemory === "Error") {
    screen.textContent = "Error";
    return;
  }
  screen.textContent = state.calcMemory.replace(/\d+(\.\d*)?/g, (num) => {
    const parts = num.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return parts.join(".");
  });
}

function calcInput(val) {
  if (state.calcMemory === "0" || state.calcMemory === "Error") {
    if (val === "00" || val === "000") return;
    state.calcMemory = "";
  }
  if (state.calcMemory.endsWith(" ") && (val === "00" || val === "000")) val = "0";
  state.calcMemory += val;
  updateCalcScreen();
}

function calcBackspace() {
  if (state.calcMemory === "Error" || state.calcMemory.length <= 1) {
    state.calcMemory = "0";
  } else {
    state.calcMemory = state.calcMemory.endsWith(" ")
      ? state.calcMemory.trimEnd().slice(0, -1).trimEnd()
      : state.calcMemory.slice(0, -1);
    if (!state.calcMemory) state.calcMemory = "0";
  }
  updateCalcScreen();
}

function calcOp(op) {
  if (state.calcMemory === "Error") state.calcMemory = "0";
  if (state.calcMemory.endsWith(" ")) state.calcMemory = state.calcMemory.trimEnd().slice(0, -1);
  state.calcMemory += " " + op + " ";
  updateCalcScreen();
}

function calcClear() {
  state.calcMemory = "0";
  updateCalcScreen();
}

function calcEquals() {
  try {
    const sanitized = state.calcMemory.replace(/[^0-9+\-*/.]/g, "");
    const res = Function('"use strict";return (' + sanitized + ")")();
    state.calcMemory = Number.isFinite(res) ? String(Math.round(res * 100) / 100) : "Error";
  } catch {
    state.calcMemory = "Error";
  }
  updateCalcScreen();
}

function bindEvents() {
  document.getElementById("home-screen").addEventListener("click", () => {
    document.getElementById("home-screen").classList.remove("active");
    startDay(0, true);
  });

  document.getElementById("btn-open-newspaper").addEventListener("click", showMorningNewspaper);
  document.getElementById("btn-news-prev").addEventListener("click", () => setNewsPage(state.newsPage - 1));
  document.getElementById("btn-news-next").addEventListener("click", () => setNewsPage(state.newsPage + 1));
  document.getElementById("btn-close-morning").addEventListener("click", () => {
    document.getElementById("modal-newspaper").classList.remove("active");
  });

  document.getElementById("btn-approve").addEventListener("click", () => saveDecision("approve"));
  document.getElementById("btn-decline").addEventListener("click", () => saveDecision("decline"));

  document.getElementById("btn-fill-full").addEventListener("click", () => {
    if (state.activeDocTab === "identity") return;
    const cust = getCustomer();
    const acc = cust.accounts[state.activeDocTab];
    const input = document.getElementById("payout-input");
    input.value = formatNumberID(acc.balance);
    const decs = getCustomerDecisions(state.dayIndex, cust.id);
    if (decs[acc.id] && decs[acc.id].stamp === "approve") {
      decs[acc.id].payout = acc.balance;
      renderPlafonBar();
      renderWall();
    }
  });

  document.getElementById("payout-input").addEventListener("input", (e) => {
    const raw = parseNumberID(e.target.value);
    e.target.value = raw ? raw.toLocaleString("id-ID") : "";
    if (state.activeDocTab === "identity") return;
    const cust = getCustomer();
    const acc = cust.accounts[state.activeDocTab];
    const decs = getCustomerDecisions(state.dayIndex, cust.id);
    if (decs[acc.id] && decs[acc.id].stamp === "approve") {
      decs[acc.id].payout = raw;
      renderPlafonBar();
      renderWall();
    }
  });

  document.getElementById("btn-check-crt").addEventListener("click", () => {
    document.getElementById("crt-log").textContent = getCustomer().crtInfo;
  });
  document.getElementById("btn-call-branch").addEventListener("click", () => {
    document.getElementById("phone-display").textContent = getCustomer().phoneInfo;
  });

  document.getElementById("btn-open-sop").addEventListener("click", () => {
    state.sopOpenedToday = true;
    document.getElementById("btn-open-sop").classList.remove("sop-blink");
    renderSOP();
    document.getElementById("modal-sop").classList.add("active");
  });
  document.getElementById("btn-close-sop").addEventListener("click", () => {
    document.getElementById("modal-sop").classList.remove("active");
  });

  document.getElementById("btn-next-day").addEventListener("click", showDailyRecap);
  document.getElementById("btn-continue-eval").addEventListener("click", () => {
    document.getElementById("modal-eval").classList.remove("active");
    showNightStory();
  });
  document.getElementById("btn-night-next").addEventListener("click", () => {
    document.getElementById("modal-night").classList.remove("active");
    if (countTotalSP() >= MAX_SP_GAME_OVER) {
      showFinalEnding();
      return;
    }
    if (state.dayIndex < DAYS.length - 1) startDay(state.dayIndex + 1, true);
    else showFinalEnding();
  });
  document.getElementById("btn-restart-game").addEventListener("click", restartGame);

  document.querySelectorAll(".calc-key").forEach((key) => {
    key.addEventListener("click", () => {
      const val = key.dataset.val;
      if (val === "C") calcClear();
      else if (val === "BACK") calcBackspace();
      else if (val === "=") calcEquals();
      else if (["+", "-", "*", "/"].includes(val)) calcOp(val);
      else calcInput(val);
    });
  });

  window.addEventListener("keydown", (e) => {
    const home = document.getElementById("home-screen");
    if (home && home.classList.contains("active")) return;
    if (document.querySelector(".modal-overlay.active")) return;
    const tag = document.activeElement ? document.activeElement.tagName : "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    if (/^[0-9]$/.test(e.key)) return calcInput(e.key);
    if (["+", "-", "*", "/"].includes(e.key)) { e.preventDefault(); return calcOp(e.key); }
    if (e.key === "=" || e.key === "Enter") { e.preventDefault(); return calcEquals(); }
    if (e.key === "Backspace") { e.preventDefault(); return calcBackspace(); }
    if (e.key === "Escape" || e.key === "c" || e.key === "C") { e.preventDefault(); return calcClear(); }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bindEvents();
  updateCalcScreen();
  startDay(0, false);
});