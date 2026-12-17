(function () {
  const DATA = window.PLAYBOOK_DATA;

  let selectedMasterId = DATA.layers[0].id;
  let expandedLayers = new Set(DATA.layers.map((l) => l.id));
  let selectedDevOpsId = DATA.devopsStages[0].id;
  let tsScenarioKey = "internet";
  let tsHistory = [];
  let tsCurrentId = DATA.tsScenarios.internet.start;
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
          item.comesFrom
            ? `<div class="meta-box">
                <div class="meta-label">De onde começa / Depende de:</div>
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
          (c) => !q || JSON.stringify(c).toLowerCase().includes(q) || layer.title.toLowerCase().includes(q)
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
                      NÍVEL ${layer.step}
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
                            </button>
                          </div>
                        `;
                      })
                      .join("")}
                  </div>`
                : ""
            }

            ${idx < DATA.layers.length - 1 ? `<div class="flow-caption">↓ sustenta a próxima camada</div>` : ""}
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

  function renderDevOps() {
    const list = document.getElementById("devops-pipeline-list");
    list.innerHTML = DATA.devopsStages
      .map((stage, idx) => {
        const active = selectedDevOpsId === stage.id;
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
      bc.innerHTML = `<span class="subtitle">Início do diagnóstico: <strong>${escapeHtml(scenario.name)}</strong></span>`;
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
          <div class="meta-label">Diagnóstico Concluído</div>
          <h3 style="margin: 4px 0 10px; font-size: 1.05rem;">${escapeHtml(node.title)}</h3>
          <p style="margin: 0 0 8px;"><strong>Causa provável:</strong> ${escapeHtml(node.cause)}</p>
          <p style="margin: 0 0 14px;"><strong>Como responder/agir:</strong> ${escapeHtml(node.action)}</p>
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
            <span class="subtitle">Verificação recomendada: </span>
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

  function renderCheatSheet() {
    const cats = ["Todos", "Redes", "Portas", "Linux", "Windows", "DevOps"];
    document.getElementById("cheat-category-pills").innerHTML = cats
      .map(
        (c) => `
        <button type="button" class="btn pill-btn" data-cheat-cat="${c}" aria-pressed="${c === cheatCategory}">
          ${c}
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
        .join("") || `<p class="subtitle">Nenhum comando encontrado.</p>`;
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
              Abrir arquivo (${escapeHtml(l.file)})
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
    ["master", "devops", "troubleshoot", "cheatsheet", "lessons"].forEach((id) => {
      document.getElementById(`panel-${id}`).classList.toggle("hidden", id !== tab);
    });
    const isMaster = tab === "master";
    document.getElementById("btn-expand-all").classList.toggle("hidden", !isMaster);
    document.getElementById("btn-collapse-all").classList.toggle("hidden", !isMaster);
  }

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

  renderMasterTree();
  renderDevOps();
  renderTroubleshooting();
  renderCheatSheet();
  renderLessons();
})();
