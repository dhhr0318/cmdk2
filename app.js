(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = v => (Math.round(v * 100) / 100).toLocaleString("ko-KR");

  $("#version").textContent = `🦴 ${CONFIG.version}`;
  $("#mvLink").href = $("#mvLink2").href = CONFIG.multivita;

  /* ---------- 값 표시 도우미 ---------- */
  const mgType = p => MG_TYPES[p.mg ? p.mg.type : "none"];
  const mgTag = p => { const t = mgType(p); return `<span class="mgtag ${t.tone}">${t.label}</span>`; };
  // 숫자=함량, "has"=함유(미표기), null=없음
  function amt(v, u) {
    if (v === "has") return `<span class="amt has">함유 · 함량 미표기</span>`;
    if (v == null) return `<span class="amt none">–</span>`;
    return `<span class="amt">${num(v)}${u}</span>`;
  }
  const k2Text = p => p.k2 === "has" || p.k2 == null ? amt(p.k2) : `${amt(p.k2, "㎍")}${p.k2src ? `<small class="src">${p.k2src}</small>` : ""}`;
  function ratio(p) {
    if (!p.mg) return null;
    return p.ca.v / p.mg.v;
  }
  const ratioText = p => { const r = ratio(p); return r == null ? `<span class="amt none">–</span>` : `<span class="ratio ${r >= 0.9 && r <= 2.2 ? "ok" : "off"}">${r.toFixed(1)} : 1</span>`; };

  /* ---------- 마그네슘 형태별 ---------- */
  const TYPE_ORDER = ["aquamin", "organic", "ferment", "mix", "hydroxide", "oxide", "none"];
  $("#mgGroups").innerHTML = TYPE_ORDER.map(k => {
    const list = PRODUCTS.filter(p => (p.mg ? p.mg.type : "none") === k);
    if (!list.length) return "";
    const t = MG_TYPES[k];
    return `<div class="mg-group ${t.tone}">
      <div class="mg-gh"><span class="mgtag ${t.tone}">${t.label}</span><small>${t.desc}</small></div>
      <div class="mg-items">${list.map(p => `<button class="mg-item" data-open="${p.id}">
        <img src="${p.img}" alt="" loading="lazy"><span><b>${esc(p.name)}</b>
        <small>${p.mg ? `Mg ${num(p.mg.v)}mg · ${p.mg.salts.join("+")}` : "마그네슘 표기 없음"}</small></span></button>`).join("")}</div>
    </div>`;
  }).join("");

  /* ---------- 비교 표 (핵심 성분이 맨 위) ---------- */
  function buildTable(ps, opts = {}) {
    const row = (label, fn, cls = "") => `<tr class="${cls}"><td>${label}</td>${ps.map(p => `<td>${fn(p)}</td>`).join("")}</tr>`;
    const maxOf = f => { const v = ps.map(f).filter(x => typeof x === "number"); return v.length > 1 ? Math.max(...v) : null; };
    const top = (v, max, u) => typeof v === "number" ? `<span class="amt ${max != null && v === max ? "top" : ""}">${num(v)}${u}</span>` : amt(v, u);
    const caMax = maxOf(p => p.ca.v), mgMax = maxOf(p => p.mg ? p.mg.v : null), dMax = maxOf(p => p.d),
      k2Max = maxOf(p => p.k2), pgaMax = maxOf(p => p.pga);
    let b = `<tr class="grp"><td colspan="${ps.length + 1}">⭐ 핵심 · 칼슘·마그네슘 형태와 함량</td></tr>`;
    b += row("칼슘", p => top(p.ca.v, caMax, "mg"), "key");
    b += row("칼슘 형태", p => `<span class="salt">${p.ca.salts.join("<br>")}</span>`, "key");
    b += row("마그네슘", p => p.mg ? top(p.mg.v, mgMax, "mg") : `<span class="amt none">–</span>`, "key");
    b += row("마그네슘 형태", p => `${p.mg ? `<span class="salt">${p.mg.salts.join("<br>")}</span>` : ""}${mgTag(p)}`, "key");
    b += row("칼슘:마그네슘", ratioText, "key");
    b += row("비타민D", p => top(p.d, dMax, "IU"), "key");
    b += row("비타민K2", p => typeof p.k2 === "number" ? `${top(p.k2, k2Max, "㎍")}${p.k2src ? `<small class="src">${p.k2src}</small>` : ""}` : amt(p.k2), "key");
    b += row("폴리감마<br>글루탐산", p => top(p.pga, pgaMax, "mg"), "key");
    b += `<tr class="grp sub"><td colspan="${ps.length + 1}">그 외 성분 · 제품 정보</td></tr>`;
    b += row("아쿠아민 미네랄", p => p.aquamin ? `<span class="amt has">72종 함유</span>` : `<span class="amt none">–</span>`);
    b += row("아연", p => amt(p.zn, "mg"));
    b += row("망간", p => amt(p.mn, "mg"));
    b += row("기타 원료", p => p.extra.length ? `<span class="salt">${p.extra.map(esc).join("<br>")}</span>` : `<span class="amt none">–</span>`);
    b += row("기준량", p => `${p.basis} (${p.form})`);
    b += row("맛", p => p.flavor || "-");
    b += row("1일 섭취량", p => p.dose.length ? `<span class="salt">${p.dose.join("<br>")}</span>` : `<span class="muted">-</span>`);
    const w = opts.full ? 100 + ps.length * 120 : 90 + ps.length * 120;
    return `<table style="min-width:${w}px"><thead><tr><th>성분</th>${ps.map(p => `<th><button class="link-btn" data-open="${p.id}">${opts.img ? `<img src="${p.img}" alt="">` : ""}${esc(p.name)}</button></th>`).join("")}</tr></thead><tbody>${b}</tbody></table>`;
  }

  let cmpSel = ["booster", "nutkids"];
  function toggleCmp(id) {
    if (cmpSel.includes(id)) cmpSel = cmpSel.filter(x => x !== id);
    else { if (cmpSel.length >= 3) { toast("비교는 3개까지 담을 수 있어요"); return; } cmpSel.push(id); toast(`${byId[id].name} 비교에 담았어요`); }
    renderCmp(); renderGrid();
    if (!sheet.hidden) openProduct(location.hash.slice(3));
  }
  function renderCmp() {
    $("#cmpPick").innerHTML = PRODUCTS.map(p => `<button class="chip" aria-pressed="${cmpSel.includes(p.id)}" data-cmp="${p.id}">${esc(p.name)}</button>`).join("");
    const ps = cmpSel.map(id => byId[id]);
    $("#cmp").innerHTML = ps.length ? buildTable(ps) + (new Set(ps.map(p => p.basis)).size > 1
      ? `<p class="cmp-note">※ 제품마다 기준량(1포·2정 등)이 달라요. 실제로 먹는 양은 연령별 섭취량에 따라 달라지니 참고용으로 봐주세요</p>` : "")
      : `<p class="cmp-empty">비교할 제품을 골라주세요</p>`;
  }

  /* ---------- 성분 순위 ---------- */
  const RANKS = [
    ["ca", "칼슘", p => p.ca.v, "mg"],
    ["mg", "마그네슘", p => p.mg ? p.mg.v : null, "mg"],
    ["d", "비타민D", p => p.d, "IU"],
    ["k2", "비타민K2", p => p.k2, "㎍"],
    ["pga", "폴리감마글루탐산", p => p.pga, "mg"],
    ["zn", "아연", p => p.zn, "mg"],
  ];
  let rankKey = "mg";
  $("#nutPick").innerHTML = RANKS.map(([k, n]) => `<button class="chip" aria-pressed="${k === rankKey}" data-k="${k}">${n}</button>`).join("");
  $("#nutPick").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    rankKey = b.dataset.k;
    $$("#nutPick .chip").forEach(c => c.setAttribute("aria-pressed", c === b));
    renderRank();
  });
  function renderRank() {
    const [k, name, get, u] = RANKS.find(r => r[0] === rankKey);
    const ok = PRODUCTS.filter(p => typeof get(p) === "number").sort((a, b) => get(b) - get(a));
    const has = PRODUCTS.filter(p => get(p) === "has");
    const none = PRODUCTS.filter(p => get(p) == null);
    const max = ok.length ? get(ok[0]) : 1;
    $("#rank").innerHTML = `<div class="rank-h"><b>${name}</b><small>성분표 기준량 기준</small></div>
      ${ok.map(p => {
        const v = get(p), w = Math.max(3, v / max * 100);
        const tone = k === "mg" ? mgType(p).tone : "base";
        return `<button class="bar-row" data-open="${p.id}"><span class="bar-name">${esc(p.name)}${k === "mg" ? `<small>${p.mg.salts.join("+")}</small>` : k === "ca" ? `<small>${p.ca.salts.join("+")}</small>` : ""}</span>
          <span class="bar-track"><span class="bar-fill ${tone}" style="width:${w}%"></span>
          <span class="bar-val ${w < 34 ? "out" : ""}" style="${w < 34 ? `left:calc(${w}% + 6px)` : ""}">${num(v)}${u}</span></span></button>`;
      }).join("")}
      ${has.length ? `<p class="rank-has"><span class="amt has">함유 · 함량 미표기</span> ${has.map(p => `<button class="link-btn sm" data-open="${p.id}">${esc(p.name)}</button>`).join(", ")}</p>` : ""}
      ${none.length ? `<p class="rank-none">안 들어 있음: ${none.map(p => esc(p.name)).join(", ")}</p>` : ""}
      ${k === "mg" ? `<div class="legend">${["good", "mid", "care", "warn"].map(t => `<span><i class="${t}"></i>${{ good: "아쿠아민·유기염", mid: "쌀발효", care: "복합·수산화", warn: "산화Mg 단독" }[t]}</span>`).join("")}</div>` : ""}`;
  }

  /* ---------- 제품 목록 + 필터 ---------- */
  const F = { feat: "all", form: "all", q: "" };
  const FEAT = [
    ["all", "전체", () => true],
    ["nooxide", "산화Mg 없는 제품", p => p.mg && !["oxide", "mix"].includes(p.mg.type)],
    ["k2", "비타민K2 함유", p => p.k2 != null],
    ["pga", "폴리감마글루탐산 함유", p => p.pga != null],
    ["zn", "아연 함유", p => p.zn != null],
  ];
  const FORMS = [["all", "모든 제형"], ...["가루", "액상", "츄어블", "젤리스틱", "정제"].map(f => [f, f])];
  const ROWS = [[$("#fFeat"), FEAT, "feat"], [$("#fForm"), FORMS, "form"]];
  ROWS.forEach(([el, , key]) => el.addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b || b.disabled) return;
    F[key] = b.dataset.v; renderGrid();
  }));
  $("#q").addEventListener("input", e => { F.q = e.target.value.trim(); renderGrid(); });

  const hay = p => [p.name, p.form, p.flavor, p.tagline, p.note, ...p.ca.salts, ...(p.mg ? p.mg.salts : []), mgType(p).label, ...p.extra,
    p.aquamin ? "아쿠아민" : "", p.k2 != null ? "비타민k2 케이투" : "", p.pga != null ? "폴리감마글루탐산" : "", p.zn != null ? "아연" : ""].join(" ").toLowerCase();
  const match = (p, f) => FEAT.find(x => x[0] === f.feat)[2](p) && (f.form === "all" || p.form === f.form) && (!f.q || hay(p).includes(f.q.toLowerCase()));

  function renderChips() {
    ROWS.forEach(([el, list, key]) => {
      el.innerHTML = list.map(([v, t]) => {
        const n = PRODUCTS.filter(p => match(p, { ...F, [key]: v })).length, on = F[key] === v;
        return `<button class="chip" aria-pressed="${on}" data-v="${v}" ${!n && !on ? "disabled" : ""}>${t} <span class="n">${n}</span></button>`;
      }).join("");
    });
    $("#fReset").hidden = !(F.feat !== "all" || F.form !== "all" || F.q);
  }
  function resetFilters() { F.feat = F.form = "all"; F.q = ""; $("#q").value = ""; renderGrid(); }
  $("#fReset").addEventListener("click", resetFilters);

  function renderGrid() {
    renderChips();
    const list = PRODUCTS.filter(p => match(p, F));
    $("#count").textContent = `${list.length}개 제품`;
    $("#grid").innerHTML = list.length ? list.map(p => `
      <div class="card" role="button" tabindex="0" data-open="${p.id}">
        ${p.pick ? `<span class="ribbon">약사아빠 PICK</span>` : ""}
        <button class="cmp-add ${cmpSel.includes(p.id) ? "on" : ""}" data-cmp="${p.id}">${cmpSel.includes(p.id) ? "✓비교" : "＋비교"}</button>
        <div class="card-img"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy"></div>
        <div class="card-body">
          <span class="card-name">${esc(p.name)}</span>
          <span class="card-meta">${p.basis} ${p.form}${p.flavor ? ` · ${p.flavor}` : ""}</span>
          <div class="kv"><span>칼슘</span><b>${num(p.ca.v)}mg</b><small>${p.ca.salts.join("+")}</small></div>
          <div class="kv"><span>마그네슘</span><b>${p.mg ? num(p.mg.v) + "mg" : "–"}</b>${mgTag(p)}</div>
          <div class="tags">
            <span class="tag">D ${p.d}IU</span>
            ${p.k2 != null ? `<span class="tag k">K2 ${p.k2 === "has" ? "함유" : p.k2 + "㎍"}</span>` : ""}
            ${p.pga != null ? `<span class="tag k">PGA ${p.pga === "has" ? "함유" : p.pga + "mg"}</span>` : ""}
            ${p.zn != null ? `<span class="tag">아연 ${p.zn}mg</span>` : ""}
          </div>
        </div>
      </div>`).join("") : `<p class="empty">조건에 맞는 제품이 없어요 🥲<br><button class="btn ghost" data-reset style="margin:12px 0">조건 초기화하기</button></p>`;
    const rb = $("#grid [data-reset]"); if (rb) rb.addEventListener("click", resetFilters);
  }

  /* ---------- 상세 시트 ---------- */
  const sheet = $("#sheet");
  let lastFocus = null;
  function openProduct(id) {
    const p = byId[id]; if (!p) return;
    lastFocus = document.activeElement;
    const t = mgType(p);
    const r = ratio(p);
    $("#sheetContent").innerHTML = `
      <div class="d-head"><img src="${p.img}" alt="">
        <div>${p.pick ? `<span class="tag pick">약사아빠 PICK</span>` : ""}<h3 id="sheetTitle">${esc(p.name)}</h3>
        <span class="card-meta">${p.basis} ${p.form}${p.flavor ? ` · ${p.flavor}` : ""}</span></div></div>
      <p class="d-tagline">${esc(p.tagline)}</p>
      <div class="d-key">
        <div><small>칼슘</small><b>${num(p.ca.v)}mg</b><span>${p.ca.salts.join(" + ")}</span></div>
        <div><small>마그네슘</small><b>${p.mg ? num(p.mg.v) + "mg" : "없음"}</b><span>${p.mg ? p.mg.salts.join(" + ") : ""}</span>${mgTag(p)}</div>
      </div>
      <p class="d-mgdesc ${t.tone}">${t.desc}${r != null ? ` · 칼슘:마그네슘 <b>${r.toFixed(1)} : 1</b>` : ""}</p>
      ${p.note ? `<div class="caution"><h4>📌 참고</h4>${esc(p.note)}</div>` : ""}
      <div class="d-box"><h4>함께 든 성분 (${p.basis} 기준)</h4><table class="ntable">
        <tr><td>비타민D</td><td>${amt(p.d, "IU")}</td></tr>
        <tr><td>비타민K2</td><td>${k2Text(p)}</td></tr>
        <tr><td>폴리감마글루탐산</td><td>${amt(p.pga, "mg")}</td></tr>
        <tr><td>아쿠아민 미네랄</td><td>${p.aquamin ? `<span class="amt has">72종 함유</span>` : amt(null)}</td></tr>
        <tr><td>아연</td><td>${amt(p.zn, "mg")}</td></tr>
        <tr><td>망간</td><td>${amt(p.mn, "mg")}</td></tr>
      </table></div>
      ${p.extra.length ? `<div class="d-box"><h4>기타 원료</h4><div class="d-focus">${p.extra.map(x => `<span>${esc(x)}</span>`).join("")}</div></div>` : ""}
      <div class="d-box"><h4>1일 섭취량 (공식몰 기준)</h4>${p.dose.length ? `<ul>${p.dose.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="muted" style="margin:0">표기 확인 중이에요. 상담 주시면 알려드릴게요</p>`}</div>
      <div class="d-actions">
        <button class="btn ghost" data-cmp="${p.id}">${cmpSel.includes(p.id) ? "비교에서 빼기" : "＋ 비교에 담기"}</button>
        <a class="btn primary" href="${CONFIG.kakaoConsult}" target="_blank" rel="noopener">이 제품 상담하기</a>
      </div>`;
    sheet.hidden = false;
    document.body.style.overflow = "hidden";
    history.replaceState(null, "", "#p-" + id);
    $(".sheet-x").focus();
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.hidden = true;
    document.body.style.overflow = "";
    history.replaceState(null, "", location.pathname + location.search);
    if (lastFocus) lastFocus.focus();
  }
  sheet.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeSheet(); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeSheet();
    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".card")) { e.preventDefault(); openProduct(e.target.dataset.open); }
  });

  /* ---------- 중복 체크 ---------- */
  $("#cAge").innerHTML = UL.map((u, i) => `<option value="${i}">${u.age}</option>`).join("");
  $("#cProd").innerHTML = PRODUCTS.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join("");
  ["#cAge", "#cProd", "#cAmt", "#cD", "#cZn"].forEach(s => $(s).addEventListener("input", renderCalc));
  function meter(label, part, other, ul, u) {
    const total = part + other, pct = total / ul * 100;
    const st = pct > 100 ? "over" : pct > 80 ? "near" : "ok";
    const msg = { over: "상한섭취량을 넘어요! 꼭 상담받아주세요", near: "상한에 가까워요. 다른 영양제를 한 번 더 확인해주세요", ok: "괜찮은 범위예요^^" }[st];
    return `<div class="meter ${st}"><div class="m-h"><b>${label}</b><span>총 <b>${num(total)}${u}</b> / 상한 ${num(ul)}${u}</span></div>
      <div class="m-track"><span class="m-a" style="width:${Math.min(100, part / ul * 100)}%"></span><span class="m-b" style="width:${Math.max(0, Math.min(100 - part / ul * 100, other / ul * 100))}%"></span></div>
      <p class="m-msg">${msg}<small>칼마디 ${num(part)}${u} + 다른 영양제 ${num(other)}${u}</small></p></div>`;
  }
  function renderCalc() {
    const u = UL[+$("#cAge").value], p = byId[$("#cProd").value], k = +$("#cAmt").value;
    const d = +$("#cD").value || 0, zn = +$("#cZn").value || 0;
    $("#calcOut").innerHTML = meter("비타민D", p.d * k, d, u.d, "IU") + meter("아연", (p.zn || 0) * k, zn, u.zn, "mg") +
      `<p class="small muted" style="margin:8px 0 0">음식으로 먹는 양은 빠져 있어요. 계산이 헷갈리면 먹는 제품 사진 보내주세요🙌</p>`;
  }

  /* ---------- 공동구매 ---------- */
  function renderGB() {
    const now = new Date(), s = new Date(CONFIG.groupBuyStart), e = new Date(CONFIG.groupBuyEnd);
    const md = d => `${d.getMonth() + 1}월 ${d.getDate()}일(${"일월화수목금토"[d.getDay()]})`;
    const dday = Math.ceil((e - now) / 86400000);
    const open = Math.ceil((s - now) / 86400000);
    const state = now < s ? `오픈 예정 · D-${open}` : now <= e ? (dday <= 1 ? "오늘 마감!" : `진행중 · 마감 D-${dday - 1}`) : "마감";
    $("#gb").innerHTML = `<span class="state">${state}</span>
      <h3>📅 ${CONFIG.groupBuyName} 공동구매</h3>
      <p><b>${md(s)} ~ ${md(e)}</b></p>
      <p>🎁 선착순, 구매인증 이벤트도 놓치지 마세요^^</p>
      <a class="btn" href="${CONFIG.groupBuyLink}" target="_blank" rel="noopener">${CONFIG.groupBuyName} 구매하러 가기 →</a>
      <a class="btn kakao-btn" href="${CONFIG.kakaoGroup}" target="_blank" rel="noopener">💬 카톡 공구알림방</a>
      <p class="gb-kakao-note">공구 오픈 알림은 물론, 알림방에서만 진행하는 다양한 이벤트와 혜택이 있어요🎁<br>다음 공구 소식도 제일 먼저 알려드릴게요^^</p>
      <a class="gb-next" href="${CONFIG.multivita}#pick" target="_blank" rel="noopener"><b>💊 짝꿍 제품 · 이뮨파파</b> 보러가기 →<br><span>칼마디케이투부스터에 없는 미량 미네랄까지 채워줘요</span></a>`;
  }

  /* ---------- 상담/링크 ---------- */
  $("#contactBtns").innerHTML = [
    `<a class="cbtn kakao" href="${CONFIG.kakaoConsult}" target="_blank" rel="noopener"><span class="ci">💬</span><span><b>카카오톡 1:1 상담</b><small>먹이는 제품, 아이 상태 편하게 물어보세요</small></span></a>`,
    `<a class="cbtn" href="${CONFIG.kakaoGroup}" target="_blank" rel="noopener"><span class="ci">👨‍👩‍👧</span><span><b>카톡 공구알림방</b><small>다양한 이벤트와 혜택, 공구 소식 제일 먼저 받기</small></span></a>`,
    `<a class="cbtn" href="${CONFIG.instagram}" target="_blank" rel="noopener"><span class="ci">📷</span><span><b>인스타그램 @yak.filter</b><small>영양제 정보 꾸준히 올리고 있어요</small></span></a>`,
  ].join("");
  $("#dockConsult").href = CONFIG.kakaoConsult;

  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => t.hidden = true, 1800);
  }

  document.addEventListener("click", e => {
    const c = e.target.closest("[data-cmp]");
    if (c) { e.stopPropagation(); toggleCmp(c.dataset.cmp); return; }
    const o = e.target.closest("[data-open]");
    if (o) openProduct(o.dataset.open);
  });

  /* ---------- 상단 탭 ---------- */
  const tabs = $$(".tabs a");
  const io = new IntersectionObserver(ents => {
    ents.forEach(en => {
      if (!en.isIntersecting) return;
      tabs.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id));
      const on = $(".tabs a.on"), box = $(".tabs-inner");
      if (on) box.scrollTo({ left: on.offsetLeft - box.clientWidth / 2 + on.offsetWidth / 2, behavior: "smooth" });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main .section").forEach(s => io.observe(s));

  $("#fullTable").innerHTML = buildTable(PRODUCTS, { full: true, img: true });
  renderGrid(); renderCmp(); renderRank(); renderGB(); renderCalc();
  if (location.hash.startsWith("#p-")) openProduct(location.hash.slice(3));
})();
