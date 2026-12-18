(() => {
  'use strict';

  const STATUS_META = {
    concluido: {
      label: 'Concluída',
      itemLabel: 'Concluído',
      className: 'done',
      chipClass: 'status-chip--done'
    },
    em_andamento: {
      label: 'Em andamento',
      itemLabel: 'Em andamento',
      className: 'doing',
      chipClass: 'status-chip--doing'
    },
    a_fazer: {
      label: 'A fazer',
      itemLabel: 'A fazer',
      className: 'todo',
      chipClass: 'status-chip--todo'
    }
  };

  const ICONS = {
    done: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8.75" fill="currentColor" opacity=".12"/><path d="M6.2 10.4l2.5 2.4 5.1-5.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    doing: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8.25" stroke="currentColor" stroke-opacity=".35" stroke-width="1.4"/><path d="M10 1.75a8.25 8.25 0 0 1 8.25 8.25" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    todo: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8.25" stroke="currentColor" stroke-width="1.4"/></svg>'
  };

  const dateLong = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  });

  const dateShort = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC'
  });

  const fallbackEl = document.getElementById('status-fallback');
  const phaseList = document.getElementById('phase-list');

  if (!fallbackEl || !phaseList) {
    return;
  }

  let lastRenderedKey = '';

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => {
      const replacements = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      };
      return replacements[char];
    });
  }

  function parseDate(value) {
    return new Date(`${value}T00:00:00Z`);
  }

  function isValidDate(value) {
    return typeof value === 'string'
      && /^\d{4}-\d{2}-\d{2}$/.test(value)
      && !Number.isNaN(parseDate(value).getTime());
  }

  function formatLongDate(value) {
    return dateLong.format(parseDate(value));
  }

  function formatShortDate(value) {
    return dateShort.format(parseDate(value));
  }

  function padNumber(value) {
    return String(value).padStart(2, '0');
  }

  function safeId(value) {
    return String(value ?? 'fase').replace(/[^a-zA-Z0-9_-]/g, '-');
  }

  function validateStatus(data) {
    if (!data || typeof data !== 'object') {
      throw new Error('Status inválido: o conteúdo não é um objeto.');
    }

    if (typeof data.projeto !== 'string' || !data.projeto.trim()) {
      throw new Error('Status inválido: campo "projeto" ausente.');
    }

    if (typeof data.titulo !== 'string' || !data.titulo.trim()) {
      throw new Error('Status inválido: campo "titulo" ausente.');
    }

    if (!isValidDate(data.atualizado_em)) {
      throw new Error('Status inválido: campo "atualizado_em" ausente ou fora do formato AAAA-MM-DD.');
    }

    if (!Array.isArray(data.fases) || data.fases.length === 0) {
      throw new Error('Status inválido: a lista de fases está ausente.');
    }

    data.fases.forEach((phase, index) => {
      if (!phase || typeof phase !== 'object') {
        throw new Error(`Status inválido: fase ${index + 1} malformada.`);
      }

      if (!phase.id || typeof phase.id !== 'string') {
        throw new Error(`Status inválido: fase ${index + 1} sem id.`);
      }

      if (typeof phase.titulo !== 'string' || !phase.titulo.trim()) {
        throw new Error(`Status inválido: fase ${phase.id} sem título.`);
      }

      if (typeof phase.resumo !== 'string') {
        throw new Error(`Status inválido: fase ${phase.id} sem resumo.`);
      }

      if (!Object.prototype.hasOwnProperty.call(STATUS_META, phase.status)) {
        throw new Error(`Status inválido: fase ${phase.id} com status desconhecido.`);
      }

      if (!Array.isArray(phase.itens)) {
        throw new Error(`Status inválido: fase ${phase.id} sem itens.`);
      }

      if (phase.concluido_em !== undefined && !isValidDate(phase.concluido_em)) {
        throw new Error(`Status inválido: fase ${phase.id} com data de conclusão inválida.`);
      }

      phase.itens.forEach((item, itemIndex) => {
        if (!item || typeof item !== 'object') {
          throw new Error(`Status inválido: item ${itemIndex + 1} da fase ${phase.id} malformado.`);
        }

        if (typeof item.titulo !== 'string' || !item.titulo.trim()) {
          throw new Error(`Status inválido: item ${itemIndex + 1} da fase ${phase.id} sem título.`);
        }

        if (!Object.prototype.hasOwnProperty.call(STATUS_META, item.status)) {
          throw new Error(`Status inválido: item ${itemIndex + 1} da fase ${phase.id} com status desconhecido.`);
        }
      });
    });

    return data;
  }

  function renderTitle(title) {
    return escapeHtml(title).replace(/\bMVP\b/g, '<span class="title-accent">MVP</span>');
  }

  function renderIcon(meta) {
    return `<span class="item-icon item-icon--${meta.className}" aria-hidden="true">${ICONS[meta.className]}</span>`;
  }

  function renderItems(items) {
    return items.map((item) => {
      const meta = STATUS_META[item.status];
      return [
        '<li class="phase-item">',
        renderIcon(meta),
        `<span>${escapeHtml(item.titulo)}<span class="sr-only"> — ${meta.itemLabel}</span></span>`,
        '</li>'
      ].join('');
    }).join('');
  }

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) {
      element.textContent = value;
    }
  }

  function setChip(element, status) {
    if (!element) {
      return;
    }

    const meta = STATUS_META[status] || STATUS_META.a_fazer;
    element.textContent = meta.label;
    element.classList.remove('status-chip--done', 'status-chip--doing', 'status-chip--todo');
    element.classList.add(meta.chipClass);
  }

  function setTime(id, value, formatter) {
    const element = document.getElementById(id);
    if (!element) {
      return;
    }

    element.textContent = formatter(value);
    element.setAttribute('datetime', value);
  }

  function pluralCount(value, singular, plural) {
    return `${value} ${value === 1 ? singular : plural}`;
  }

  function renderStatus(data) {
    const key = JSON.stringify(data);
    if (key === lastRenderedKey) {
      return;
    }

    lastRenderedKey = key;

    const phases = data.fases;
    const currentIndex = phases.findIndex((phase) => phase.status !== 'concluido');
    const current = currentIndex >= 0 ? phases[currentIndex] : null;

    const counts = {
      concluido: 0,
      em_andamento: 0,
      a_fazer: 0
    };

    phases.forEach((phase) => {
      counts[phase.status] += 1;
    });

    document.title = `${data.projeto} — ${data.titulo}`;

    const title = document.getElementById('status-title');
    if (title) {
      title.innerHTML = renderTitle(data.titulo);
    }

    setTime('updated-date', data.atualizado_em, formatLongDate);
    setTime('footer-updated', data.atualizado_em, formatLongDate);
    setTime('nav-updated', data.atualizado_em, formatShortDate);
    setText('footer-title', data.titulo);

    const phaseCount = document.getElementById('phase-count');
    if (phaseCount) {
      phaseCount.textContent = `${counts.concluido} de ${phases.length}`;
    }

    const journeyCount = document.getElementById('journey-count');
    if (journeyCount) {
      journeyCount.textContent = [
        pluralCount(counts.concluido, 'concluída', 'concluídas'),
        `${counts.em_andamento} em andamento`,
        `${counts.a_fazer} a fazer`
      ].join(' · ');
    }

    setText('legend-done-count', pluralCount(counts.concluido, 'concluída', 'concluídas'));
    setText('legend-doing-count', `${counts.em_andamento} em andamento`);
    setText('legend-todo-count', `${counts.a_fazer} a fazer`);

    const statusChip = document.getElementById('current-status-chip');

    if (current) {
      setText('current-phase-position', `Fase ${padNumber(currentIndex + 1)} de ${padNumber(phases.length)}`);
      setText('current-phase', current.titulo);
      setText('current-summary', current.resumo);
      setChip(statusChip, current.status);
      setText('hero-stage-number', padNumber(currentIndex + 1));
    } else {
      setText('current-phase-position', 'Jornada concluída');
      setText('current-phase', 'MVP');
      setText('current-summary', 'Todas as fases da jornada foram concluídas.');
      setChip(statusChip, 'concluido');
      setText('hero-stage-number', '✓');
    }

    const next = currentIndex >= 0 ? phases[currentIndex + 1] : null;
    setText('next-phase', next ? next.titulo : 'Jornada concluída');

    const heroRail = document.getElementById('hero-rail');
    if (heroRail) {
      heroRail.innerHTML = phases.map((phase, index) => {
        const meta = STATUS_META[phase.status];
        const isCurrent = index === currentIndex;
        return [
          `<li class="rail-step rail-step--${meta.className}"${isCurrent ? ' aria-current="step"' : ''}>`,
          `<span class="sr-only">${padNumber(index + 1)}. ${escapeHtml(phase.titulo)}: ${meta.label}</span>`,
          '</li>'
        ].join('');
      }).join('');
    }

    phaseList.innerHTML = phases.map((phase, index) => {
      const meta = STATUS_META[phase.status];
      const isCurrent = index === currentIndex;
      const headingId = `fase-${safeId(phase.id)}-titulo`;
      const completedAt = phase.concluido_em
        ? `<p class="phase-date">Concluída em ${formatLongDate(phase.concluido_em)}.</p>`
        : '';

      return [
        `<li class="phase-row phase-row--${meta.className}"${isCurrent ? ' aria-current="step"' : ''}>`,
        `<span class="phase-marker" aria-hidden="true">${padNumber(index + 1)}</span>`,
        `<article class="phase-card" aria-labelledby="${headingId}">`,
        '<header class="phase-card-head">',
        `<h3 id="${headingId}">${escapeHtml(phase.titulo)}</h3>`,
        `<span class="status-chip ${meta.chipClass}">${meta.label}</span>`,
        '</header>',
        `<p class="phase-summary">${escapeHtml(phase.resumo)}</p>`,
        `<ul class="phase-items">${renderItems(phase.itens)}</ul>`,
        completedAt,
        '</article>',
        '</li>'
      ].join('');
    }).join('');
  }

  function applyStatus(raw, source) {
    let data;

    try {
      data = validateStatus(raw);
    } catch (error) {
      console.warn(`[BITNet Cupom] Não foi possível usar o status (${source}):`, error);
      return false;
    }

    renderStatus(data);
    return true;
  }

  let fallbackData;

  try {
    fallbackData = JSON.parse(fallbackEl.textContent);
  } catch (error) {
    console.warn('[BITNet Cupom] A cópia de segurança do status está inválida.', error);
  }

  if (fallbackData) {
    applyStatus(fallbackData, 'fallback');
  }

  const statusUrl = new URL('status.json', document.baseURI);
  statusUrl.searchParams.set('v', String(Date.now()));

  fetch(statusUrl, {
    cache: 'no-store',
    headers: { Accept: 'application/json' }
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    })
    .then((data) => applyStatus(data, 'live'))
    .catch((error) => {
      console.warn('[BITNet Cupom] status.json não pôde ser carregado; a cópia embutida foi mantida.', error);
    });

  const printButton = document.getElementById('print-button');
  if (printButton) {
    printButton.addEventListener('click', () => window.print());
  }
})();
