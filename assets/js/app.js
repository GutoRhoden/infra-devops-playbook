(function () {
  const DATA = window.PLAYBOOK_DATA;

  // Tree & DevOps state
  let selectedMasterId = DATA.layers[0].id;
  let expandedLayers = new Set(DATA.layers.map((l) => l.id));
  let selectedDevOpsId = DATA.devopsStages[0].id;

  // Troubleshooting Decision Tree state
  let tsScenarioKey = "internet";
  let tsHistory = [];
  let tsCurrentId = DATA.tsScenarios.internet.start;

  // Exam Simulator state
  let examArea = "Todas";
  let examLevel = "Todos";
  let examRandomSubset = null; // Array of question IDs when random-10 is active
  let examAnswers = {}; // { [questionId]: selectedOptionIndex }
  let timerSeconds = 0;
  let timerInterval = null;

  // War Room Terminal Simulator state
  let activeTermIdx = 0;
  let termAttempts = {}; // { [challengeId]: choiceIndex }

  // Cheat Sheet state
  let cheatCategory = "Todos";

  // Theme initialization
  const savedTheme = localStorage.getItem("playbook-theme") || "dark";
  if (savedTheme === "light") {
    document.documentElement.setAttribute("data-theme", "light");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function findMasterNode(id) {
    for (const layer of DATA.layers) {
      if (layer.id === id) return { node: layer, parent: null, color: layer.color };
      for (const child of layer.children) {
        if (child.id === id) return { node: child, parent: layer, color: layer.color };
      }
    }
    return { node: DATA.layers[0], parent: null, color: DATA.layers[0].color };
  }

  function buildDetailHTML(item, color, parentTitle) {
    const cmds = (item.commands || [])
      .map((c) => `<span class="code-chip">${escapeHtml(c)}</span>`)
      .join("");

    const subs = (item.subItems || [])
      .map((s) => `<span class="tag-pill">${escapeHtml(s)}</span>`)
      .join("");

    const checks = (item.checklist || [])
      .map((ck) => `<li>${escapeHtml(ck)}</li>`)
      .join("");

    return `
      <div class="detail-box">
        <div style="padding-bottom: 10px; border-bottom: 1px solid var(--border);">
          <div class="eyebrow">
            <span class="dot" style="background: ${color};"></span>
            ${escapeHtml(item.tag || item.step || "DETALHE")}
            ${parentTitle ? `• ${escapeHtml(parentTitle)}` : ""}
          </div>
          <h3 style="margin-top: 6px; font-size: 1.05rem;">${escapeHtml(item.title)}</h3>
          ${item.tools ? `<div class="subtitle" style="margin-top: 2px;">${escapeHtml(item.tools)}</div>` : ""}
        </div>

        <p style="margin: 0;">${escapeHtml(item.summary)}</p>

        ${
          subs
            ? `<div>
                <div class="meta-label">Componentes &amp; Protocolos (3º Nível):</div>
                <div class="chips-wrap">${subs}</div>
              </div>`
            : ""
        }

        ${
          item.comesFrom
            ? `<div class="meta-box">
                <div class="meta-label">De onde começa / Pré-requisito:</div>
                <div>${escapeHtml(item.comesFrom)}</div>
              </div>`
            : ""
        }

        ${
          item.leadsTo || item.pulls
            ? `<div class="meta-box">
                <div class="meta-label" style="color: var(--primary);">O que puxa / Para onde vai:</div>
                <div>${escapeHtml(item.leadsTo || item.pulls)}</div>
              </div>`
            : ""
        }

        ${
          checks
            ? `<div class="meta-box">
                <div class="meta-label" style="color: var(--success);">Checklist de Diagnóstico &amp; Operação:</div>
                <ul class="checklist-list">${checks}</ul>
              </div>`
            : ""
        }

        <div class="alert-warn">
          <strong style="color: var(--warning); display: block; margin-bottom: 3px;">O que cai na prova / Dica do Professor</strong>
          <span>${escapeHtml(item.examTip)}</span>
        </div>

        <div class="alert-err">
          <strong style="color: var(--danger); display: block; margin-bottom: 3px;">Se quebrar aqui, qual sintoma aparece?</strong>
          <span>${escapeHtml(item.failureSymptom)}</span>
        </div>

        ${
          cmds
            ? `<div>
                <div class="meta-label" style="margin-bottom: 6px;">Comandos &amp; Ferramentas-chave</div>
                <div class="chips-wrap">${cmds}</div>
              </div>`
            : ""
        }
      </div>
    `;
  }

  // =========================================================================
  // TAB 1: MASTER TREE (8 LAYERS, 3 LEVELS)
  // =========================================================================
  function renderMasterChain() {
    const el = document.getElementById("master-chain");
    el.innerHTML = DATA.layers
      .map((layer, idx) => {
        const active =
          selectedMasterId === layer.id || layer.children.some((c) => c.id === selectedMasterId);
        return `
          <button type="button" data-select-master="${layer.id}" class="btn ${active ? "btn-primary" : ""}">
            <span class="dot" style="background: ${active ? "#fff" : layer.color};"></span>
            ${layer.step}. ${escapeHtml(layer.tag)}
          </button>
          ${idx < DATA.layers.length - 1 ? `<span style="color: var(--muted); font-weight: 700;">→</span>` : ""}
        `;
      })
      .join("");
  }

  function renderMasterTree() {
    const container = document.getElementById("master-tree-container");
    const q = (document.getElementById("tree-search").value || "").trim().toLowerCase();

    const html = DATA.layers
      .map((layer, idx) => {
        const matchesLayer = !q || JSON.stringify(layer).toLowerCase().includes(q);
        if (!matchesLayer) return "";

        const children = layer.children.filter(
          (c) =>
            !q ||
            JSON.stringify(c).toLowerCase().includes(q) ||
            layer.title.toLowerCase().includes(q)
        );
        const expanded = q ? true : expandedLayers.has(layer.id);
        const active = selectedMasterId === layer.id;

        return `
          <div class="tree-layer">
            <div class="layer-row">
              <button type="button" class="toggle-box" data-toggle-layer="${layer.id}" aria-label="Expandir ou recolher camada">
                ${expanded ? "−" : "+"}
              </button>
              <button type="button" class="node-card ${active ? "active" : ""}" data-select-master="${layer.id}">
                <div class="header-top">
                  <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                    <span class="level-badge" style="background: rgba(59, 130, 246, 0.16); color: ${layer.color};">
                      CAMADA ${layer.step}
                    </span>
                    <strong>${escapeHtml(layer.title)}</strong>
                  </div>
                  <span class="subtitle">${escapeHtml(layer.short)}</span>
                </div>
                <div class="subtitle" style="margin-top: 6px;">
                  <strong style="color: ${layer.color};">Puxa →</strong> ${escapeHtml(layer.leadsTo)}
                </div>
              </button>
            </div>

            ${
              expanded
                ? `<div class="tree-children">
                    ${children
                      .map((child) => {
                        const cActive = selectedMasterId === child.id;
                        const subLeaves = (child.subItems || [])
                          .map((s) => `<span class="subleaf-chip">${escapeHtml(s)}</span>`)
                          .join("");
                        return `
                          <div class="tree-branch">
                            <button type="button" class="node-card ${cActive ? "active" : ""}" data-select-master="${child.id}">
                              <div class="header-top">
                                <strong>${escapeHtml(child.title)}</strong>
                                <span class="tag-pill">${escapeHtml(child.tag)}</span>
                              </div>
                              <div class="subtitle" style="margin-top: 4px;">
                                <strong style="color: ${layer.color};">Vai para:</strong> ${escapeHtml(child.leadsTo)}
                              </div>
                              ${subLeaves ? `<div class="subleaf-wrap">${subLeaves}</div>` : ""}
                            </button>
                          </div>
                        `;
                      })
                      .join("")}
                  </div>`
                : ""
            }

            ${idx < DATA.layers.length - 1 ? `<div class="flow-caption">↓ sustenta a Camada ${idx + 2}</div>` : ""}
          </div>
        `;
      })
      .join("");

    container.innerHTML =
      html || `<p class="subtitle">Nenhum nó encontrado para "${escapeHtml(q)}".</p>`;
    renderMasterChain();
    renderMasterDetail(false);
  }

  function renderMasterDetail(openMobile) {
    const { node, parent, color } = findMasterNode(selectedMasterId);
    const html = buildDetailHTML(node, color, parent ? parent.title : null);
    document.getElementById("desktop-detail").innerHTML = html;
    if (openMobile && window.innerWidth < 1024) {
      openMobileModal(html);
    }
  }

  // =========================================================================
  // TAB 2: DEVOPS PIPELINE
  // =========================================================================
  function renderDevOps() {
    const list = document.getElementById("devops-pipeline-list");
    list.innerHTML = DATA.devopsStages
      .map((stage, idx) => {
        const active = selectedDevOpsId === stage.id;
        const subLeaves = (stage.subItems || [])
          .map((s) => `<span class="subleaf-chip">${escapeHtml(s)}</span>`)
          .join("");
        return `
          <button type="button" class="node-card ${active ? "active" : ""}" data-select-devops="${stage.id}">
            <div class="header-top">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span class="level-badge" style="background: rgba(59, 130, 246, 0.16); color: ${stage.color};">
                  ${escapeHtml(stage.step)}
                </span>
                <strong>${escapeHtml(stage.title)}</strong>
              </div>
              <span class="subtitle">${escapeHtml(stage.tools)}</span>
            </div>
            <div class="subtitle" style="margin-top: 6px;">
              <strong style="color: ${stage.color};">O que puxa →</strong> ${escapeHtml(stage.pulls)}
            </div>
            ${subLeaves ? `<div class="subleaf-wrap">${subLeaves}</div>` : ""}
          </button>
          <div class="subtitle" style="text-align: center;">
            ${
              idx < DATA.devopsStages.length - 1
                ? "↓ dispara automaticamente"
                : "↺ feedback contínuo retorna para a Etapa 1 (Git)"
            }
          </div>
        `;
      })
      .join("");
    renderDevOpsDetail(false);
  }

  function renderDevOpsDetail(openMobile) {
    const stage = DATA.devopsStages.find((s) => s.id === selectedDevOpsId) || DATA.devopsStages[0];
    const html = buildDetailHTML(stage, stage.color, "Esteira DevOps");
    document.getElementById("devops-desktop-detail").innerHTML = html;
    if (openMobile && window.innerWidth < 1024) {
      openMobileModal(html);
    }
  }

  // =========================================================================
  // TAB 3: TROUBLESHOOTING DECISION TREES (8 SCENARIOS)
  // =========================================================================
  function renderTroubleshooting() {
    const scenario = DATA.tsScenarios[tsScenarioKey];
    document.getElementById("ts-scenario-pills").innerHTML = Object.entries(DATA.tsScenarios)
      .map(
        ([key, sc]) => `
        <button type="button" class="btn pill-btn" data-ts-scenario="${key}" aria-pressed="${key === tsScenarioKey}">
          ${escapeHtml(sc.name)}
        </button>
      `
      )
      .join("");

    const bc = document.getElementById("ts-breadcrumbs");
    if (tsHistory.length === 0) {
      bc.innerHTML = `<span class="subtitle">Cenário ativo (${escapeHtml(scenario.category || "Diagnóstico")}): <strong>${escapeHtml(scenario.name)}</strong></span>`;
    } else {
      bc.innerHTML =
        tsHistory
          .map((h) => {
            const n = scenario.nodes[h.nodeId];
            return `<span class="tag-pill">${escapeHtml(n.layer.split("•")[0].trim())}: <strong>${h.answer}</strong></span>`;
          })
          .join("") + `<span class="tag-pill" style="border-color: var(--primary); color: var(--primary);">Etapa atual</span>`;
    }

    const node = scenario.nodes[tsCurrentId];
    const card = document.getElementById("ts-current-card");

    if (node.done) {
      const cls = node.severity === "err" ? "alert-err" : node.severity === "warn" ? "alert-warn" : "alert-ok";
      card.innerHTML = `
        <div class="${cls}">
          <div class="meta-label">Causa Raiz / Ação Isolada</div>
          <h3 style="margin: 4px 0 10px; font-size: 1.05rem;">${escapeHtml(node.title)}</h3>
          <p style="margin: 0 0 8px;"><strong>Diagnóstico técnico:</strong> ${escapeHtml(node.cause)}</p>
          <p style="margin: 0 0 14px;"><strong>Como agir e responder na prova:</strong> ${escapeHtml(node.action)}</p>
          <div class="btn-row">
            <button type="button" id="ts-back" class="btn">← Voltar 1 passo</button>
            <button type="button" id="ts-restart-inline" class="btn btn-primary">Testar outro caminho</button>
          </div>
        </div>
      `;
    } else {
      card.innerHTML = `
        <div class="meta-box" style="padding: 16px;">
          <div class="meta-label" style="color: var(--primary);">${escapeHtml(node.layer)}</div>
          <h3 style="margin: 6px 0 12px; font-size: 1.05rem;">${escapeHtml(node.question)}</h3>
          <div style="margin-bottom: 14px;">
            <span class="subtitle">Comando / Verificação: </span>
            <span class="code-chip">${escapeHtml(node.command)}</span>
          </div>
          <div class="btn-row">
            <button type="button" data-ts-answer="yes" class="btn btn-success">SIM → Avançar camada</button>
            <button type="button" data-ts-answer="no" class="btn btn-danger">NÃO → Isolar falha aqui</button>
            ${tsHistory.length > 0 ? `<button type="button" id="ts-back" class="btn">← Voltar</button>` : ""}
          </div>
        </div>
      `;
    }

    const stepIdx = tsHistory.length;
    document.getElementById("ts-map-list").innerHTML = scenario.order
      .map((txt, idx) => {
        const isCurrent = !node.done && idx === stepIdx;
        return `
          <div class="meta-box" style="border-color: ${isCurrent ? "var(--primary)" : "var(--border)"};">
            <strong style="color: ${isCurrent ? "var(--primary)" : "var(--text)"};">${escapeHtml(txt)}</strong>
          </div>
        `;
      })
      .join("");
  }

  // =========================================================================
  // TAB 4: FULL EXAM SIMULATOR
  // =========================================================================
  function getFilteredQuestions() {
    let list = DATA.examQuestions || [];
    if (examRandomSubset) {
      return examRandomSubset
        .map((id) => list.find((q) => q.id === id))
        .filter(Boolean);
    }
    return list.filter((q) => {
      const areaOk = examArea === "Todas" || q.area === examArea;
      const lvlOk = examLevel === "Todos" || q.level === examLevel;
      return areaOk && lvlOk;
    });
  }

  function renderExam() {
    const questions = getFilteredQuestions();
    let answeredCount = 0;
    let correctCount = 0;

    questions.forEach((q) => {
      if (examAnswers[q.id] !== undefined) {
        answeredCount++;
        if (examAnswers[q.id] === q.correct) correctCount++;
      }
    });

    const pct = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    document.getElementById("stat-total").textContent = String(questions.length);
    document.getElementById("stat-answered").textContent = `${answeredCount} / ${questions.length}`;
    document.getElementById("stat-score").textContent = `${correctCount} (${pct}%)`;

    const letters = ["A", "B", "C", "D"];
    const container = document.getElementById("exam-questions-list");

    if (questions.length === 0) {
      container.innerHTML = `<div class="card"><p class="subtitle">Nenhuma questão encontrada para a combinação selecionada. Altere os filtros acima.</p></div>`;
      return;
    }

    container.innerHTML = questions
      .map((q, idx) => {
        const chosen = examAnswers[q.id];
        const isAnswered = chosen !== undefined;

        const optsHtml = q.options
          .map((optText, optIdx) => {
            let cls = "quiz-option";
            if (isAnswered) {
              if (optIdx === q.correct) cls += " correct";
              else if (optIdx === chosen && chosen !== q.correct) cls += " wrong";
            }
            return `
              <button type="button" class="${cls}" data-exam-q="${q.id}" data-exam-opt="${optIdx}" ${isAnswered ? "disabled" : ""}>
                <span class="opt-letter">${letters[optIdx]}</span>
                <span>${escapeHtml(optText)}</span>
              </button>
            `;
          })
          .join("");

        return `
          <article class="card" style="display: flex; flex-direction: column; gap: 12px;">
            <div class="header-top">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span class="level-badge" style="background: rgba(59, 130, 246, 0.16); color: var(--primary);">
                  Questão ${idx + 1} (${escapeHtml(q.id)})
                </span>
                <span class="tag-pill">${escapeHtml(q.area)}</span>
                <span class="tag-pill">${escapeHtml(q.level)}</span>
              </div>
              ${
                isAnswered
                  ? `<span class="level-badge" style="background: ${chosen === q.correct ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)"}; color: ${chosen === q.correct ? "var(--success)" : "var(--danger)"};">
                      ${chosen === q.correct ? "✓ Acertou" : `✗ Gabarito: ${letters[q.correct]}`}
                    </span>`
                  : ""
              }
            </div>

            <p class="subtitle" style="color: var(--text); margin: 0;"><strong>Cenário:</strong> ${escapeHtml(q.scenario)}</p>

            ${
              q.snippet
                ? `<div class="terminal-box">${escapeHtml(q.snippet)}</div>`
                : ""
            }

            <h3 style="font-size: 1rem;">${escapeHtml(q.question)}</h3>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${optsHtml}
            </div>

            ${
              isAnswered
                ? `<div class="${chosen === q.correct ? "alert-ok" : "alert-warn"}">
                    <strong style="display: block; margin-bottom: 4px;">Comentário do Professor (Alternativa ${letters[q.correct]}):</strong>
                    <span>${escapeHtml(q.explanation)}</span>
                  </div>`
                : ""
            }
          </article>
        `;
      })
      .join("");
  }

  function updateTimerDisplay() {
    const mins = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
    const secs = String(timerSeconds % 60).padStart(2, "0");
    document.getElementById("stat-timer").textContent = `${mins}:${secs}`;
  }

  function toggleTimer() {
    const btn = document.getElementById("btn-timer-toggle");
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
      btn.textContent = "Retomar";
    } else {
      timerInterval = setInterval(() => {
        timerSeconds++;
        updateTimerDisplay();
      }, 1000);
      btn.textContent = "Pausar";
    }
  }

  // =========================================================================
  // TAB 5: WAR ROOM TERMINAL SIMULATOR
  // =========================================================================
  function renderTerminalLab() {
    const challenges = DATA.terminalChallenges || [];
    const solvedCount = challenges.filter(
      (c) => termAttempts[c.id] !== undefined && c.choices[termAttempts[c.id]].ok
    ).length;

    document.getElementById("term-score-badge").textContent =
      `Missões resolvidas: ${solvedCount} / ${challenges.length}`;

    document.getElementById("term-mission-pills").innerHTML = challenges
      .map((ch, i) => {
        const att = termAttempts[ch.id];
        const ok = att !== undefined && ch.choices[att].ok;
        const prefix = ok ? "✓ " : "";
        return `
          <button type="button" class="btn pill-btn" data-term-idx="${i}" aria-pressed="${i === activeTermIdx}">
            ${prefix}M0${i + 1}: ${escapeHtml(ch.badge)}
          </button>
        `;
      })
      .join("");

    const cur = challenges[activeTermIdx] || challenges[0];
    const pickedIdx = termAttempts[cur.id];
    const pickedChoice = pickedIdx !== undefined ? cur.choices[pickedIdx] : null;

    document.getElementById("term-stage").innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div class="header-top">
          <div>
            <span class="eyebrow" style="color: var(--primary);">${escapeHtml(cur.badge)}</span>
            <h3 style="margin-top: 4px; font-size: 1.08rem;">${escapeHtml(cur.title)}</h3>
          </div>
          ${
            activeTermIdx < challenges.length - 1
              ? `<button type="button" id="btn-next-mission" class="btn">Próxima Missão →</button>`
              : ""
          }
        </div>

        <p style="margin: 0;"><strong>Chamado aberto:</strong> ${escapeHtml(cur.ticket)}</p>

        <div class="terminal-box">
          <div class="terminal-header">
            <span class="term-dot" style="background: #ef4444;"></span>
            <span class="term-dot" style="background: #f59e0b;"></span>
            <span class="term-dot" style="background: #10b981;"></span>
            <span>war-room-shell — incidente ativo</span>
          </div>${escapeHtml(cur.terminalPrompt)}</div>

        <div>
          <div class="meta-label" style="margin-bottom: 8px;">Escolha o comando exato para executar no terminal:</div>
          <div class="cards-lessons">
            ${cur.choices
              .map((choice, cIdx) => {
                let cls = "quiz-option";
                if (pickedIdx === cIdx) {
                  cls += choice.ok ? " correct" : " wrong";
                }
                return `
                  <button type="button" class="${cls}" data-term-run="${cIdx}">
                    <span class="code-chip" style="margin: 0;">$ ${escapeHtml(choice.cmd)}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>

        ${
          pickedChoice
            ? `<div class="${pickedChoice.ok ? "alert-ok" : "alert-err"}">
                <strong style="display: block; margin-bottom: 6px;">
                  ${pickedChoice.ok ? "✓ Incidente Resolvido com Sucesso!" : "✗ Comando Inadequado ou Perigoso — Tente Outro:"}
                </strong>
                <div class="terminal-box" style="margin-top: 6px;">${escapeHtml(pickedChoice.out)}</div>
              </div>`
            : ""
        }
      </div>
    `;
  }

  // =========================================================================
  // TAB 6 & 7: CHEAT SHEET & LESSONS
  // =========================================================================
  function renderCheatSheet() {
    const cats = [
      "Todos",
      "Redes",
      "Portas",
      "Sub-redes & HTTP",
      "Linux",
      "Windows & AD",
      "Docker & K8s",
      "Git & IaC"
    ];
    document.getElementById("cheat-category-pills").innerHTML = cats
      .map(
        (c) => `
        <button type="button" class="btn pill-btn" data-cheat-cat="${c}" aria-pressed="${c === cheatCategory}">
          ${escapeHtml(c)}
        </button>
      `
      )
      .join("");

    const q = (document.getElementById("cheat-search").value || "").trim().toLowerCase();
    const list = DATA.cheatsheet.filter((item) => {
      const catOk = cheatCategory === "Todos" || item.cat === cheatCategory;
      const qOk =
        !q ||
        item.cmd.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.cat.toLowerCase().includes(q);
      return catOk && qOk;
    });

    document.getElementById("cheat-grid").innerHTML =
      list
        .map(
          (item) => `
          <div class="card">
            <div class="header-top" style="margin-bottom: 8px;">
              <span class="code-chip">${escapeHtml(item.cmd)}</span>
              <span class="tag-pill">${escapeHtml(item.cat)}</span>
            </div>
            <p class="subtitle">${escapeHtml(item.desc)}</p>
          </div>
        `
        )
        .join("") || `<p class="subtitle">Nenhum item encontrado.</p>`;
  }

  function renderLessons() {
    document.getElementById("lessons-grid").innerHTML = DATA.lessons
      .map(
        (l) => `
        <div class="card" style="display: flex; flex-direction: column; justify-content: space-between; gap: 12px;">
          <div>
            <div class="eyebrow" style="color: var(--primary);">${escapeHtml(l.num)}</div>
            <h3 style="margin: 6px 0;">${escapeHtml(l.title)}</h3>
            <p class="subtitle">${escapeHtml(l.desc)}</p>
          </div>
          <div>
            <div class="chips-wrap" style="margin-bottom: 10px;">
              ${l.topics.map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`).join("")}
            </div>
            <a class="btn" href="${escapeHtml(l.file)}" target="_blank" rel="noopener">
              Abrir aula (${escapeHtml(l.file)})
            </a>
          </div>
        </div>
      `
      )
      .join("");
  }

  function openMobileModal(html) {
    document.getElementById("mobile-detail-body").innerHTML = html;
    document.getElementById("mobile-modal").classList.remove("hidden");
  }

  function closeMobileModal() {
    document.getElementById("mobile-modal").classList.add("hidden");
  }

  function switchTab(tab) {
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.setAttribute("aria-selected", btn.dataset.tab === tab ? "true" : "false");
    });
    ["master", "devops", "troubleshoot", "exam", "terminal", "cheatsheet", "lessons"].forEach((id) => {
      document.getElementById(`panel-${id}`).classList.toggle("hidden", id !== tab);
    });
    const isMaster = tab === "master";
    document.getElementById("btn-expand-all").classList.toggle("hidden", !isMaster);
    document.getElementById("btn-collapse-all").classList.toggle("hidden", !isMaster);
  }

  // =========================================================================
  // GLOBAL EVENT DELEGATION
  // =========================================================================
  document.addEventListener("click", (e) => {
    const tabBtn = e.target.closest("[data-tab]");
    if (tabBtn) {
      switchTab(tabBtn.dataset.tab);
      return;
    }

    if (e.target.closest("#btn-theme")) {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      if (isLight) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("playbook-theme", "dark");
      } else {
        document.documentElement.setAttribute("data-theme", "light");
        localStorage.setItem("playbook-theme", "light");
      }
      return;
    }

    const toggleBtn = e.target.closest("[data-toggle-layer]");
    if (toggleBtn) {
      const id = toggleBtn.dataset.toggleLayer;
      if (expandedLayers.has(id)) expandedLayers.delete(id);
      else expandedLayers.add(id);
      renderMasterTree();
      return;
    }

    const masterBtn = e.target.closest("[data-select-master]");
    if (masterBtn) {
      selectedMasterId = masterBtn.dataset.selectMaster;
      const found = findMasterNode(selectedMasterId);
      if (!found.parent) expandedLayers.add(found.node.id);
      renderMasterTree();
      renderMasterDetail(true);
      return;
    }

    const devopsBtn = e.target.closest("[data-select-devops]");
    if (devopsBtn) {
      selectedDevOpsId = devopsBtn.dataset.selectDevops;
      renderDevOps();
      renderDevOpsDetail(true);
      return;
    }

    const scBtn = e.target.closest("[data-ts-scenario]");
    if (scBtn) {
      tsScenarioKey = scBtn.dataset.tsScenario;
      tsHistory = [];
      tsCurrentId = DATA.tsScenarios[tsScenarioKey].start;
      renderTroubleshooting();
      return;
    }

    const ansBtn = e.target.closest("[data-ts-answer]");
    if (ansBtn) {
      const sc = DATA.tsScenarios[tsScenarioKey];
      const cur = sc.nodes[tsCurrentId];
      const yes = ansBtn.dataset.tsAnswer === "yes";
      tsHistory.push({ nodeId: tsCurrentId, answer: yes ? "Sim" : "Não" });
      tsCurrentId = yes ? cur.yes : cur.no;
      renderTroubleshooting();
      return;
    }

    if (e.target.closest("#ts-back")) {
      const prev = tsHistory.pop();
      if (prev) tsCurrentId = prev.nodeId;
      renderTroubleshooting();
      return;
    }

    if (e.target.closest("#ts-restart-inline") || e.target.closest("#btn-reset-ts")) {
      tsHistory = [];
      tsCurrentId = DATA.tsScenarios[tsScenarioKey].start;
      renderTroubleshooting();
      return;
    }

    // Exam option click
    const examOpt = e.target.closest("[data-exam-q]");
    if (examOpt) {
      const qId = examOpt.dataset.examQ;
      const optIdx = Number(examOpt.dataset.examOpt);
      if (examAnswers[qId] === undefined) {
        examAnswers[qId] = optIdx;
        renderExam();
      }
      return;
    }

    if (e.target.closest("#btn-exam-random10")) {
      const pool = [...DATA.examQuestions];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      examRandomSubset = pool.slice(0, 10).map((q) => q.id);
      examAnswers = {};
      timerSeconds = 0;
      updateTimerDisplay();
      if (!timerInterval) toggleTimer();
      renderExam();
      return;
    }

    if (e.target.closest("#btn-exam-reset")) {
      examRandomSubset = null;
      examAnswers = {};
      if (timerInterval) toggleTimer();
      timerSeconds = 0;
      updateTimerDisplay();
      document.getElementById("btn-timer-toggle").textContent = "Iniciar";
      renderExam();
      return;
    }

    if (e.target.closest("#btn-timer-toggle")) {
      toggleTimer();
      return;
    }

    // Terminal simulator events
    const termPill = e.target.closest("[data-term-idx]");
    if (termPill) {
      activeTermIdx = Number(termPill.dataset.termIdx);
      renderTerminalLab();
      return;
    }

    const termRun = e.target.closest("[data-term-run]");
    if (termRun) {
      const cur = DATA.terminalChallenges[activeTermIdx];
      termAttempts[cur.id] = Number(termRun.dataset.termRun);
      renderTerminalLab();
      return;
    }

    if (e.target.closest("#btn-next-mission")) {
      activeTermIdx = (activeTermIdx + 1) % DATA.terminalChallenges.length;
      renderTerminalLab();
      return;
    }

    if (e.target.closest("#btn-term-reset")) {
      termAttempts = {};
      activeTermIdx = 0;
      renderTerminalLab();
      return;
    }

    const cheatBtn = e.target.closest("[data-cheat-cat]");
    if (cheatBtn) {
      cheatCategory = cheatBtn.dataset.cheatCat;
      renderCheatSheet();
      return;
    }

    if (e.target.closest("#btn-expand-all")) {
      expandedLayers = new Set(DATA.layers.map((l) => l.id));
      renderMasterTree();
      return;
    }

    if (e.target.closest("#btn-collapse-all")) {
      expandedLayers = new Set();
      renderMasterTree();
      return;
    }

    if (e.target.closest("#btn-close-modal") || e.target.id === "mobile-modal") {
      closeMobileModal();
    }
  });

  document.getElementById("tree-search").addEventListener("input", renderMasterTree);
  document.getElementById("cheat-search").addEventListener("input", renderCheatSheet);

  document.getElementById("exam-area-filter").addEventListener("change", (e) => {
    examArea = e.target.value;
    examRandomSubset = null;
    renderExam();
  });

  document.getElementById("exam-level-filter").addEventListener("change", (e) => {
    examLevel = e.target.value;
    examRandomSubset = null;
    renderExam();
  });

  // Initial render
  renderMasterTree();
  renderDevOps();
  renderTroubleshooting();
  renderExam();
  renderTerminalLab();
  renderCheatSheet();
  renderLessons();
})();
