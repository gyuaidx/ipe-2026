(function () {
  const STORAGE_KEY = "gyu_ipe_kneestep_state_v2";
  const ALL_TILES = [...TIMELINE_STAGES, GOAL_TILE];

  const defaultState = {
    currentStageId: 1,
    focusedTileId: 1,
    viewMode: "board", // "board" | "list"
    surgeryType: "unconfirmed",
    activeTab: "timeline",
    checkedItems: {},
    questions: INITIAL_QUESTIONS.map((q) => ({ ...q })),
    painScore: 3,
    selectedSymptoms: {},
    supportFilter: "all"
  };

  let state = loadState();
  let toastTimer = null;
  let hopTimer = null;
  let isHopping = false;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneObj(defaultState);
      const parsed = JSON.parse(raw);
      const currentStageId = clampTileId(parsed.currentStageId || 1);
      return {
        ...cloneObj(defaultState),
        ...parsed,
        currentStageId,
        focusedTileId: clampTileId(parsed.focusedTileId || currentStageId),
        questions:
          Array.isArray(parsed.questions) && parsed.questions.length
            ? parsed.questions
            : INITIAL_QUESTIONS.map((q) => ({ ...q }))
      };
    } catch {
      return cloneObj(defaultState);
    }
  }

  function cloneObj(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function clampTileId(id) {
    const n = Number(id);
    if (!Number.isFinite(n)) return 1;
    return Math.max(1, Math.min(ALL_TILES.length, n));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2400);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getTileById(id) {
    return ALL_TILES.find((t) => t.id === id) || ALL_TILES[0];
  }

  function getCurrentStage() {
    return getTileById(state.currentStageId);
  }

  function getChecklistStats(stage) {
    const total = stage.previewChecklist.length;
    const done = stage.previewChecklist.filter((item) => state.checkedItems[item.id]).length;
    return { done, total };
  }

  // 시계 표시
  function updateClock() {
    const el = document.getElementById("statusTime");
    if (!el) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    el.textContent = `${hh}:${mm}`;
  }

  // 시연 컨트롤 패널 렌더링
  function renderDemoControls() {
    const stageContainer = document.getElementById("demoStageButtons");
    stageContainer.innerHTML = ALL_TILES.map((stage) => {
      const active = stage.id === state.currentStageId ? "active" : "";
      const prefix = stage.isGoal ? "🏆" : `${stage.id}.`;
      return `
        <button type="button" class="demo-stage-btn ${active}" data-stage-id="${stage.id}">
          ${prefix} ${escapeHtml(stage.boardTitle)}
        </button>
      `;
    }).join("");

    stageContainer.querySelectorAll(".demo-stage-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = Number(btn.dataset.stageId);
        if (state.activeTab !== "timeline") {
          switchTab("timeline");
        }
        if (state.viewMode !== "board") {
          setViewMode("board");
        }
        moveTokenStepByStep(targetId);
      });
    });

    const surgeryContainer = document.getElementById("demoSurgeryButtons");
    surgeryContainer.innerHTML = Object.values(PATIENT_PROFILE.surgeries)
      .map((s) => {
        const active = s.id === state.surgeryType ? "active" : "";
        return `
          <button type="button" class="demo-surgery-btn ${active}" data-surgery-id="${s.id}">
            ${escapeHtml(s.label)}
          </button>
        `;
      })
      .join("");

    surgeryContainer.querySelectorAll(".demo-surgery-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.surgeryType = btn.dataset.surgeryId;
        saveState();
        renderAll();
        showToast("수술 기준이 보드와 타임라인에 반영되었어요");
      });
    });
  }

  // 모노폴리 말 한 칸씩 점프 이동!
  function moveTokenStepByStep(targetId, silent = false) {
    const clampedTarget = clampTileId(targetId);
    clearTimeout(hopTimer);

    if (clampedTarget === state.currentStageId) {
      state.focusedTileId = clampedTarget;
      saveState();
      renderBoardArea();
      return;
    }

    isHopping = true;
    const stepDir = clampedTarget > state.currentStageId ? 1 : -1;

    function hopNext() {
      state.currentStageId += stepDir;
      state.focusedTileId = state.currentStageId;
      saveState();

      renderDemoControls();
      renderHero();
      renderBoardState(true);
      renderDeedCard();
      renderQuickAnxieties();
      renderTimelineList();

      if (state.currentStageId !== clampedTarget) {
        hopTimer = setTimeout(hopNext, 260);
      } else {
        isHopping = false;
        if (!silent) {
          const st = getCurrentStage();
          if (st.isGoal) {
            showToast("🎉 축하해요! 회복 보드 전 칸을 완주했어요!");
          } else {
            showToast(`🎲 '${st.id}단계 · ${st.boardTitle}' 칸으로 이동했어요`);
          }
        }
      }
    }

    hopNext();
  }

  // 상단 헤더 & 히어로 카드
  function renderHero() {
    const stage = getCurrentStage();
    const surgery = PATIENT_PROFILE.surgeries[state.surgeryType] || PATIENT_PROFILE.surgeries.unconfirmed;
    const stats = getChecklistStats(stage);

    document.getElementById("headerStageText").textContent = stage.isGoal
      ? "🏆 완주 달성"
      : `${stage.id}단계 · ${stage.badge}`;
    document.getElementById("heroStageTitle").textContent = stage.title;
    document.getElementById("heroSurgeryBadge").textContent = surgery.label;
    document.getElementById("heroMessage").textContent = stage.heroMessage;

    document.getElementById("progressStepText").textContent = stage.isGoal
      ? "8 / 8칸 완주!"
      : `${stage.id} / ${ALL_TILES.length}칸`;
    document.getElementById("progressFill").style.width = `${Math.round((stage.id / ALL_TILES.length) * 100)}%`;
    document.getElementById("heroMobilityText").textContent = stage.mobilityStatus;
    document.getElementById("heroChecklistSummary").textContent = `예습 체크 ${stats.done}/${stats.total}`;

    document.getElementById("surgeryBannerTitle").textContent = `${surgery.label} · ${surgery.walkMilestone}`;
    document.getElementById("surgeryBannerNote").textContent = surgery.note;
  }

  // 모노폴리 3x3 보드 DOM 최초 구성
  function buildMonopolyBoardOnce() {
    const board = document.getElementById("monopolyBoard");
    if (board.dataset.built === "true") return;

    const tilesHtml = ALL_TILES.map((tile) => {
      return `
        <button type="button" class="board-tile area-t${tile.id} ${tile.isGoal ? "goal-tile" : ""}" data-tile-id="${tile.id}">
          <div class="tile-color-bar" style="background:${tile.color};">${escapeHtml(tile.boardTag)}</div>
          <span class="tile-status-dot" data-tile-dot="${tile.id}" hidden></span>
          <div class="tile-body">
            <div class="tile-icon">${tile.icon}</div>
            <div class="tile-name">${escapeHtml(tile.boardTitle)}</div>
            <div class="tile-timing">${escapeHtml(tile.timing.replace("수술 ", "").replace("퇴원 후 ", "퇴원+"))}</div>
          </div>
        </button>
      `;
    }).join("");

    const arrowsHtml = `
      <span class="path-arrow a12" data-arrow="1">→</span>
      <span class="path-arrow a23" data-arrow="2">→</span>
      <span class="path-arrow a34" data-arrow="3">↓</span>
      <span class="path-arrow a45" data-arrow="4">↓</span>
      <span class="path-arrow a56" data-arrow="5">←</span>
      <span class="path-arrow a67" data-arrow="6">←</span>
      <span class="path-arrow a78" data-arrow="7">↑</span>
    `;

    const centerHtml = `
      <div class="board-center" id="boardCenter">
        <div class="board-center-logo">무릎예습 BOARD</div>
        <div class="board-center-step" id="boardCenterStep">1 / 8칸</div>
        <div class="board-center-sub" id="boardCenterSub">수술 결정</div>
        <div class="board-center-hint">칸 눌러 미리 예습</div>
      </div>
    `;

    const tokenHtml = `
      <div class="board-token" id="boardToken" aria-hidden="true">
        <div class="token-avatar-ring">
          <img src="seoyoon_persona.jpg" alt="" onerror="this.style.display='none'" />
        </div>
        <span class="token-label">서윤</span>
      </div>
    `;

    board.innerHTML = tilesHtml + centerHtml + arrowsHtml + tokenHtml;
    board.dataset.built = "true";

    board.querySelectorAll(".board-tile").forEach((tileBtn) => {
      tileBtn.addEventListener("click", () => {
        const id = Number(tileBtn.dataset.tileId);
        state.focusedTileId = id;
        saveState();
        renderBoardState(false);
        renderDeedCard();
      });
    });
  }

  // 모노폴리 보드 상태 + 말 위치 업데이트
  function renderBoardState(animateHop) {
    buildMonopolyBoardOnce();
    const board = document.getElementById("monopolyBoard");
    const curStage = getCurrentStage();

    board.querySelectorAll(".board-tile").forEach((el) => {
      const id = Number(el.dataset.tileId);
      const isDone = id < state.currentStageId;
      const isCurrent = id === state.currentStageId;
      const isNext = id === state.currentStageId + 1;
      const isPreviewing = id === state.focusedTileId && !isCurrent;

      el.classList.toggle("done", isDone);
      el.classList.toggle("current", isCurrent);
      el.classList.toggle("next", isNext);
      el.classList.toggle("previewing", isPreviewing);

      const dot = el.querySelector(`[data-tile-dot="${id}"]`);
      if (dot) {
        dot.className = "tile-status-dot";
        if (isPreviewing) {
          dot.hidden = false;
          dot.classList.add("preview");
          dot.textContent = "예습";
        } else if (isDone) {
          dot.hidden = false;
          dot.classList.add("done");
          dot.textContent = "✓";
        } else if (isNext) {
          dot.hidden = false;
          dot.classList.add("next");
          dot.textContent = "NEXT";
        } else {
          dot.hidden = true;
          dot.textContent = "";
        }
      }
    });

    board.querySelectorAll(".path-arrow").forEach((arrow) => {
      const idx = Number(arrow.dataset.arrow);
      arrow.classList.toggle("passed", idx < state.currentStageId);
    });

    // 중앙 텍스트
    document.getElementById("boardCenterStep").textContent = curStage.isGoal
      ? "🏆 완주!"
      : `${curStage.id} / ${ALL_TILES.length}칸`;
    document.getElementById("boardCenterSub").textContent = `NOW · ${curStage.boardTitle}`;

    // 이동 컨트롤 버튼
    const prevBtn = document.getElementById("prevTileBtn");
    const nextBtn = document.getElementById("nextTileBtn");
    const nextLabel = document.getElementById("nextTileBtnLabel");

    prevBtn.disabled = state.currentStageId <= 1;
    if (state.currentStageId >= ALL_TILES.length) {
      nextBtn.disabled = false;
      nextLabel.textContent = "1단계(START)부터 다시 보기 ↺";
    } else {
      nextBtn.disabled = false;
      const nextTile = getTileById(state.currentStageId + 1);
      nextLabel.textContent = nextTile.isGoal
        ? "마지막 칸 완주하기 🏆"
        : `다음 칸 이동: ${nextTile.id}단계 ${nextTile.boardTitle} ▶`;
    }

    // 서윤 말 위치 계산 (현재 칸의 우측 상단에 자연스럽게 배치)
    positionTokenOnTile(state.currentStageId, animateHop);
  }

  function positionTokenOnTile(tileId, animateHop) {
    const board = document.getElementById("monopolyBoard");
    const token = document.getElementById("boardToken");
    const tileEl = board.querySelector(`[data-tile-id="${tileId}"]`);
    if (!token || !tileEl) return;

    // 칸 우측 상단 모서리 안쪽에 깔끔하게 안착 (글자와 겹치지 않게)
    const x = tileEl.offsetLeft + tileEl.offsetWidth - 17;
    const y = tileEl.offsetTop + 20;

    token.style.left = `${x}px`;
    token.style.top = `${y}px`;

    if (animateHop) {
      token.classList.remove("hopping");
      void token.offsetWidth; // reflow for re-triggering animation
      token.classList.add("hopping");
    }
  }

  // 모노폴리 권리증(Title Deed) 스타일 예습 카드
  function renderDeedCard() {
    const tile = getTileById(state.focusedTileId);
    const isCurrent = tile.id === state.currentStageId;
    const isDone = tile.id < state.currentStageId;
    const stats = getChecklistStats(tile);

    let eyebrow = "📍 서윤 님의 현재 위치 (NOW)";
    if (!isCurrent && isDone) eyebrow = "✓ 지나온 회복 칸 다시 보기";
    if (!isCurrent && !isDone) eyebrow = "👀 다가올 칸 미리 예습 중 (Preview)";

    const card = document.getElementById("deedCard");
    card.innerHTML = `
      <div class="deed-header" style="background:${tile.color};">
        <div class="deed-header-left">
          <span class="deed-eyebrow">${eyebrow}</span>
          <span class="deed-title">${tile.icon} ${escapeHtml(tile.title)}</span>
        </div>
        <span class="deed-timing-pill">${escapeHtml(tile.timing)}</span>
      </div>
      <div class="deed-body">
        <div class="deed-goal">${escapeHtml(tile.goalTag)}</div>
        <div class="deed-stats-row">
          <div class="deed-stat">
            <div class="deed-stat-label">예상 통증</div>
            <div class="deed-stat-val">${tile.expectedPain.level}/10 · ${escapeHtml(tile.mobilityStatus.split("·")[0].trim())}</div>
          </div>
          <div class="deed-stat">
            <div class="deed-stat-label">미리 예습 체크</div>
            <div class="deed-stat-val">${stats.done} / ${stats.total} 완료 · 불안 Q&A ${tile.anxieties.length}</div>
          </div>
        </div>
        <div class="deed-actions">
          <button type="button" class="deed-btn primary" id="openDeedSheetBtn">📖 이 칸 상세 예습 열기</button>
          ${
            !isCurrent
              ? `<button type="button" class="deed-btn move-here" id="moveTokenToDeedBtn">🎲 여기로 말 이동</button>`
              : ""
          }
        </div>
      </div>
    `;

    document.getElementById("openDeedSheetBtn").addEventListener("click", () => {
      openStageSheet(tile.id);
    });

    const moveHereBtn = document.getElementById("moveTokenToDeedBtn");
    if (moveHereBtn) {
      moveHereBtn.addEventListener("click", () => {
        moveTokenStepByStep(tile.id);
      });
    }
  }

  function renderBoardArea() {
    const isBoard = state.viewMode === "board";
    document.getElementById("viewBoardBtn").classList.toggle("active", isBoard);
    document.getElementById("viewListBtn").classList.toggle("active", !isBoard);
    document.getElementById("boardViewWrap").hidden = !isBoard;
    document.getElementById("timelineList").hidden = isBoard;

    if (isBoard) {
      renderBoardState(false);
      renderDeedCard();
    } else {
      renderTimelineList();
    }
  }

  function setViewMode(mode) {
    state.viewMode = mode;
    saveState();
    renderBoardArea();
  }

  // 현재 단계의 작은 불안 퀵 아코디언
  function renderQuickAnxieties() {
    const stage = getCurrentStage();
    const list = document.getElementById("quickAnxietyList");

    list.innerHTML = stage.anxieties
      .map(
        (item, idx) => `
        <div class="anxiety-card ${idx === 0 ? "open" : ""}">
          <button type="button" class="anxiety-q-btn">
            <span class="anxiety-q-text">
              <span class="anxiety-q-prefix">Q.</span>${escapeHtml(item.q)}
            </span>
            <span class="anxiety-chevron">▼</span>
          </button>
          <div class="anxiety-a-body">${escapeHtml(item.a)}</div>
        </div>
      `
      )
      .join("");

    list.querySelectorAll(".anxiety-q-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.parentElement.classList.toggle("open");
      });
    });
  }

  // 목록 보기용 세로 타임라인
  function renderTimelineList() {
    const list = document.getElementById("timelineList");

    list.innerHTML = ALL_TILES.map((stage) => {
      let statusClass = "future";
      let badgeLabel = "미리 예습";
      let nodeText = stage.isGoal ? "🏆" : String(stage.id);

      if (stage.id < state.currentStageId) {
        statusClass = "done";
        badgeLabel = "완료";
        nodeText = "✓";
      } else if (stage.id === state.currentStageId) {
        statusClass = "current";
        badgeLabel = "NOW · 지금 여기";
      } else if (stage.id === state.currentStageId + 1) {
        statusClass = "next";
        badgeLabel = "NEXT · 다음 예습";
      }

      const stats = getChecklistStats(stage);
      const resourceTypes = [...new Set(stage.resources.map((r) => r.type))];

      return `
        <div class="timeline-item ${statusClass}">
          <div class="timeline-rail">
            <div class="timeline-node">${nodeText}</div>
            <div class="timeline-line"></div>
          </div>
          <div class="timeline-card" data-open-stage="${stage.id}" role="button" tabindex="0">
            <div class="tl-top">
              <span class="tl-state-badge ${statusClass}">${badgeLabel}</span>
              <span class="tl-timing">${escapeHtml(stage.timing)}</span>
            </div>
            <div class="tl-title">${stage.icon} ${escapeHtml(stage.title)}</div>
            <div class="tl-goal">${escapeHtml(stage.goalTag)}</div>
            <div class="tl-meta-row">
              <div class="tl-chip-group">
                <span class="tl-mini-chip">예습 ${stats.done}/${stats.total}</span>
                <span class="tl-mini-chip">불안 Q&A ${stage.anxieties.length}</span>
                ${resourceTypes.map((t) => `<span class="tl-mini-chip">${escapeHtml(t)}</span>`).join("")}
              </div>
              <span class="tl-open-hint">상세 예습 →</span>
            </div>
          </div>
        </div>
      `;
    }).join("");

    list.querySelectorAll(".timeline-card").forEach((card) => {
      const openHandler = () => openStageSheet(Number(card.dataset.openStage));
      card.addEventListener("click", openHandler);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openHandler();
        }
      });
    });
  }

  // 바텀 시트 열기/닫기
  function openSheet(html) {
    const backdrop = document.getElementById("sheetBackdrop");
    const sheet = document.getElementById("bottomSheet");
    const content = document.getElementById("sheetContent");
    content.innerHTML = html;
    backdrop.hidden = false;
    sheet.hidden = false;
    content.scrollTop = 0;

    const closeBtn = content.querySelector("[data-close-sheet]");
    if (closeBtn) closeBtn.addEventListener("click", closeSheet);
  }

  function closeSheet() {
    document.getElementById("sheetBackdrop").hidden = true;
    document.getElementById("bottomSheet").hidden = true;
  }

  // 특정 단계 상세 예습 시트
  function openStageSheet(stageId) {
    const stage = getTileById(stageId);
    const isCurrent = stage.id === state.currentStageId;

    const checklistHtml = stage.previewChecklist
      .map((item) => {
        const checked = !!state.checkedItems[item.id];
        return `
          <label class="checklist-item ${checked ? "checked" : ""}">
            <input type="checkbox" data-check-id="${item.id}" ${checked ? "checked" : ""} />
            <span>${escapeHtml(item.text)}</span>
            <span class="check-tag">${escapeHtml(item.tag)}</span>
          </label>
        `;
      })
      .join("");

    const anxietiesHtml = stage.anxieties
      .map(
        (a) => `
        <div class="anxiety-card open" style="margin-bottom:8px;">
          <div class="anxiety-q-btn" style="cursor:default;padding-bottom:8px;">
            <span class="anxiety-q-text"><span class="anxiety-q-prefix">Q.</span>${escapeHtml(a.q)}</span>
          </div>
          <div class="anxiety-a-body" style="display:block;">${escapeHtml(a.a)}</div>
        </div>
      `
      )
      .join("");

    const resourcesHtml = stage.resources
      .map(
        (r) => `
        <div class="record-item" style="margin-bottom:7px;">
          <div class="record-top">
            <span class="record-name">${escapeHtml(r.title)}</span>
            <span class="mini-badge">${escapeHtml(r.type)}</span>
          </div>
          <div class="record-desc">${escapeHtml(r.desc)}</div>
        </div>
      `
      )
      .join("");

    const html = `
      <div class="sheet-header">
        <div>
          <span class="mini-badge" style="background:${stage.color};color:#fff;">${escapeHtml(stage.boardTag)} · ${escapeHtml(stage.timing)}</span>
          <h3 style="margin:6px 0 3px;font-size:16px;font-weight:800;">${stage.icon} ${escapeHtml(stage.title)}</h3>
          <div style="font-size:12px;color:#475569;">${escapeHtml(stage.goalTag)}</div>
        </div>
        <button type="button" class="sheet-close-btn" data-close-sheet aria-label="닫기">✕</button>
      </div>

      <div class="tip-strip" style="margin-bottom:4px;">
        <strong>예상 통증 (${stage.expectedPain.level}/10):</strong> ${escapeHtml(stage.expectedPain.text)}<br />
        <strong>이동 상태:</strong> ${escapeHtml(stage.mobilityStatus)}
      </div>

      <div class="sheet-section">
        <h4 class="sheet-section-title">✅ 이 칸에서 미리 예습·준비할 일</h4>
        ${checklistHtml}
      </div>

      <div class="sheet-section">
        <h4 class="sheet-section-title">💭 서윤 님의 작은 불안 Q&A</h4>
        ${anxietiesHtml}
      </div>

      <div class="sheet-section">
        <h4 class="sheet-section-title">🩺 간호 · 신체 변화 예습</h4>
        <div class="sign-box normal">
          <strong>정상 회복 범위예요</strong>
          <ul>${stage.nursingPreview.normalSigns.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
        </div>
        <div class="sign-box warning">
          <strong>즉시 병원·간호사에게 알릴 신호</strong>
          <ul>${stage.nursingPreview.warningSigns.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
        </div>
      </div>

      <div class="sheet-section">
        <h4 class="sheet-section-title">💰 연계할 의학·경제·사회 자원</h4>
        ${resourcesHtml}
      </div>

      ${
        isCurrent
          ? `<button type="button" class="sheet-cta-btn secondary" data-close-sheet>현재 서윤 님이 서 있는 칸이에요 (닫기)</button>`
          : `<button type="button" class="sheet-cta-btn" id="setCurrentStageFromSheet">🎲 서윤 님 말을 이 칸으로 이동하기</button>`
      }
    `;

    openSheet(html);

    const content = document.getElementById("sheetContent");
    content.querySelectorAll("[data-check-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = cb.dataset.checkId;
        state.checkedItems[id] = cb.checked;
        cb.closest(".checklist-item").classList.toggle("checked", cb.checked);
        saveState();
        renderHero();
        renderDeedCard();
        renderTimelineList();
      });
    });

    const setBtn = document.getElementById("setCurrentStageFromSheet");
    if (setBtn) {
      setBtn.addEventListener("click", () => {
        closeSheet();
        moveTokenStepByStep(stage.id);
      });
    }
  }

  // 모바일 상단 칩에서 현재 칸 빠르게 이동
  function openStageQuickSwitcher() {
    const buttons = ALL_TILES.map(
      (s) => `
      <button type="button" class="checklist-item" data-pick-stage="${s.id}" style="width:100%;background:${s.id === state.currentStageId ? "#e6f7f5" : "#fff"};border-color:${s.id === state.currentStageId ? "#0f766e" : "#e2e8f0"};">
        <span>${s.icon}</span>
        <strong>${escapeHtml(s.boardTag)}</strong>
        <span style="text-align:left;flex:1;">${escapeHtml(s.boardTitle)} <small style="color:#64748b;">(${escapeHtml(s.timing)})</small></span>
        ${s.id === state.currentStageId ? '<span class="mini-badge">NOW</span>' : ""}
      </button>
    `
    ).join("");

    openSheet(`
      <div class="sheet-header">
        <div>
          <h3 style="margin:0;font-size:16px;font-weight:800;">🎲 보드 위 내 위치 이동</h3>
          <div style="font-size:12px;color:#64748b;margin-top:3px;">원하는 칸을 누르면 서윤 님의 말이 한 칸씩 점프해 이동해요.</div>
        </div>
        <button type="button" class="sheet-close-btn" data-close-sheet>✕</button>
      </div>
      ${buttons}
    `);

    document.querySelectorAll("[data-pick-stage]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeSheet();
        if (state.activeTab !== "timeline") switchTab("timeline");
        moveTokenStepByStep(Number(btn.dataset.pickStage));
      });
    });
  }

  // 수술명 변경 시트
  function openSurgeryPickerSheet() {
    const items = Object.values(PATIENT_PROFILE.surgeries)
      .map(
        (s) => `
        <button type="button" class="checklist-item" data-pick-surgery="${s.id}" style="width:100%;flex-direction:column;align-items:flex-start;gap:4px;background:${s.id === state.surgeryType ? "#eef2ff" : "#fff"};border-color:${s.id === state.surgeryType ? "#4f46e5" : "#e2e8f0"};">
          <strong>${escapeHtml(s.label)}</strong>
          <span style="font-size:11.5px;color:#475569;">${escapeHtml(s.walkMilestone)} — ${escapeHtml(s.note)}</span>
        </button>
      `
      )
      .join("");

    openSheet(`
      <div class="sheet-header">
        <div>
          <h3 style="margin:0;font-size:16px;font-weight:800;">정확한 수술명 반영하기</h3>
          <div style="font-size:12px;color:#64748b;margin-top:3px;">외래에서 확인한 수술명을 선택하면 보행 이정표가 맞춰져요.</div>
        </div>
        <button type="button" class="sheet-close-btn" data-close-sheet>✕</button>
      </div>
      ${items}
    `);

    document.querySelectorAll("[data-pick-surgery]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.surgeryType = btn.dataset.pickSurgery;
        saveState();
        renderAll();
        closeSheet();
        showToast("수술명 기준이 업데이트되었어요");
      });
    });
  }

  // TAB 2: 불안·기록 렌더링
  function renderRecordsTab() {
    const symList = document.getElementById("symptomCheckList");
    symList.innerHTML = RED_FLAG_SYMPTOMS.map((s) => {
      const checked = !!state.selectedSymptoms[s.id];
      return `
        <label class="symptom-item">
          <input type="checkbox" data-sym-id="${s.id}" ${checked ? "checked" : ""} />
          <span>${escapeHtml(s.label)}</span>
        </label>
      `;
    }).join("");

    symList.querySelectorAll("[data-sym-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state.selectedSymptoms[cb.dataset.symId] = cb.checked;
        saveState();
        renderTriageResult();
      });
    });
    renderTriageResult();

    const slider = document.getElementById("painSlider");
    slider.value = state.painScore;
    updatePainGuidance(state.painScore);

    document.getElementById("transparentRecordsList").innerHTML = TRANSPARENT_RECORDS.map(
      (r) => `
      <div class="record-item">
        <div class="record-top">
          <span class="record-name">${escapeHtml(r.name)}</span>
          <span class="mini-badge ${r.statusType === "good" ? "good" : ""}">${escapeHtml(r.status)}</span>
        </div>
        <div class="record-val">${escapeHtml(r.value)}</div>
        <div class="record-desc">${escapeHtml(r.plainDesc)}</div>
      </div>
    `
    ).join("");

    renderQplList();
  }

  function renderTriageResult() {
    const resultEl = document.getElementById("triageResult");
    const checkedUrgent = RED_FLAG_SYMPTOMS.some((s) => s.urgent && state.selectedSymptoms[s.id]);
    const checkedMild = RED_FLAG_SYMPTOMS.some((s) => !s.urgent && state.selectedSymptoms[s.id]);

    if (checkedUrgent) {
      resultEl.className = "triage-result urgent";
      resultEl.innerHTML =
        "⚠️ <strong>즉시 병원·간호 상담이 필요한 신호가 있어요.</strong><br />감염이나 혈전 예방을 위해 참지 말고 수술 병원 외래·병동(또는 야간 응급실)에 지금 상태를 바로 알리세요.";
    } else if (checkedMild) {
      resultEl.className = "triage-result calm";
      resultEl.innerHTML =
        "✅ <strong>회복 중 흔히 나타나는 정상 범위예요.</strong><br />발목 아래에 베개를 받쳐 다리를 높게 올리고, 수건을 감싼 냉찜질을 15~20분 해주세요. 내일 더 심해지면 다시 체크해 봐요.";
    } else {
      resultEl.className = "triage-result calm";
      resultEl.innerHTML =
        "💚 <strong>현재 위험 신호가 없어요.</strong><br />작은 변화가 불안할 때마다 여기서 10초만 체크해 보세요.";
    }
  }

  function updatePainGuidance(score) {
    document.getElementById("painValueBadge").textContent = `통증 ${score} / 10`;
    const el = document.getElementById("painGuidance");
    if (score <= 3) {
      el.textContent = "안정적인 통증 범위예요. 무리한 동작만 피하고 냉찜질과 휴식을 이어가세요.";
    } else if (score <= 6) {
      el.textContent = "참지 마세요! 처방받은 진통제(또는 입원 중 무통주사)를 복용·요청하고 다리를 심장보다 높게 올려 쉬어주세요.";
    } else {
      el.textContent = "통증이 꽤 높은 편이에요. 진통제 복용 후에도 1~2시간 내 가라앉지 않으면 의료진에게 즉시 상담하세요.";
    }
  }

  function renderQplList() {
    const list = document.getElementById("qplList");
    const answeredCount = state.questions.filter((q) => q.answered).length;
    document.getElementById("qplCountBadge").textContent = `${answeredCount}/${state.questions.length} 확인`;

    list.innerHTML = state.questions
      .map(
        (q) => `
        <label class="qpl-item ${q.answered ? "answered" : ""}">
          <input type="checkbox" data-qpl-id="${q.id}" ${q.answered ? "checked" : ""} />
          <span style="flex:1;">${escapeHtml(q.text)}</span>
          <span class="check-tag">${escapeHtml(q.stage)}</span>
        </label>
      `
      )
      .join("");

    list.querySelectorAll("[data-qpl-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const target = state.questions.find((q) => q.id === cb.dataset.qplId);
        if (target) {
          target.answered = cb.checked;
          saveState();
          renderQplList();
        }
      });
    });
  }

  // TAB 3: 3층·돌봄
  function renderCareTab() {
    const list = document.getElementById("microCareList");
    list.innerHTML = MICRO_CARE_TEMPLATES.map(
      (card) => `
      <div class="micro-card">
        <div class="micro-top">
          <span class="micro-target">${escapeHtml(card.target)}</span>
          <span class="micro-badge">${escapeHtml(card.badge)}</span>
        </div>
        <div class="micro-title">${escapeHtml(card.title)}</div>
        <div class="micro-bubble">${escapeHtml(card.message)}</div>
        <button type="button" class="copy-card-btn" data-copy-id="${card.id}">📋 카톡·문자용 문구 복사하기</button>
      </div>
    `
    ).join("");

    list.querySelectorAll("[data-copy-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = MICRO_CARE_TEMPLATES.find((c) => c.id === btn.dataset.copyId);
        if (!card) return;
        copyText(card.message, `'${card.title}' 문구를 복사했어요!`);
      });
    });
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast("문구를 길게 눌러 복사해 주세요");
    }
    document.body.removeChild(ta);
  }

  // TAB 4: 지원·복귀
  function renderSupportTab() {
    document.querySelectorAll("#supportFilterChips .chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.filter === state.supportFilter);
    });

    const filtered = SUPPORT_HUB_ITEMS.filter(
      (item) => state.supportFilter === "all" || item.category === state.supportFilter
    );

    document.getElementById("supportList").innerHTML = filtered
      .map(
        (item) => `
        <div class="support-card">
          <div class="support-tag-row">
            <span class="support-cat">${escapeHtml(item.category)}</span>
            <span class="support-subtag">${escapeHtml(item.tag)}</span>
          </div>
          <div class="support-title">${escapeHtml(item.title)}</div>
          <div class="support-who">${escapeHtml(item.who)}</div>
          <div class="support-action">👉 ${escapeHtml(item.action)}</div>
        </div>
      `
      )
      .join("");
  }

  function openPracticumSummarySheet() {
    const stage = getCurrentStage();
    const surgery = PATIENT_PROFILE.surgeries[state.surgeryType];
    const summaryText = `[교원실습 안전 협의용 회복 요약서]
- 학생: 김서윤 (체육교육과 4학년)
- 상태: 무릎 인대 수술 (${surgery.label}) · 현재 ${stage.title}
- 보행/활동 현황: ${stage.mobilityStatus}
- 요청 사항: 이론·참관·구두 지도 중심 실습 참여, 30~40분마다 착석 휴식, 점프·급회전 시범 동작은 학생 시범 활용 협의 부탁드립니다.`;

    openSheet(`
      <div class="sheet-header">
        <div>
          <span class="mini-badge">학과 · 실습 지도교수 공유용</span>
          <h3 style="margin:6px 0 2px;font-size:16px;font-weight:800;">교원실습 회복 요약서</h3>
        </div>
        <button type="button" class="sheet-close-btn" data-close-sheet>✕</button>
      </div>
      <div class="record-item" style="white-space:pre-line;font-size:12px;line-height:1.6;color:#1e293b;">${escapeHtml(summaryText)}</div>
      <p style="font-size:11.5px;color:#64748b;line-height:1.5;margin:10px 0 0;">
        * 실제 일정 조정 시 병원 진단서(또는 소견서)와 함께 학과 사무실·교직과정부에 제출하면 원활히 협의할 수 있어요.
      </p>
      <button type="button" class="sheet-cta-btn" id="copySummaryBtn">📋 요약서 문구 복사하기</button>
    `);

    document.getElementById("copySummaryBtn").addEventListener("click", () => {
      copyText(summaryText, "교원실습 회복 요약서를 복사했어요!");
    });
  }

  // 탭 전환
  function switchTab(tabName) {
    state.activeTab = tabName;
    saveState();

    document.querySelectorAll(".tab-view").forEach((view) => {
      view.classList.toggle("active", view.dataset.tab === tabName);
    });
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.target === tabName);
    });
    document.getElementById("appScroll").scrollTop = 0;

    // 타임라인 탭 복귀 시 보드 말 좌표 재정렬
    if (tabName === "timeline" && state.viewMode === "board") {
      requestAnimationFrame(() => positionTokenOnTile(state.currentStageId, false));
    }
  }

  function renderAll() {
    renderDemoControls();
    renderHero();
    renderQuickAnxieties();
    renderBoardArea();
    renderRecordsTab();
    renderCareTab();
    renderSupportTab();
    switchTab(state.activeTab);
    requestAnimationFrame(() => positionTokenOnTile(state.currentStageId, false));
  }

  // 이벤트 바인딩
  function bindEvents() {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.target));
    });

    document.getElementById("viewBoardBtn").addEventListener("click", () => setViewMode("board"));
    document.getElementById("viewListBtn").addEventListener("click", () => setViewMode("list"));

    document.getElementById("prevTileBtn").addEventListener("click", () => {
      if (state.currentStageId > 1) {
        moveTokenStepByStep(state.currentStageId - 1);
      }
    });

    document.getElementById("nextTileBtn").addEventListener("click", () => {
      if (state.currentStageId >= ALL_TILES.length) {
        state.currentStageId = 1;
        state.focusedTileId = 1;
        saveState();
        renderAll();
        showToast("START · 1단계 칸으로 돌아왔어요");
      } else {
        moveTokenStepByStep(state.currentStageId + 1);
      }
    });

    document.getElementById("sheetBackdrop").addEventListener("click", closeSheet);
    document.getElementById("headerStagePill").addEventListener("click", openStageQuickSwitcher);
    document.getElementById("openSurgeryPickerBtn").addEventListener("click", openSurgeryPickerSheet);
    document.getElementById("openPracticumSummaryBtn").addEventListener("click", openPracticumSummarySheet);

    document.getElementById("painSlider").addEventListener("input", (e) => {
      state.painScore = Number(e.target.value);
      saveState();
      updatePainGuidance(state.painScore);
    });

    document.getElementById("qplForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("qplInput");
      const val = input.value.trim();
      if (!val) return;
      state.questions.push({
        id: "q-" + Date.now(),
        text: val,
        stage: `${Math.min(state.currentStageId, 7)}단계`,
        answered: false
      });
      input.value = "";
      saveState();
      renderQplList();
      showToast("외래 질문 리스트에 추가되었어요");
    });

    document.querySelectorAll("#supportFilterChips .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.supportFilter = chip.dataset.filter;
        saveState();
        renderSupportTab();
      });
    });

    const shell = document.getElementById("workspaceShell");
    const exitBtn = document.getElementById("exitFullscreenBtn");
    document.getElementById("toggleFrameBtn").addEventListener("click", () => {
      shell.classList.add("mobile-only");
      exitBtn.hidden = false;
      requestAnimationFrame(() => positionTokenOnTile(state.currentStageId, false));
    });
    exitBtn.addEventListener("click", () => {
      shell.classList.remove("mobile-only");
      exitBtn.hidden = true;
      requestAnimationFrame(() => positionTokenOnTile(state.currentStageId, false));
    });

    document.getElementById("resetDemoBtn").addEventListener("click", () => {
      clearTimeout(hopTimer);
      isHopping = false;
      state = cloneObj(defaultState);
      saveState();
      renderAll();
      showToast("보드를 START(1단계)로 초기화했어요");
    });

    window.addEventListener("resize", () => {
      if (state.activeTab === "timeline" && state.viewMode === "board") {
        positionTokenOnTile(state.currentStageId, false);
      }
    });
  }

  // 시작
  updateClock();
  setInterval(updateClock, 30000);
  bindEvents();
  renderAll();
})();
