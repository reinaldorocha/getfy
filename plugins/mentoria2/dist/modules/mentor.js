import { state, icon, escapeHtml, plainTextWithBreaks, getAnnouncements } from './core.js?v=724c98872769';
import { renderAudienceBadge } from './shell.js?v=724c98872769';

function mentorPagination(screen) {
  const meta = window.M2Data.mentorListState?.[screen]?.meta;
  if (!meta || meta.last_page <= 1) return '';
  const page = Number(meta.current_page || 1);
  return `<div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px; gap:10px;"><span style="font-size:12px; color:var(--text-muted);">Página ${page} de ${meta.last_page} · ${meta.total} itens</span><div style="display:flex; gap:8px;"><button class="m2-btn m2-btn-secondary m2-btn-sm" data-action="mentor-list-page" data-screen="${screen}" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Anterior</button><button class="m2-btn m2-btn-secondary m2-btn-sm" data-action="mentor-list-page" data-screen="${screen}" data-page="${page + 1}" ${page >= meta.last_page ? 'disabled' : ''}>Próxima</button></div></div>`;
}

export function viewMentorAiCosts() {
  const stats = window.M2Data.ai_stats || {};
  const totals = stats.totals || {};
  const byFeature = Array.isArray(stats.by_feature) ? stats.by_feature : [];
  const logs = Array.isArray(stats.recent_logs) ? stats.recent_logs : [];
  const money = value => Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const integer = value => Number(value || 0).toLocaleString('pt-BR');
  const studentsRanking = Array.isArray(stats.students_ranking) ? stats.students_ranking : [];
  const allStudents = window.M2Data.mentorStudents || window.M2Data.students || [];

  return `<div class="m2-content">
    <div class="m2-page-header"><div class="m2-page-title-group"><span class="m2-eyebrow">IA e automações</span><h1 class="m2-page-title">Consumo e Limites de IA</h1><p class="m2-page-subtitle">Dados auditáveis de uso da IA e controle de créditos por aluno.</p></div><button class="m2-btn m2-btn-secondary" data-action="refresh-ai-costs">${icon('refresh-cw', 15)} Atualizar</button></div>
    <section class="m2-grid-4" style="margin-bottom:18px;">
      <article class="m2-card"><span class="m2-kpi-label">Custo estimado</span><strong class="m2-kpi-value">${money(totals.total_cost_brl)}</strong></article>
      <article class="m2-card"><span class="m2-kpi-label">Solicitações</span><strong class="m2-kpi-value">${integer(totals.total_requests)}</strong></article>
      <article class="m2-card"><span class="m2-kpi-label">Tokens processados</span><strong class="m2-kpi-value">${integer(totals.total_tokens)}</strong></article>
      <article class="m2-card"><span class="m2-kpi-label">Alunos que usaram IA</span><strong class="m2-kpi-value">${integer(totals.total_students)}</strong></article>
    </section>
    <section class="m2-card" style="margin-bottom:18px;">
      <div class="m2-card-header"><div><h2 class="m2-card-title">Créditos e Limites de IA por Aluno</h2><p class="m2-card-subtitle">Defina cotas individuais de solicitações de IA para cada aluno.</p></div></div>
      ${allStudents.length ? `<div class="m2-table-wrap"><table class="m2-table"><thead><tr><th>Aluno</th><th>Solicitações usadas</th><th>Limite configurado</th><th>Ação</th></tr></thead><tbody>${allStudents.map(st => {
        const limitLabel = st.ai_credit_limit !== null && st.ai_credit_limit !== undefined ? `${st.ai_credit_limit} créditos` : 'Ilimitado';
        return `<tr><td><strong>${escapeHtml(st.name)}</strong><span style="display:block;font-size:11px;color:var(--text-muted);">${escapeHtml(st.email)}</span></td><td>${integer(st.ai_credits_used || 0)}</td><td><span class="m2-pill ${st.ai_credit_limit === 0 ? 'm2-pill-rose' : st.ai_credit_limit !== null && st.ai_credit_limit !== undefined ? 'm2-pill-amber' : 'm2-pill-teal'}">${escapeHtml(limitLabel)}</span></td><td><button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="open-student-ai-limit" data-student-id="${st.id}" data-student-name="${escapeHtml(st.name)}" data-used="${Number(st.ai_credits_used || 0)}" data-limit="${st.ai_credit_limit !== null && st.ai_credit_limit !== undefined ? st.ai_credit_limit : ''}">${icon('settings', 13)} Limitar IA</button></td></tr>`;
      }).join('')}</tbody></table></div>` : (studentsRanking.length ? `<div class="m2-table-wrap"><table class="m2-table"><thead><tr><th>Aluno</th><th>Solicitações</th><th>Limite</th><th>Custo</th></tr></thead><tbody>${studentsRanking.map(s => `<tr><td>${escapeHtml(s.name)}</td><td>${integer(s.requests_count)}</td><td>${s.ai_credit_limit !== null && s.ai_credit_limit !== undefined ? `${s.ai_credit_limit}` : 'Ilimitado'}</td><td>${money(s.cost_brl)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="m2-empty-state"><div class="m2-empty-icon">${icon('users', 24)}</div><h3>Nenhum aluno matriculado</h3><p>Os controles individuais aparecerão aqui quando houver alunos na mentoria.</p></div>`)}
    </section>
    <section class="m2-card" style="margin-bottom:18px;"><div class="m2-card-header"><div><h2 class="m2-card-title">Uso por recurso</h2><p class="m2-card-subtitle">Custo e volume registrados por recurso.</p></div></div>${byFeature.length ? `<div class="m2-table-wrap"><table class="m2-table"><thead><tr><th>Recurso</th><th>Solicitações</th><th>Tokens</th><th>Custo</th></tr></thead><tbody>${byFeature.map(row => `<tr><td>${escapeHtml(row.label || row.feature || 'IA')}</td><td>${integer(row.count)}</td><td>${integer(row.total_tokens)}</td><td>${money(row.cost_brl)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="m2-empty-state"><div class="m2-empty-icon">${icon('sparkles', 24)}</div><h3>Sem consumo registrado</h3><p>Os custos aparecerão aqui quando os recursos de IA forem utilizados.</p></div>`}</section>
    <section class="m2-card"><div class="m2-card-header"><div><h2 class="m2-card-title">Atividade recente</h2><p class="m2-card-subtitle">Últimos registros processados pelo serviço de IA.</p></div></div>${logs.length ? `<div class="m2-table-wrap"><table class="m2-table"><thead><tr><th>Recurso</th><th>Usuário</th><th>Modelo</th><th>Tokens</th><th>Custo</th><th>Data</th></tr></thead><tbody>${logs.map(log => `<tr><td>${escapeHtml(log.feature_label || log.feature || 'IA')}</td><td>${escapeHtml(log.student_name || 'Mentor / Sistema')}</td><td>${escapeHtml(log.model || '—')}</td><td>${integer(log.total_tokens)}</td><td>${money(log.cost_brl)}</td><td>${escapeHtml(log.created_at || '—')}</td></tr>`).join('')}</tbody></table></div>` : `<div class="m2-empty-state"><div class="m2-empty-icon">${icon('activity', 24)}</div><h3>Nenhum registro recente</h3><p>Esta tela exibirá somente eventos persistidos pelo serviço de IA.</p></div>`}</section>
  </div>`;
}

export function viewMentorRadarEditais() {
  const sources = Array.isArray(window.M2Data.radarSources) ? window.M2Data.radarSources : [];
  const queue = Array.isArray(window.M2Data.radarReviewQueue) ? window.M2Data.radarReviewQueue : [];
  const sourceModal = state.modal === 'radar-source-form' ? `
    <div class="m2-modal-overlay" data-action="close-radar-source-modal" style="display:flex; align-items:center; justify-content:center; z-index:99999; backdrop-filter:blur(5px); background:rgba(15, 23, 42, 0.75);">
      <div class="m2-modal-card" style="max-width:680px; width:94%; max-height:92vh; overflow-y:auto; border-radius:16px; border:1px solid var(--border-color); background:var(--bg-card); box-shadow:0 25px 50px -12px rgba(0,0,0,0.4);" onclick="event.stopPropagation()">
        
        <!-- Cabeçalho do Modal -->
        <div style="padding:20px 24px; border-bottom:1px solid var(--border-color); display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:12px;">
            <div style="width:40px; height:40px; border-radius:10px; background:var(--accent-teal-soft, rgba(13, 148, 136, 0.12)); color:var(--accent-teal, #0d9488); display:grid; place-items:center; flex-shrink:0;">
              ${icon('radar', 22)}
            </div>
            <div>
              <h3 style="margin:0; font-size:17px; font-weight:800; color:var(--text-main);">Nova Fonte de Editais Policiais</h3>
              <p style="margin:3px 0 0; color:var(--text-muted); font-size:12px;">Cadastre uma fonte oficial para varredura e ingestão de editais e diários oficiais.</p>
            </div>
          </div>
          <button type="button" class="m2-btn-icon" data-action="close-radar-source-modal" aria-label="Fechar janela" style="cursor:pointer;">
            ${icon('x', 18)}
          </button>
        </div>

        <!-- Guia Explicativo Rápido -->
        <div style="margin:16px 24px 0; padding:12px 16px; border-radius:10px; background:rgba(13, 148, 136, 0.07); border:1px solid rgba(13, 148, 136, 0.25); display:flex; gap:10px; align-items:flex-start;">
          <span style="color:var(--accent-teal, #0d9488); flex-shrink:0; margin-top:2px;">${icon('info', 16)}</span>
          <div style="font-size:12px; color:var(--text-main); line-height:1.45;">
            <strong>Como o Radar funciona:</strong> O robô consulta as fontes ativas procurando publicações de concursos policiais (PM, PC, PF, PRF, Penal, Perícia). As publicações encontradas são enviadas para a <strong>Fila de Revisão</strong> para você publicar aos alunos com 1 clique.
          </div>
        </div>

        <!-- Formulário com Inputs Visíveis e de Alto Contraste -->
        <form data-form="radar-source" style="padding:20px 24px 24px; display:flex; flex-direction:column; gap:18px;">
          
          <div>
            <label class="m2-field-label">
              <span>Nome Identificador da Fonte *</span>
              <input class="m2-input" name="label" required placeholder="Ex.: Diário Oficial da União (DOU) - PF / PRF ou Querido Diário SP">
              <small>Dê um nome claro para identificar a origem das publicações na fila de revisão.</small>
            </label>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
            <label class="m2-field-label">
              <span>Tipo de Fonte / Coleta *</span>
              <select class="m2-input" name="kind">
                <option value="querido_diario" selected>Querido Diário (API Oficial - Varredura Automática)</option>
                <option value="official_gazette">Diário Oficial Estadual / Federal (DOE / DOU)</option>
                <option value="board">Banca Examinadora / Órgão Oficial</option>
                <option value="manual">Cadastro Manual de Edital</option>
              </select>
            </label>

            <label class="m2-field-label">
              <span>Palavra-chave de Busca na Fonte</span>
              <input class="m2-input" name="query" placeholder="Ex.: guarda municipal, concurso" value="concurso">
              <small>Termo de pesquisa (padrão: "concurso" ou "guarda municipal").</small>
            </label>
          </div>

          <div>
            <label class="m2-field-label">
              <span>URL Oficial de Origem (Opcional)</span>
              <input class="m2-input" name="origin_url" type="url" placeholder="https://in.gov.br ou https://queridodiario.org.br">
            </label>
          </div>

          <div>
            <label class="m2-field-label">
              <span>Territórios / Municípios (Códigos IBGE)</span>
              <input class="m2-input" name="territories" id="m2-radar-territories-input" placeholder="Ex.: 3550308, 3304557, 5300108">
              <small>Códigos IBGE separados por vírgula (usado pela API do Querido Diário para filtrar cidades/estados).</small>
            </label>

            <!-- Atalhos Rápidos de Códigos IBGE mais comuns -->
            <div style="margin-top:8px;">
              <span style="font-size:11px; font-weight:700; color:var(--text-muted); display:block; margin-bottom:6px;">Preenchimento Rápido com 1 Clique:</span>
              <div style="display:flex; flex-wrap:wrap; gap:6px;">
                <button type="button" class="m2-preset-pill" data-action="preset-radar-territory" data-code="5300108">+ DF / Brasília</button>
                <button type="button" class="m2-preset-pill" data-action="preset-radar-territory" data-code="3550308">+ SP / São Paulo</button>
                <button type="button" class="m2-preset-pill" data-action="preset-radar-territory" data-code="3304557">+ RJ / Rio de Janeiro</button>
                <button type="button" class="m2-preset-pill" data-action="preset-radar-territory" data-code="3106200">+ MG / Belo Horizonte</button>
                <button type="button" class="m2-preset-pill" data-action="preset-radar-territory" data-code="4106902">+ PR / Curitiba</button>
                <button type="button" class="m2-preset-pill" data-action="preset-radar-territory" data-code="4314902">+ RS / Porto Alegre</button>
                <button type="button" class="m2-preset-pill" data-action="preset-radar-territory" data-code="2927408">+ BA / Salvador</button>
                <button type="button" class="m2-preset-pill" data-action="preset-radar-territory" data-code="2304400">+ CE / Fortaleza</button>
                <button type="button" class="m2-preset-pill" data-action="preset-radar-territory" data-code="5208707">+ GO / Goiânia</button>
              </div>
            </div>
          </div>

          <!-- Card de Ativação -->
          <div style="padding:14px 16px; border-radius:10px; background:var(--bg-surface); border:1.5px solid var(--border-color); display:flex; align-items:center; gap:12px;">
            <input type="checkbox" id="m2-source-active" name="is_active" value="1" checked style="width:18px; height:18px; cursor:pointer; accent-color:var(--accent-teal, #0d9488);">
            <label for="m2-source-active" style="cursor:pointer; font-size:13px; color:var(--text-main); font-weight:600; margin:0;">
              Ativar fonte imediatamente após salvar
              <small style="display:block; font-weight:400; color:var(--text-muted); font-size:11px;">O robô incluirá esta fonte nas próximas sincronizações automáticas.</small>
            </label>
          </div>

          <!-- Ações do Rodapé -->
          <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:8px; padding-top:14px; border-top:1px solid var(--border-color);">
            <button type="button" class="m2-btn m2-btn-secondary" data-action="close-radar-source-modal">
              Cancelar
            </button>
            <button class="m2-btn m2-btn-primary" type="button" data-action="save-radar-source" style="display:inline-flex; align-items:center; gap:6px; font-weight:700;">
              ${icon('check', 15)} Salvar e Iniciar Fonte
            </button>
          </div>
        </form>
      </div>
    </div>` : '';
  return `<div class="m2-content">
    <div class="m2-page-header"><div class="m2-page-title-group"><span class="m2-eyebrow">Coleta, IA e curadoria</span><h1 class="m2-page-title">Radar de Editais Policiais</h1><p class="m2-page-subtitle">Fontes auditáveis, publicações pendentes e decisões que abastecem o Radar dos alunos.</p></div><div style="display:flex; gap:8px;"><button class="m2-btn m2-btn-secondary" data-action="sync-radar-sources">${icon('refresh-cw', 15)} Sincronizar fontes</button><button class="m2-btn m2-btn-primary" data-action="open-radar-source-modal">${icon('plus', 15)} Nova fonte</button></div></div>
    <section class="m2-card" style="margin-bottom:18px;"><div class="m2-card-header"><div><h2 class="m2-card-title">Fontes configuradas</h2><p class="m2-card-subtitle">Nenhuma consulta ocorre sem uma fonte ativa e território definido.</p></div></div>${sources.length ? `<div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:12px;">${sources.map(source => `<div style="padding:14px; border:1px solid var(--border-color); border-radius:var(--radius-md);"><div style="display:flex; justify-content:space-between; gap:8px;"><strong>${escapeHtml(source.label)}</strong><span class="m2-pill ${source.is_active ? 'm2-pill-teal' : 'm2-pill-slate'}">${source.is_active ? 'Ativa' : 'Inativa'}</span></div><p style="margin:8px 0 0; font-size:12px; color:var(--text-muted);">${escapeHtml(source.kind)} · ${source.territories?.length ? `${source.territories.length} território(s)` : 'sem território'}</p><p style="margin:6px 0 0; font-size:11px; color:var(--text-muted);">${source.last_synced_at ? `Última sincronização: ${escapeHtml(new Date(source.last_synced_at).toLocaleString('pt-BR'))}` : 'Ainda não sincronizada'}</p></div>`).join('')}</div>` : `<div class="m2-empty-state"><div class="m2-empty-icon">${icon('database', 24)}</div><h3>Nenhuma fonte configurada</h3><p>Adicione uma fonte oficial ou o Querido Diário com os territórios que deseja acompanhar.</p></div>`}</section>
    <section class="m2-card"><div class="m2-card-header"><div><h2 class="m2-card-title">Fila de revisão</h2><p class="m2-card-subtitle">A IA apenas classifica. A publicação depende da sua aprovação e da fonte vinculada.</p></div><span class="m2-pill m2-pill-amber">${queue.length} pendente(s)</span></div>${queue.length ? `<div style="display:grid; gap:12px;">${queue.map(item => `<article style="padding:16px; border:1px solid var(--border-color); border-radius:var(--radius-md);"><div style="display:flex; justify-content:space-between; gap:12px;"><div><strong>${escapeHtml(item.title)}</strong><p style="font-size:12px; margin:5px 0; color:var(--text-muted);">${escapeHtml(item.career_track || 'A classificar')} · confiança ${item.classification_confidence === null ? 'n/d' : `${Math.round(item.classification_confidence * 100)}%`}</p><p style="font-size:12px; margin:0; color:var(--text-muted);">${escapeHtml(item.raw_excerpt || item.summary || 'Sem recorte disponível.')}</p></div><div style="display:flex; align-items:flex-start; gap:6px; flex-wrap:wrap; justify-content:flex-end;"><button class="m2-btn m2-btn-primary m2-btn-sm" data-action="review-radar-contest" data-contest-id="${escapeHtml(item.id)}" data-decision="published">Publicar</button><button class="m2-btn m2-btn-secondary m2-btn-sm" data-action="review-radar-contest" data-contest-id="${escapeHtml(item.id)}" data-decision="rejected">Descartar</button></div></div></article>`).join('')}</div>` : `<div class="m2-empty-state"><div class="m2-empty-icon">${icon('circle-check', 24)}</div><h3>Fila de revisão vazia</h3><p>Publicações encontradas pelas fontes aparecerão aqui antes de chegar aos alunos.</p></div>`}</section>${sourceModal}
  </div>`;
}

export   function viewMentorOverview() {
    const mentor = window.M2Data.mentor || {};
    const contests = window.M2Data.contests || [];
    const allStudents = window.M2Data.mentorStudents || window.M2Data.students || [];
    const announcements = getAnnouncements();

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Painel Geral do Mentor</span>
            <h1 class="m2-page-title">Radar de Acompanhamento</h1>
            <p class="m2-page-subtitle">Visão unificada dos alunos, turmas ativas e alertas pedagógicos prioritários.</p>
          </div>
        </div>

        <!-- Indicadores Gerais do Mentor -->
        <div class="m2-grid-4">
          <div class="m2-stat-card">
            <div class="m2-stat-icon">${icon('users', 20)}</div>
            <div class="m2-stat-data">
              <span class="m2-stat-value">${mentor.totalStudents || allStudents.length}</span>
              <span class="m2-stat-label">Total de Alunos Matriculados</span>
            </div>
          </div>
          <div class="m2-stat-card">
            <div class="m2-stat-icon" style="background:var(--accent-rose-soft); color:var(--accent-rose);">${icon('alert-triangle', 20)}</div>
            <div class="m2-stat-data">
              <span class="m2-stat-value">${mentor.alertStudentsCount || 0}</span>
              <span class="m2-stat-label">Alunos em Alerta de Risco</span>
            </div>
          </div>
          <div class="m2-stat-card">
            <div class="m2-stat-icon" style="background:var(--accent-violet-soft); color:var(--accent-violet);">${icon('folder', 20)}</div>
            <div class="m2-stat-data">
              <span class="m2-stat-value">${mentor.activeCohorts || (window.M2Data.cohorts || []).length}</span>
              <span class="m2-stat-label">Turmas em Andamento</span>
            </div>
          </div>
          <div class="m2-stat-card">
            <div class="m2-stat-icon" style="background:var(--accent-green-soft); color:var(--accent-green);">${icon('shield', 20)}</div>
            <div class="m2-stat-data">
              <span class="m2-stat-value">${contests.length}</span>
              <span class="m2-stat-label">Concursos Monitorados</span>
            </div>
          </div>
        </div>

        <!-- Alunos que Exigem Atenção Imediata -->
        <div class="m2-card">
          <div class="m2-card-header">
            <span class="m2-card-title">${icon('alert-triangle', 18, 'text-teal')} Alunos que Precisam de Intervenção</span>
            <button type="button" class="m2-btn m2-btn-quiet" data-nav="mentor-students">Ver Todos os ${allStudents.length} Alunos</button>
          </div>

          <div style="display:flex; flex-direction:column; gap:10px;">
            ${(() => {
              const alertStudents = allStudents.filter(s => s.riskLevel === 'Alto' || s.riskLevel === 'Médio');
              if (alertStudents.length === 0) {
                return `
                  <div style="text-align:center; padding:28px 16px; color:var(--text-muted);">
                    <div style="color:var(--accent-green); margin-bottom:6px;">${icon('check-circle', 28)}</div>
                    <strong>Nenhum aluno em situação de alerta no momento</strong>
                    <p style="font-size:12px; margin-top:4px;">Todos os alunos acompanhados estão com bom ritmo de estudo e engajamento.</p>
                  </div>
                `;
              }
              return alertStudents.slice(0, 5).map(st => `
                <div style="display:flex; align-items:center; justify-content:space-between; padding:14px; background:var(--bg-card); border-radius:var(--radius-md); border-left:4px solid ${st.riskLevel === 'Alto' ? 'var(--accent-rose)' : 'var(--accent-amber)'}; flex-wrap:wrap; gap:10px;">
                  <div>
                    <div style="display:flex; align-items:center; gap:8px;">
                      <strong>${escapeHtml(st.name)}</strong>
                      <span class="m2-pill ${st.riskLevel === 'Alto' ? 'm2-pill-rose' : 'm2-pill-amber'}">Risco ${escapeHtml(st.riskLevel)}</span>
                      <span style="font-size:12px; color:var(--text-muted);">${escapeHtml(st.cohort || '')}</span>
                    </div>
                    <span style="font-size:12px; color:var(--text-dim); display:block; margin-top:4px;">Motivo: ${escapeHtml(st.riskReason || 'Engajamento abaixo da meta')}</span>
                  </div>
                  <div style="display:flex; gap:8px;">
                    <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" data-action="open-student-profile" data-id="${st.id}">Ver Perfil</button>
                    <button type="button" class="m2-btn m2-btn-sm m2-btn-primary" data-action="open-student-workspace" data-id="${st.id}">Acessar Workspace</button>
                  </div>
                </div>
              `).join('');
            })()}
          </div>
        </div>

        <!-- Quadro de Avisos & Comunicados da Mentoria -->
        <div class="m2-card" style="margin-top:20px;">
          <div class="m2-card-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div>
              <span class="m2-card-title" style="display:flex; align-items:center; gap:8px;">
                ${icon('megaphone', 18, 'text-teal')} Avisos & Comunicados da Mentoria
              </span>
              <span style="font-size:12px; color:var(--text-muted);">
                Configure avisos para todos os alunos, por concurso específico ou individualmente.
              </span>
            </div>
            <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-action="open-mentor-new-announcement">
              ${icon('plus', 14)} Novo Aviso
            </button>
          </div>

          <div class="m2-mentor-announcements-list" style="display:flex; flex-direction:column; gap:10px; margin-top:14px;">
            ${announcements.length ? announcements.map(ann => {
              const targetBadge = ann.target_type === 'all'
                ? '<span class="m2-pill m2-pill-blue">🌐 Todos os Alunos</span>'
                : ann.target_type === 'contest'
                ? `<span class="m2-pill m2-pill-teal">🎯 Concurso: ${escapeHtml(ann.target_label || 'Edital Foco')}</span>`
                : `<span class="m2-pill m2-pill-amber">👤 Aluno: ${escapeHtml(ann.target_label || 'Específico')}</span>`;
              
              const priorityBadge = ann.priority === 'urgent'
                ? '<span class="m2-pill m2-pill-rose">🚨 Urgente</span>'
                : ann.priority === 'important'
                ? '<span class="m2-pill m2-pill-amber">⭐ Importante</span>'
                : '<span class="m2-pill m2-pill-gray">Informativo</span>';

              return `
                <div style="display:flex; justify-content:space-between; align-items:flex-start; padding:14px 16px; border:1px solid var(--border-color); border-radius:var(--radius-md); background:var(--bg-card); gap:12px;">
                  <div style="flex:1; min-width:0;">
                    <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px; flex-wrap:wrap;">
                      ${targetBadge}
                      ${priorityBadge}
                      <span style="font-size:11px; color:var(--text-muted);">${escapeHtml(ann.created_at || '')}</span>
                    </div>
                    <strong style="display:block; font-size:14px; color:var(--text-main); margin-bottom:4px;">${escapeHtml(ann.title)}</strong>
                    <p style="font-size:12px; color:var(--text-muted); margin:0; line-height:1.5;">${escapeHtml(ann.content)}</p>
                  </div>
                  <button type="button" class="m2-btn m2-btn-danger m2-btn-sm" data-action="delete-mentor-announcement" data-id="${escapeHtml(ann.id)}" title="Excluir comunicado" style="flex-shrink:0;">
                    ${icon('trash-2', 14)} Excluir
                  </button>
                </div>
              `;
            }).join('') : '<p class="m2-empty-inline">Nenhum comunicado cadastrado ainda. Clique em "Novo Aviso" para publicar o primeiro.</p>'}
          </div>
        </div>
      </div>
    `;
  }

  // M02: Alunos
export function viewMentorStudents() {
    const students = window.M2Data.mentorStudents || window.M2Data.students || [];

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Gestão Individual</span>
            <h1 class="m2-page-title">Alunos Acompanhados</h1>
            <p class="m2-page-subtitle">Acompanhe métricas, intervenções e acesse o workspace de cada aluno em modo mentor.</p>
          </div>
        </div>

        <div class="m2-card">
          <div class="m2-table-wrapper">
            <table class="m2-table">
              <thead>
                <tr>
                  <th>Aluno</th>
                  <th>Turma / Concurso</th>
                  <th>Última Atividade</th>
                  <th>Progresso Edital</th>
                  <th>Créditos IA</th>
                  <th>Risco</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${students.length === 0 ? `
                  <tr>
                    <td colspan="7" style="text-align:center; padding:32px; color:var(--text-muted);">
                      Nenhum aluno matriculado nas turmas da mentoria ainda.
                    </td>
                  </tr>
                ` : students.map(st => `
                  <tr>
                    <td>
                      <strong>${escapeHtml(st.name)}</strong>
                      <span style="display:block; font-size:11px; color:var(--text-muted);">${escapeHtml(st.email)}</span>
                    </td>
                    <td>
                      <span>${escapeHtml(st.cohort)}</span>
                      <span style="display:block; font-size:10px; color:var(--text-dim);">${escapeHtml(st.contest)}</span>
                    </td>
                    <td>${escapeHtml(st.lastActive)}</td>
                    <td>
                      <div style="display:flex; align-items:center; gap:8px;">
                        <div class="m2-progress-track" style="width:60px;">
                          <div class="m2-progress-fill" style="width:${Number(st.progressPct) || 0}%;"></div>
                        </div>
                        <span>${Number(st.progressPct) || 0}%</span>
                      </div>
                    </td>
                    <td>${Number(st.ai_credits_used || 0)} / ${st.ai_credit_limit !== null && st.ai_credit_limit !== undefined ? st.ai_credit_limit : '∞'}</td>
                    <td>
                      <span class="m2-pill ${st.riskLevel === 'Alto' ? 'm2-pill-rose' : st.riskLevel === 'Médio' ? 'm2-pill-amber' : 'm2-pill-green'}">${escapeHtml(st.riskLevel)}</span>
                    </td>
                    <td>
                      <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" data-action="open-student-ai-limit" data-student-id="${st.id}" data-student-name="${escapeHtml(st.name)}" data-used="${Number(st.ai_credits_used || 0)}" data-limit="${st.ai_credit_limit !== null && st.ai_credit_limit !== undefined ? st.ai_credit_limit : ''}" title="Limitar Créditos de IA">${icon('sparkles', 13)} Limite IA</button>
                        <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" data-action="open-assign-contest-modal" data-student-id="${st.id}" data-student-name="${escapeHtml(st.name)}" title="Atribuir Concurso">${icon('shield', 13)} Concurso</button>
                        <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" data-action="open-student-profile" data-id="${st.id}">Perfil</button>
                        <button type="button" class="m2-btn m2-btn-sm m2-btn-primary" data-action="open-student-workspace" data-id="${st.id}">Workspace</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // M03: Perfil do Aluno
export function viewMentorStudentProfile() {
    const st = window.M2Data.student || {};
    const planContest = (window.M2Data.contests || []).find(item => String(item.id) === String(state.contestId)) || window.M2Data.contests?.[0];
    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Visão 360 do Aluno</span>
            <h1 class="m2-page-title">${st.name || 'Aluno'}</h1>
            <p class="m2-page-subtitle">${st.cohort || 'Sem turma'} · Concurso: ${st.contest || 'Não informado'}</p>
          </div>
          <button type="button" class="m2-btn m2-btn-primary" data-action="open-student-workspace" data-id="${st.id}">
            ${icon('external-link', 16)} Entrar no Workspace do Aluno
          </button>
        </div>

        <div class="m2-grid-3">
          <div class="m2-stat-card">
            <div class="m2-stat-icon">${icon('clock', 20)}</div>
            <div class="m2-stat-data">
              <span class="m2-stat-value">${st.weekHours || st.hoursWeek || 0}h / ${st.weekHoursGoal || 12}h</span>
              <span class="m2-stat-label">Carga nesta Semana</span>
            </div>
          </div>
          <div class="m2-stat-card">
            <div class="m2-stat-icon" style="background:var(--accent-green-soft); color:var(--accent-green);">${icon('circle-check', 20)}</div>
            <div class="m2-stat-data">
              <span class="m2-stat-value">${st.questionsAccuracy || st.accuracy || 0}%</span>
              <span class="m2-stat-label">Taxa de Acertos</span>
            </div>
          </div>
          <div class="m2-stat-card">
            <div class="m2-stat-icon" style="background:var(--accent-amber-soft); color:var(--accent-amber);">${icon('flame', 20)}</div>
            <div class="m2-stat-data">
              <span class="m2-stat-value">${st.streakDays || st.streak || 0} Dias</span>
              <span class="m2-stat-label">Constância Ativa</span>
            </div>
          </div>
        </div>

        <div class="m2-card" style="margin-bottom:16px;">
          <div class="m2-card-header">
            <div>
              <h2 class="m2-card-title">${icon('calendar', 18, 'text-teal')} Modalidade de Cronograma Liberada</h2>
              <span style="font-size:12px; color:var(--text-muted);">Esta configuração vale para todos os alunos vinculados ao concurso selecionado.</span>
            </div>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:12px;">
            <div>
              <label style="font-size:11px; color:var(--text-muted); display:block; margin-bottom:4px;">Tipo de Cronograma Autorizado:</label>
              <select id="m2-student-schedule-mode" class="m2-field-input" style="width:100%; padding:8px 10px; font-size:12px;" data-action="change-student-plan-mode">
                <option value="calendar" ${(!planContest?.allowed_schedule_mode || planContest.allowed_schedule_mode === 'calendar') ? 'selected' : ''}>📅 Calendário Semanal / Até a Prova (Padrão)</option>
                <option value="fixed_days" ${planContest?.allowed_schedule_mode === 'fixed_days' ? 'selected' : ''}>⏱️ Dias Corridos (Ciclo Fixo)</option>
              </select>
            </div>
            <div id="m2-student-fixed-duration-wrap" style="display:${planContest?.allowed_schedule_mode === 'fixed_days' ? 'block' : 'none'};">
              <label style="font-size:11px; color:var(--text-muted); display:block; margin-bottom:4px;">Duração do Ciclo (Dias Corridos):</label>
              <input type="number" id="m2-student-fixed-duration" class="m2-field-input" min="1" max="365" placeholder="Ex: 30, 45, 60..." value="${planContest?.fixed_days_duration || 60}" style="width:100%; padding:8px 10px; font-size:12px;">
            </div>
          </div>
          <div style="display:flex; justify-content:flex-end; margin-top:14px;">
            <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-action="save-contest-planning-settings" data-id="${escapeHtml(state.contestId || planContest?.id || '')}">
              ${icon('check', 14)} Salvar Modalidade do Concurso
            </button>
          </div>
        </div>

        <div class="m2-card">
          <h2 class="m2-card-title">${icon('activity', 18, 'text-teal')} Histórico de Intervenções Pedagógicas</h2>
          <p style="font-size:13px; color:var(--text-muted);">
            O mentor pode intervir no plano de estudos, ajustar a rotina, enviar feedbacks personalizados e disponibilizar materiais extras.
          </p>
          <div style="display:flex; gap:10px; margin-top:16px;">
            <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="open-assign-contest-modal" data-student-id="${st.id}" data-student-name="${escapeHtml(st.name)}">${icon('shield', 14)} Atribuir Concurso</button>
            <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="mentor-add-feedback">Enviar Feedback</button>
            <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="mentor-adjust-plan">Ajustar Carga de Horas</button>
          </div>
        </div>
      </div>
    `;
  }

  // M04: Workspace de Acompanhamento (Mentor no Workspace do Aluno)
export function viewMentorWorkspace(studentView = '') {
    return `
      <!-- Faixa Obrigatória e Persistente do Workspace -->
      <div class="m2-workspace-banner">
        <div class="m2-workspace-banner-left">
          ${icon('user', 18)}
          <span>Você está no <strong>Workspace de Acompanhamento</strong> do(a) aluno(a) <strong>${window.M2Data.student?.name || 'Aluno'}</strong> (${window.M2Data.student?.cohort || 'Sem turma'}).</span>
        </div>
        <button type="button" class="m2-btn m2-btn-sm" style="background:#ffffff; color:#b45309; font-weight:700;" data-nav="mentor-overview" data-mode="mentor">
          ${icon('arrow-left', 14)} Voltar ao Painel do Mentor
        </button>
      </div>

      <!-- Renderiza a visão do aluno (Hoje) com contexto explícito -->
      ${studentView}
    `;
  }

  // M05: Turmas
export function viewMentorCohorts() {
    const cohorts = window.M2Data.cohorts || [];

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Gestão Coletiva</span>
            <h1 class="m2-page-title">Turmas de Mentoria</h1>
            <p class="m2-page-subtitle">Acompanhe turmas com planos-base padronizados, metas compartilhadas e materiais vinculados.</p>
          </div>
          <button type="button" class="m2-btn m2-btn-primary" data-action="create-cohort">
            ${icon('plus', 16)} Criar Nova Turma
          </button>
        </div>

        ${cohorts.length === 0 ? `
          <div class="m2-card" style="text-align:center; padding:48px 24px;">
            <div style="width:48px; height:48px; border-radius:50%; background:var(--bg-surface); display:grid; place-items:center; margin:0 auto 12px; color:var(--accent-teal);">
              ${icon('folder', 24)}
            </div>
            <h3 style="font-size:18px; font-weight:700;">Nenhuma turma cadastrada</h3>
            <p style="font-size:13px; color:var(--text-muted); margin:6px auto 16px; max-width:440px;">
              Crie turmas para organizar seus alunos por concurso, edital ou data de início.
            </p>
            <button type="button" class="m2-btn m2-btn-primary" data-action="create-cohort">
              ${icon('plus', 16)} Criar Primeira Turma
            </button>
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:16px;">
            ${cohorts.map(co => `
              <div class="m2-card">
                <div class="m2-card-header">
                  <div>
                    <h2 style="font-size:18px; font-weight:700;">${co.name}</h2>
                    <span style="font-size:12px; color:var(--text-muted);">${co.contest || 'Sem vínculo com concurso'} · Responsável: ${co.mentorName || 'Não informado'}</span>
                  </div>
                  <span class="m2-pill ${co.status === 'Ativa' ? 'm2-pill-teal' : 'm2-pill-gray'}">${co.status || 'Não informado'}</span>
                </div>
                <p style="font-size:13px; color:var(--text-muted); line-height:1.5;">${co.description || ''}</p>
                <div style="display:flex; align-items:center; justify-content:space-between; margin-top:12px; flex-wrap:wrap; gap:12px;">
                  <span style="font-size:12px; color:var(--text-muted);">
                    <strong>${co.studentsCount || 0} Alunos Matriculados</strong> · Progresso Médio: <strong>${co.avgProgress || 0}%</strong>
                  </span>
                  <div style="display:flex; gap:6px;">
                    <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-nav="mentor-cohort-detail" data-id="${co.id}" data-cohort-id="${co.id}">Ver Detalhes</button>
                    <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="edit-cohort" data-id="${co.id}">${icon('edit', 14)} Editar</button>
                    <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" style="color:var(--accent-rose);" data-action="delete-cohort" data-id="${co.id}">${icon('trash', 14)}</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  }

  // M06: Detalhe da Turma
export function viewMentorCohortDetail() {
    const cohorts = window.M2Data.cohorts || [];
    const co = cohorts.find(item => String(item.id) === String(state.activeCohortId));
    if (!co) {
      return `
        <div class="m2-content">
          <div class="m2-page-header">
            <div class="m2-page-title-group">
              <span class="m2-eyebrow">Turma Específica</span>
              <h1 class="m2-page-title">Turma Não Encontrada</h1>
              <p class="m2-page-subtitle">Nenhuma turma foi selecionada ou cadastrada.</p>
            </div>
            <button type="button" class="m2-btn m2-btn-secondary" data-nav="mentor-cohorts">Voltar às Turmas</button>
          </div>
          <div class="m2-card" style="text-align:center; padding:48px 24px;">
            <div style="width:48px; height:48px; border-radius:50%; background:var(--bg-surface); display:grid; place-items:center; margin:0 auto 12px; color:var(--accent-teal);">
              ${icon('folder', 24)}
            </div>
            <h3 style="font-size:18px; font-weight:700;">Nenhuma turma ativa encontrada</h3>
            <p style="font-size:13px; color:var(--text-muted); margin:6px auto 16px; max-width:440px;">
              Cadastre uma turma para acompanhar os alunos matriculados.
            </p>
            <button type="button" class="m2-btn m2-btn-primary" data-nav="mentor-cohorts">Ir para Turmas</button>
          </div>
        </div>
      `;
    }

    const students = Array.isArray(state.cohortMembers) ? state.cohortMembers : [];

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Turma Específica</span>
            <h1 class="m2-page-title">${escapeHtml(co.name)}</h1>
            <p class="m2-page-subtitle">${Number(co.studentsCount || 0)} alunos matriculados · ${escapeHtml(co.contest || 'Sem vínculo com concurso')}</p>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="m2-btn m2-btn-primary" data-action="add-cohort-member" data-cohort-id="${co.id}">
              ${icon('plus', 16)} Adicionar Aluno à Turma
            </button>
            <button type="button" class="m2-btn m2-btn-secondary" data-nav="mentor-cohorts">Voltar às Turmas</button>
          </div>
        </div>

        <div class="m2-card">
          <h2 class="m2-card-title">${icon('users', 18)} Alunos Matriculados na Turma</h2>
          <div style="display:flex; flex-direction:column; gap:8px; margin-top:10px;">
            ${!Array.isArray(state.cohortMembers) ? `
              <div style="text-align:center; padding:24px; color:var(--text-muted);"><p>Carregando os alunos desta turma...</p></div>
            ` : students.length === 0 ? `
              <div style="text-align:center; padding:24px; color:var(--text-muted);">
                <p>Nenhum aluno matriculado nesta turma ainda. Clique em "Adicionar Aluno à Turma".</p>
              </div>
            ` : students.map(st => `
              <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:var(--bg-card); border-radius:var(--radius-md); flex-wrap:wrap; gap:8px;">
                <div>
                  <strong>${escapeHtml(st.name)}</strong>
                  <span style="display:block; font-size:11px; color:var(--text-muted);">${escapeHtml(st.email || '')}</span>
                </div>
                <div style="display:flex; gap:8px;">
                  <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" data-action="open-student-profile" data-id="${st.id}">Perfil</button>
                  <button type="button" class="m2-btn m2-btn-sm m2-btn-primary" data-action="open-student-workspace" data-id="${st.id}">Workspace</button>
                  <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" style="color:var(--accent-rose); border-color:var(--accent-rose);" data-action="remove-cohort-member" data-cohort-id="${co.id}" data-student-id="${st.id}">Remover</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // M07: Catálogo de Concursos
export function viewMentorContests() {
    const contests = window.M2Data.contests || [];
    const paging = mentorPagination('mentor-contests');
    const filterState = window.M2Data.mentorListState?.['mentor-contests']?.filters || {};

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Catálogo Estrutural</span>
            <h1 class="m2-page-title">Gestão de Concursos & Editais</h1>
            <p class="m2-page-subtitle">Um concurso contém seu edital oficial, matérias, tópicos e pesos.</p>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="m2-btn m2-btn-secondary" data-action="open-spreadsheet-import-modal">
              ${icon('file-spreadsheet', 16)} Importar por Planilha (.xlsx/.csv)
            </button>
            <button type="button" class="m2-btn m2-btn-primary" data-action="create-contest">
              ${icon('plus', 16)} Cadastrar Novo Concurso
            </button>
          </div>
        </div>

        <div style="display:flex; gap:10px; align-items:center; margin-bottom:16px; background:var(--bg-card); padding:12px 16px; border-radius:var(--radius-md); border:1px solid var(--border-color);">
          <div style="flex:1; position:relative;">
            <input type="text" class="m2-field-input" data-action="mentor-filter-search" data-screen="mentor-contests" placeholder="Buscar concurso por nome, cargo ou banca..." value="${escapeHtml(filterState.search || '')}" style="width:100%; padding:8px 12px; border-radius:var(--radius-sm); border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-main);">
          </div>
        </div>

        ${contests.length === 0 ? `
          <div class="m2-card" style="text-align:center; padding:48px 24px;">
            <div style="width:48px; height:48px; border-radius:50%; background:var(--bg-surface); display:grid; place-items:center; margin:0 auto 12px; color:var(--accent-teal);">
              ${icon('shield', 24)}
            </div>
            <h3 style="font-size:18px; font-weight:700;">Nenhum concurso ou edital encontrado</h3>
            <p style="font-size:13px; color:var(--text-muted); margin:6px auto 16px; max-width:440px;">
              Cadastre um novo concurso ou importe um edital verticalizado em PDF/DOCX com extração inteligente.
            </p>
            <div style="display:flex; justify-content:center; gap:10px;">
              <button type="button" class="m2-btn m2-btn-primary" data-action="create-contest">
                ${icon('plus', 16)} Cadastrar Concurso
              </button>
              <button type="button" class="m2-btn m2-btn-secondary" data-action="open-spreadsheet-import-modal">
                ${icon('file-spreadsheet', 16)} Importar Edital por Planilha
              </button>
            </div>
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:16px;">
            ${contests.map(c => `
              <div class="m2-card">
                <div class="m2-card-header">
                  <div>
                    <h2 style="font-size:18px; font-weight:700;">${escapeHtml(c.name)}</h2>
                    <span style="font-size:12px; color:var(--text-muted);">${escapeHtml(c.role || '')} · Órgão: ${escapeHtml(c.organization || '')} · Banca: ${escapeHtml(c.board || '')}</span>
                  </div>
                  <span class="m2-pill m2-pill-teal">${escapeHtml(c.phase || 'Publicado')}</span>
                </div>
                <div style="display:flex; align-items:center; justify-content:space-between; margin-top:12px; flex-wrap:wrap; gap:12px;">
                  <span style="font-size:12px; color:var(--text-muted);">
                    ${Number(c.activeSyllabusUnits) || 0} tópicos mapeados · ${Number(c.totalQuestions) || 0} questões no banco
                  </span>
                  <div style="display:flex; gap:8px;">
                    <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="duplicate-contest" data-id="${c.id}">
                      ${icon('copy', 14)} Duplicar
                    </button>
                    <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="edit-contest" data-id="${c.id}">
                      ${icon('edit', 14)} Editar
                    </button>
                    <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-nav="mentor-contest-detail" data-id="${c.id}">
                      ${icon('list-tree', 14)} Edital & Conteúdo
                    </button>
                    <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" style="color:var(--accent-rose);" data-action="delete-contest" data-id="${c.id}">
                      ${icon('trash', 14)}
                    </button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        `}
        ${paging}
      </div>
    `;
  }

  // M08: Concurso e Edital
export function viewMentorContestDetail() {
    const contests = window.M2Data.contests || [];
    const c = contests.find(item => String(item.id) === String(state.contestId)) || contests[0];
    if (!c) {
      return `
        <div class="m2-content">
          <div class="m2-page-header">
            <div class="m2-page-title-group">
              <span class="m2-eyebrow">Gestão Integrada</span>
              <h1 class="m2-page-title">Nenhum Concurso Selecionado</h1>
              <p class="m2-page-subtitle">Cadastre ou selecione um concurso para configurar seu edital verticalizado.</p>
            </div>
            <button type="button" class="m2-btn m2-btn-secondary" data-nav="mentor-contests">Voltar aos Concursos</button>
          </div>
          <div class="m2-card" style="text-align:center; padding:48px 24px;">
            <div style="width:48px; height:48px; border-radius:50%; background:var(--bg-surface); display:grid; place-items:center; margin:0 auto 12px; color:var(--accent-teal);">
              ${icon('shield', 24)}
            </div>
            <h3 style="font-size:18px; font-weight:700;">Nenhum concurso encontrado</h3>
            <p style="font-size:13px; color:var(--text-muted); margin:6px auto 16px; max-width:440px;">
              Cadastre um concurso no catálogo para editar as matérias e tópicos.
            </p>
            <button type="button" class="m2-btn m2-btn-primary" data-action="create-contest">Cadastrar Novo Concurso</button>
          </div>
        </div>
      `;
    }

    const syllabus = window.M2Data.syllabus || [];
    const reviewIntervalsStr = c.reviewIntervals || c.review_intervals || '1,7,30';
    const milestones = reviewIntervalsStr.split(',').map(s => s.trim()).filter(Boolean);
    const fixedItems = Array.isArray(c.fixedPlanItems || c.fixed_plan_items) ? (c.fixedPlanItems || c.fixed_plan_items) : [];

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Gestão Integrada</span>
            <h1 class="m2-page-title">${escapeHtml(c.name)} — Estrutura do Edital</h1>
            <p class="m2-page-subtitle">Configure disciplinas, pesos, relevância e ordem dos tópicos.</p>
          </div>
          <button type="button" class="m2-btn m2-btn-secondary" data-nav="mentor-contests">Voltar aos Concursos</button>
        </div>

        <!-- Card: Data da Prova Oficial e Limites do Cronograma -->
        <div class="m2-contest-setting-card" style="margin-bottom:16px;">
          <div class="m2-contest-setting-heading">
            <div class="m2-contest-setting-icon">${icon('calendar', 20)}</div>
            <div>
              <span class="m2-contest-setting-kicker">PRAZOS & LIMITE RÍGIDO</span>
              <h2>Data da Prova do Concurso</h2>
            </div>
          </div>
          <p class="m2-contest-setting-description">
            Se preenchida, o cronograma do aluno não ultrapassará esta data. Caso não haja tempo suficiente para cobrir 100% do edital, o motor matemático selecionará automaticamente os tópicos de maior potencial de pontuação.
          </p>
          <div style="display:flex; align-items:center; gap:12px; margin-top:12px; flex-wrap:wrap;">
            <label style="font-size:12px; font-weight:600; color:var(--text-main); display:flex; align-items:center; gap:6px;">
              Data da Prova Oficial:
              <input type="date" id="m2-contest-exam-date" class="m2-field-input" value="${c.examDate || c.exam_date || ''}" style="padding:6px 10px; font-size:12px;">
            </label>
            <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-action="save-contest-exam-date" data-id="${c.id}">
              ${icon('check', 14)} Salvar Data da Prova
            </button>
            <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="open-spreadsheet-import-modal">
              ${icon('file-spreadsheet', 14)} Importar/Atualizar por Planilha
            </button>
          </div>
        </div>

        <div class="m2-contest-setting-card" style="margin-bottom:16px;">
          <div class="m2-contest-setting-heading">
            <div class="m2-contest-setting-icon">${icon('settings', 20)}</div>
            <div>
              <span class="m2-contest-setting-kicker">CONFIGURAÇÃO DO CONCURSO</span>
              <h2>Onboarding e modalidade do cronograma</h2>
            </div>
          </div>
          <p class="m2-contest-setting-description">Essas opções valem para todos os alunos deste concurso. Concursos ocultos continuam disponíveis para alunos já vinculados, mas não aparecem como opção no onboarding.</p>
          <div style="display:flex; gap:14px; align-items:end; flex-wrap:wrap; margin-top:12px;">
            <label style="display:flex; align-items:center; gap:8px; font-size:12px; color:var(--text-main); min-height:36px;">
              <input type="checkbox" id="m2-contest-onboarding-visible" ${c.onboardingVisible === false ? '' : 'checked'}>
              Exibir no onboarding do aluno
            </label>
            <label style="display:flex; flex-direction:column; gap:4px; font-size:11px; color:var(--text-muted);">
              Modalidade padrão
              <select id="m2-contest-schedule-mode" class="m2-field-input" data-action="change-student-plan-mode" style="padding:6px 10px; font-size:12px;">
                <option value="calendar" ${(c.allowed_schedule_mode || 'calendar') === 'calendar' ? 'selected' : ''}>Planejamento semanal</option>
                <option value="fixed_days" ${c.allowed_schedule_mode === 'fixed_days' ? 'selected' : ''}>Dias corridos</option>
              </select>
            </label>
            <label id="m2-contest-fixed-duration-wrap" style="display:${c.allowed_schedule_mode === 'fixed_days' ? 'flex' : 'none'}; flex-direction:column; gap:4px; font-size:11px; color:var(--text-muted);">
              Duração em dias
              <input type="number" id="m2-contest-fixed-duration" class="m2-field-input" min="1" max="365" value="${Number(c.fixed_days_duration || 60)}" style="padding:6px 10px; font-size:12px; width:130px;">
            </label>
            <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-action="save-contest-planning-settings" data-id="${c.id}">
              ${icon('check', 14)} Salvar configurações
            </button>
          </div>
        </div>

        <!-- M08.1: Automações do Concurso (Revisões Personalizadas & Metas Fixas) -->
        <div class="m2-contest-automations">
          <!-- Card 1: Política de Revisões por Concurso -->
          <div class="m2-contest-setting-card m2-review-policy-card">
            <div class="m2-contest-setting-heading">
              <div class="m2-contest-setting-icon">${icon('refresh-cw', 20)}</div>
              <div>
                <span class="m2-contest-setting-kicker">AUTOMAÇÃO PEDAGÓGICA</span>
                <h2>Política de Revisões por Concurso</h2>
              </div>
            </div>
            <p class="m2-contest-setting-description">
              Defina os intervalos em dias para as revisões espaçadas periódicas automáticas de cada tópico concluído neste edital.
            </p>

            <div class="m2-review-timeline">
              ${milestones.map((m, idx) => `
                <div class="m2-review-milestone">
                  <span>${idx + 1}</span>
                  <strong>D-${escapeHtml(m)}</strong>
                  <small>${m === '1' ? '24 horas' : `${m} dias`}</small>
                </div>
              `).join('')}
            </div>

            <label class="m2-contest-setting-field">
              <span>Intervalos de revisão espaçada (dias separados por vírgula):</span>
              <input type="text" id="m2-contest-review-intervals" class="m2-field-input" value="${escapeHtml(reviewIntervalsStr)}" placeholder="1,7,30">
            </label>

            <div class="m2-contest-setting-footer">
              <span>${icon('info', 13)} Cria revisões automáticas no cronograma do aluno.</span>
              <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-action="save-contest-review-policy" data-id="${c.id}">
                ${icon('check', 14)} Salvar Política de Revisões
              </button>
            </div>
          </div>

          <!-- Card 2: Metas Fixas / Compromissos Semanais -->
          <div class="m2-contest-setting-card m2-fixed-plan-card">
            <div class="m2-contest-setting-heading">
              <div class="m2-contest-setting-icon">${icon('calendar', 20)}</div>
              <div>
                <span class="m2-contest-setting-kicker">COMPROMISSOS SEMANAIS</span>
                <h2>Metas Fixas do Edital</h2>
              </div>
            </div>
            <p class="m2-contest-setting-description">
              Atividades fixas recorrentes por dia da semana (ex: Redação, Lei Seca, Simulado) que entram automaticamente no cronograma dos alunos deste edital.
            </p>

            <div class="m2-fixed-plan-editor">
              <div class="m2-fixed-plan-columns">
                <span>Dia</span>
                <span>Assunto ou Atividade</span>
                <span>Minutos</span>
                <span></span>
              </div>
              <div id="m2-fixed-plan-rows">
                ${(fixedItems.length > 0 ? fixedItems : [{ days: ['seg'], label: '', duration_minutes: 30, description: '' }]).map(f => {
                  const day = (f.days && f.days[0]) || 'seg';
                  return `
                    <div class="m2-fixed-plan-row" data-fixed-plan-row>
                      <label>
                        <span class="m2-sr-only">Dia</span>
                        <select class="m2-fixed-plan-day" aria-label="Dia da meta">
                          <option value="dom" ${day === 'dom' ? 'selected' : ''}>Domingo</option>
                          <option value="seg" ${day === 'seg' ? 'selected' : ''}>Segunda-feira</option>
                          <option value="ter" ${day === 'ter' ? 'selected' : ''}>Terça-feira</option>
                          <option value="qua" ${day === 'qua' ? 'selected' : ''}>Quarta-feira</option>
                          <option value="qui" ${day === 'qui' ? 'selected' : ''}>Quinta-feira</option>
                          <option value="sex" ${day === 'sex' ? 'selected' : ''}>Sexta-feira</option>
                          <option value="sab" ${day === 'sab' ? 'selected' : ''}>Sábado</option>
                        </select>
                      </label>
                      <label>
                        <span class="m2-sr-only">Assunto ou atividade</span>
                        <input type="text" class="m2-fixed-plan-label" value="${escapeHtml(f.label || '')}" placeholder="Ex.: Redação ou Lei Seca" maxlength="255" aria-label="Assunto ou atividade">
                      </label>
                      <label>
                        <span class="m2-sr-only">Minutos</span>
                        <input type="number" class="m2-fixed-plan-minutes" value="${f.duration_minutes || 30}" min="1" max="1440" step="1" inputmode="numeric" placeholder="30" aria-label="Minutos">
                      </label>
                      <button type="button" class="m2-fixed-plan-remove" data-action="remove-fixed-plan-row" aria-label="Remover meta">${icon('trash-2', 15)}</button>
                      <label class="m2-fixed-plan-description-wrap">
                        <span class="m2-sr-only">Descrição</span>
                        <input type="text" class="m2-fixed-plan-description" value="${escapeHtml(f.description || '')}" placeholder="Descrição opcional para orientar o aluno" maxlength="1000" aria-label="Descrição da meta">
                      </label>
                    </div>
                  `;
                }).join('')}
              </div>
              <button type="button" class="m2-fixed-plan-add" data-action="add-fixed-plan-row">
                ${icon('plus', 14)} Adicionar Meta Fixa
              </button>
            </div>

            <div class="m2-contest-setting-footer">
              <span>${icon('info', 13)} Entram no cronograma de todos os alunos deste concurso.</span>
              <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-action="save-contest-fixed-plan" data-id="${c.id}">
                ${icon('check', 14)} Salvar Metas Fixas
              </button>
            </div>
          </div>
        </div>

        <div class="m2-card">
          <div class="m2-card-header">
            <h2 class="m2-card-title">${icon('list-tree', 18)} Disciplinas e Árvore de Tópicos</h2>
            <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-action="add-subject">
              ${icon('plus', 14)} Adicionar Disciplina
            </button>
          </div>

          <div style="display:flex; flex-direction:column; gap:12px; margin-top:10px;">
            ${syllabus.length === 0 ? `
              <div style="text-align:center; padding:24px; color:var(--text-muted);">
                <p>Nenhuma disciplina adicionada a este edital ainda. Clique em "Adicionar Disciplina".</p>
              </div>
            ` : syllabus.map(sub => `
              <div style="padding:14px; background:var(--bg-card); border-radius:var(--radius-md); border:1px solid var(--border-color);">
                <div style="display:flex; align-items:center; justify-content:space-between;">
                  <div>
                    <strong>${sub.name}</strong>
                    <span style="font-size:12px; color:var(--text-muted); display:block;">Peso: ${sub.weight} · Relevância: ${sub.relevance}</span>
                  </div>
                  <div style="display:flex; gap:6px;">
                    <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" data-action="edit-subject" data-id="${sub.id}">Editar</button>
                    <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" data-action="add-topic" data-id="${sub.id}">+ Tópico</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // M09: Importação de Edital com IA
export function viewMentorImportReview() {
    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Assistente Inteligente de PDF</span>
            <h1 class="m2-page-title">Importação de Edital com IA</h1>
            <p class="m2-page-subtitle">Envie o arquivo PDF oficial do Diário Oficial ou copie o prompt estruturado para gerar via ChatGPT/Claude e importar em JSON.</p>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="m2-btn m2-btn-secondary" data-action="open-json-import-modal" data-mode="catalog">
              ${icon('sparkles', 16)} Importar por IA / JSON
            </button>
            <button type="button" class="m2-btn m2-btn-secondary" data-action="copy-import-prompt" data-mode="catalog">
              ${icon('copy', 14)} Copiar Prompt Edital
            </button>
          </div>
        </div>

        <div class="m2-card" style="border:2px dashed var(--border-color); text-align:center; padding:36px 20px;">
          <div style="width:48px; height:48px; border-radius:var(--radius-full); background:var(--accent-teal-soft); color:var(--accent-teal); display:grid; place-items:center; margin:0 auto 12px;">
            ${icon('upload', 24)}
          </div>
          <h2 style="font-size:16px; font-weight:700;">Arraste o PDF do Edital ou Importe via Planilha</h2>
          <p style="font-size:12px; color:var(--text-muted); max-width:440px; margin:4px auto 16px;">
            Suporta extração digital de editais e importação estruturada por planilha (.xlsx / .csv) com disciplinas, tópicos, subtópicos, prioridades, tempo estimado e questões.
          </p>
          <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
            <a href="/mentoria2/edicts/spreadsheet-template" download="modelo_edital_verticalizado.xlsx" class="m2-btn m2-btn-secondary" style="text-decoration:none;">
              ${icon('download', 16)} Baixar Planilha Modelo (.xlsx)
            </a>
            <button type="button" class="m2-btn m2-btn-primary" data-action="open-spreadsheet-import-modal">
              ${icon('file-spreadsheet', 16)} Importar por Planilha (.xlsx/.csv)
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // M10: Biblioteca de Conteúdos
export function viewMentorContents() {
    const contents = window.M2Data.mentorContents || [];

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Repositório Unificado</span>
            <h1 class="m2-page-title">Biblioteca de Conteúdos Didáticos</h1>
            <p class="m2-page-subtitle">Públicos combináveis: defina quem tem acesso por Tenant, Turma, Concurso ou Aluno específico.</p>
          </div>
          <button type="button" class="m2-btn m2-btn-primary" data-action="create-content">
            ${icon('plus', 16)} Cadastrar Novo Conteúdo
          </button>
        </div>

        ${contents.length === 0 ? `
          <div class="m2-card" style="text-align:center; padding:48px 24px;">
            <div style="width:48px; height:48px; border-radius:50%; background:var(--bg-surface); display:grid; place-items:center; margin:0 auto 12px; color:var(--accent-teal);">
              ${icon('folder', 24)}
            </div>
            <h3 style="font-size:18px; font-weight:700;">Nenhum conteúdo didático cadastrado</h3>
            <p style="font-size:13px; color:var(--text-muted); margin:6px auto 16px; max-width:440px;">
              Cadastre materiais, apostilas, leis sintetizadas ou vídeos para disponibilizar para seus alunos.
            </p>
            <button type="button" class="m2-btn m2-btn-primary" data-action="create-content">
              ${icon('plus', 16)} Cadastrar Primeiro Conteúdo
            </button>
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:12px;">
            ${contents.map(cnt => `
              <div class="m2-card" style="flex-direction:row; align-items:center; justify-content:space-between; flex-wrap:wrap;">
                <div>
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span class="m2-pill m2-pill-teal">${cnt.type}</span>
                    <span class="m2-pill ${cnt.status === 'Publicado' ? 'm2-pill-green' : 'm2-pill-amber'}">${cnt.status}</span>
                  </div>
                  <strong style="font-size:16px; display:block; margin-top:6px;">${cnt.title}</strong>
                  <span style="font-size:12px; color:var(--text-muted); display:block; margin-top:2px;">
                    Público de Acesso: <strong>${cnt.targetAudience}</strong> (${cnt.eligibleStudents || 0} elegíveis)
                  </span>
                </div>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="manage-content-audience" data-id="${cnt.id}" data-type="${cnt.type || 'material'}">Editar Público</button>
                  <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="edit-material" data-id="${cnt.id}">${icon('edit', 14)} Editar</button>
                  <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" style="color:var(--accent-rose);" data-action="delete-material" data-id="${cnt.id}">${icon('trash', 14)}</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  }

  // M11: Banco de Questões do Mentor
export function viewMentorQuestions() {
    const qList = window.M2Data.questions || [];
    const paging = mentorPagination('mentor-questions');
    const activeContestName = (window.M2Data.contests && window.M2Data.contests[0]) ? (window.M2Data.contests[0].name || window.M2Data.contests[0].title) : 'Geral';
    const filterState = window.M2Data.mentorListState?.['mentor-questions']?.filters || {};
    const meta = window.M2Data.mentorListState?.['mentor-questions']?.meta;
    const questionSubjects = [...new Set(qList.map(q => (q.subject || q.subjectName || '').trim()).filter(Boolean))].sort();
    const allMatchingSelected = state.selectAllFilteredQuestions === true;
    const excludedQuestionIds = state.excludedSelectedQuestionIds || [];
    const selectedQuestionCount = allMatchingSelected
      ? Math.max(0, Number(meta?.total || 0) - excludedQuestionIds.length)
      : (state.selectedQuestions || []).length;

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Curadoria e Criação</span>
            <h1 class="m2-page-title">Gestão do Banco de Questões</h1>
            <p class="m2-page-subtitle">Cadastre manualmente ou importe questões geradas por IA externa (ChatGPT/Claude) via código JSON.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="m2-btn m2-btn-secondary" data-action="open-json-import-modal" data-mode="questions">
              ${icon('sparkles', 16)} Importar por IA / JSON
            </button>
            <button type="button" class="m2-btn m2-btn-secondary" data-action="copy-import-prompt" data-mode="questions">
              ${icon('copy', 14)} Copiar Prompt IA
            </button>
            <button type="button" class="m2-btn m2-btn-primary" data-action="create-question">
              ${icon('plus', 16)} Nova Questão
            </button>
          </div>
        </div>

        <div class="m2-grid-4" style="margin-bottom:16px;">
          <div class="m2-stat-card">
            <div class="m2-stat-icon">${icon('circle-help', 20)}</div>
            <div class="m2-stat-data">
              <span class="m2-stat-value">${meta ? meta.total : qList.length}</span>
              <span class="m2-stat-label">Questões no Banco Ativo</span>
            </div>
          </div>
          <div class="m2-stat-card">
            <div class="m2-stat-icon" style="background:var(--accent-green-soft); color:var(--accent-green);">${icon('check-circle', 20)}</div>
            <div class="m2-stat-data">
              <span class="m2-stat-value">${qList.length > 0 ? '100%' : '0%'}</span>
              <span class="m2-stat-label">Com Gabarito Comentado</span>
            </div>
          </div>
          <div class="m2-stat-card">
            <div class="m2-stat-icon" style="background:var(--accent-teal-soft); color:var(--accent-teal);">${icon('sparkles', 20)}</div>
            <div class="m2-stat-data">
              <span class="m2-stat-value">Ativo</span>
              <span class="m2-stat-label">Filtro Antialucinação IA</span>
            </div>
          </div>
          <div class="m2-stat-card">
            <div class="m2-stat-icon" style="background:var(--accent-rose-soft); color:var(--accent-rose);">${icon('flag', 20)}</div>
            <div class="m2-stat-data">
              <span class="m2-stat-value">${(window.M2Data.reportedQuestions || []).length}</span>
              <span class="m2-stat-label">Reportes de Moderação</span>
            </div>
          </div>
        </div>

        <!-- Barra de Busca e Filtros das Questões -->
        <div style="display:flex; gap:10px; align-items:center; margin-bottom:16px; flex-wrap:wrap; background:var(--bg-card); padding:12px 16px; border-radius:var(--radius-md); border:1px solid var(--border-color);">
          <div style="flex:1; min-width:220px; position:relative;">
            <input type="text" class="m2-field-input" data-action="mentor-filter-search" data-screen="mentor-questions" placeholder="Buscar por enunciado da questão..." value="${escapeHtml(filterState.search || '')}" style="width:100%; padding:8px 12px; border-radius:var(--radius-sm); border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-main);">
          </div>
          <div style="min-width:160px;">
            <select class="m2-field-input" data-action="mentor-filter-subject" data-screen="mentor-questions" style="width:100%; padding:8px 10px; border-radius:var(--radius-sm); border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-main);">
              <option value="">Todas as matérias</option>
              ${questionSubjects.map(name => `<option value="${escapeHtml(name)}" ${filterState.subject === name ? 'selected' : ''}>${escapeHtml(name)}</option>`).join('')}
            </select>
          </div>
          <div style="min-width:140px;">
            <select class="m2-field-input" data-action="mentor-filter-difficulty" data-screen="mentor-questions" style="width:100%; padding:8px 10px; border-radius:var(--radius-sm); border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-main);">
              <option value="">Todas as dificuldades</option>
              <option value="Fácil" ${filterState.difficulty === 'Fácil' ? 'selected' : ''}>Fácil</option>
              <option value="Média" ${filterState.difficulty === 'Média' ? 'selected' : ''}>Média</option>
              <option value="Difícil" ${filterState.difficulty === 'Difícil' ? 'selected' : ''}>Difícil</option>
            </select>
          </div>
          <div style="min-width:150px;">
            <select class="m2-field-input" data-action="mentor-filter-status" data-screen="mentor-questions" style="width:100%; padding:8px 10px; border-radius:var(--radius-sm); border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-main);">
              <option value="">Todos os estados</option>
              <option value="em_revisao" ${filterState.content_status === 'em_revisao' ? 'selected' : ''}>Em revisao</option>
              <option value="publicado" ${filterState.content_status === 'publicado' ? 'selected' : ''}>Publicado</option>
              <option value="bloqueado" ${filterState.content_status === 'bloqueado' ? 'selected' : ''}>Bloqueado</option>
            </select>
          </div>
        </div>

        ${Number(meta?.total || 0) > 0 ? `
          <div style="display:flex; justify-content:flex-end; margin:-4px 0 12px;">
            <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="toggle-all-filtered-questions">
              ${icon(allMatchingSelected ? 'check-square' : 'layers', 14)} ${allMatchingSelected ? `Todas as ${selectedQuestionCount} questões selecionadas` : `Selecionar todas as ${meta.total} questões (todas as páginas)`}
            </button>
          </div>
        ` : ''}

        <!-- Tabela das Questões Cadastradas -->
        <div class="m2-card">
          <div class="m2-card-header">
            <span class="m2-card-title">${icon('list-tree', 18)} Questões Cadastradas no Concurso Ativo (${escapeHtml(activeContestName)})</span>
            <span class="m2-pill m2-pill-teal">Exibindo ${qList.length} de ${meta ? meta.total : qList.length}</span>
          </div>

          <div class="m2-table-wrapper">
            <table class="m2-table">
              <thead>
                <tr>
                  <th style="width:36px;"><input type="checkbox" id="m2-select-all-questions" data-action="toggle-all-questions" title="Selecionar página atual" ${qList.length > 0 && qList.every(q => allMatchingSelected ? !excludedQuestionIds.includes(String(q.id)) : (state.selectedQuestions || []).includes(String(q.id))) ? 'checked' : ''}></th>
                  <th>Código</th>
                  <th>Disciplina / Assunto</th>
                  <th>Enunciado Resumido</th>
                  <th>Gabarito</th>
                  <th>Nível</th>
                  <th>Curadoria</th>
                  <th>Público</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${qList.length === 0 ? `
                  <tr>
                    <td colspan="9" style="text-align:center; padding:32px; color:var(--text-muted);">
                      Nenhuma questão encontrada com os filtros informados. Use "Nova Questão" ou "Importar por IA / JSON".
                    </td>
                  </tr>
                ` : qList.map((q, idx) => `
                  <tr>
                    <td><input type="checkbox" class="m2-question-checkbox" value="${q.id}" data-action="toggle-question-select" ${(allMatchingSelected ? !excludedQuestionIds.includes(String(q.id)) : (state.selectedQuestions || []).includes(String(q.id))) ? 'checked' : ''}></td>
                    <td><strong>#${Number(q.id) || q.id}</strong></td>
                    <td>
                      <strong style="color:var(--text-main); display:block;">${escapeHtml(q.subjectName || q.subject || 'Geral')}</strong>
                      <span style="font-size:11px; color:var(--text-muted);">${escapeHtml(q.topicName || q.topic || '')}</span>
                    </td>
                    <td>
                      <span style="font-size:12px; color:var(--text-main); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
                        ${escapeHtml(q.statement || q.prompt || '')}
                      </span>
                    </td>
                    <td>
                      <span class="m2-pill m2-pill-green" style="font-weight:800;">Opção ${escapeHtml(q.answer || q.correct_answer || 'A')}</span>
                    </td>
                    <td>
                      <span class="m2-pill m2-pill-gray">${escapeHtml(q.difficulty || 'Média')}</span>
                    </td>
                    <td><span class="m2-pill ${q.content_status === 'publicado' ? 'm2-pill-green' : q.content_status === 'bloqueado' ? 'm2-pill-rose' : 'm2-pill-amber'}">${q.content_status === 'publicado' ? 'Publicado' : q.content_status === 'bloqueado' ? 'Bloqueado' : 'Em revisao'}</span></td>
                    <td>
                      ${renderAudienceBadge(q.targets)}
                    </td>
                    <td>
                      <div style="display:flex; gap:6px;">
                        <button type="button" class="m2-btn-icon" data-action="open-manage-audience" data-id="${q.id}" data-type="question" title="Definir Público-Alvo">${icon('users', 14)}</button>
                        <button type="button" class="m2-btn-icon" data-action="edit-question" data-id="${q.id}" title="Editar Questão">${icon('edit', 14)}</button>
                        <button type="button" class="m2-btn-icon" data-action="set-content-status" data-content-type="question" data-id="${q.id}" data-status="${q.content_status === 'publicado' ? 'em_revisao' : 'publicado'}" title="${q.content_status === 'publicado' ? 'Enviar para revisao' : 'Publicar questao'}">${icon(q.content_status === 'publicado' ? 'eye-off' : 'check-circle', 14)}</button>
                        <button type="button" class="m2-btn-icon" style="color:var(--accent-rose);" data-action="delete-question" data-id="${q.id}" title="Excluir Questão">${icon('trash', 14)}</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
        ${selectedQuestionCount > 0 ? `
          <div style="position:fixed; bottom:24px; left:50%; transform:translateX(-50%); background:var(--bg-card); border:1px solid var(--border-color); box-shadow:0 12px 36px rgba(0,0,0,0.4); padding:10px 20px; border-radius:999px; display:flex; align-items:center; gap:16px; z-index:1000;">
            <span style="font-size:13px; color:var(--text-main); font-weight:600;">
              ${icon('check-square', 16, 'text-teal')} <strong>${selectedQuestionCount}</strong> questões selecionadas
            </span>
            <button type="button" class="m2-btn m2-btn-sm" style="background:var(--accent-rose); color:#fff;" data-action="bulk-delete-questions">
              ${icon('trash', 14)} Excluir Selecionadas
            </button>
            <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" data-action="clear-selected-questions">
              Cancelar
            </button>
          </div>
        ` : ''}
        ${paging}
      </div>
    `;
  }

  // M12: Baralhos do Mentor
export function viewMentorFlashcards() {
    const decks = window.M2Data.flashcardDecks || [];
    const paging = mentorPagination('mentor-flashcards');
    const filterState = window.M2Data.mentorListState?.['mentor-flashcards']?.filters || {};
    const meta = window.M2Data.mentorListState?.['mentor-flashcards']?.meta;

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Baralhos Oficiais</span>
            <h1 class="m2-page-title">Gestão de Flashcards Oficiais</h1>
            <p class="m2-page-subtitle">Crie baralhos e distribua para os alunos com sincronização automática ou importe lotes gerados por IA.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="m2-btn m2-btn-secondary" data-action="open-json-import-modal" data-mode="flashcards">
              ${icon('sparkles', 16)} Importar por IA / JSON
            </button>
            <button type="button" class="m2-btn m2-btn-secondary" data-action="copy-import-prompt" data-mode="flashcards">
              ${icon('copy', 14)} Copiar Prompt IA
            </button>
            <button type="button" class="m2-btn m2-btn-primary" data-action="create-mentor-deck">
              ${icon('plus', 16)} Criar Novo Baralho
            </button>
          </div>
        </div>

        <!-- Barra de Busca de Flashcards -->
        <div style="display:flex; gap:10px; align-items:center; margin-bottom:16px; background:var(--bg-card); padding:12px 16px; border-radius:var(--radius-md); border:1px solid var(--border-color);">
          <div style="flex:1; position:relative;">
            <input type="text" class="m2-field-input" data-action="mentor-filter-search" data-screen="mentor-flashcards" placeholder="Buscar baralho por título..." value="${escapeHtml(filterState.search || '')}" style="width:100%; padding:8px 12px; border-radius:var(--radius-sm); border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-main);">
          </div>
        </div>

        ${decks.length === 0 ? `
          <div class="m2-card" style="text-align:center; padding:48px 24px;">
            <div style="width:48px; height:48px; border-radius:50%; background:var(--bg-surface); display:grid; place-items:center; margin:0 auto 12px; color:var(--accent-teal);">
              ${icon('rotate-3d', 24)}
            </div>
            <h3 style="font-size:18px; font-weight:700;">Nenhum baralho oficial encontrado</h3>
            <p style="font-size:13px; color:var(--text-muted); margin:6px auto 16px; max-width:440px;">
              Crie baralhos com cartões de repetição espaçada (FSRS/SM-2) ou importe via JSON para distribuir para as turmas.
            </p>
            <button type="button" class="m2-btn m2-btn-primary" data-action="create-mentor-deck">
              ${icon('plus', 16)} Criar Primeiro Baralho
            </button>
          </div>
        ` : `
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(320px, 1fr)); gap:16px;">
            ${decks.map(deck => {
              const deckTotalCards = (Array.isArray(deck.cards) && deck.cards.length > 0)
                ? deck.cards.length
                : (Number(deck.cards_count) || Number(deck.totalCards) || 0);

              return `
              <div class="m2-card" style="display:flex; flex-direction:column; justify-content:space-between;">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:6px; flex-wrap:wrap;">
                    <span class="m2-pill m2-pill-teal">${escapeHtml(deck.subject || 'Geral')}</span>
                    <div style="display:flex; align-items:center; gap:6px;">
                      <span class="m2-pill ${deck.isShared ? 'm2-pill-green' : 'm2-pill-gray'}">${deck.isShared ? 'Oficial / Sincronizado' : 'Privado'}</span>
                      ${renderAudienceBadge(deck.targets)}
                    </div>
                  </div>
                  <h3 style="font-size:16px; font-weight:700; color:var(--text-main); margin-bottom:4px;">${escapeHtml(deck.title || deck.name || '')}</h3>
                  <span style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:12px;">Autor: ${escapeHtml(deck.author || 'Mentor')}</span>
                  <span class="m2-pill ${deck.content_status === 'publicado' ? 'm2-pill-green' : deck.content_status === 'bloqueado' ? 'm2-pill-rose' : 'm2-pill-amber'}">${deck.content_status === 'publicado' ? 'Publicado' : deck.content_status === 'bloqueado' ? 'Bloqueado' : 'Em revisao'}</span>

                  <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; background:var(--bg-app); padding:10px; border-radius:var(--radius-md); font-size:11px; text-align:center;">
                    <div>
                      <span style="color:var(--text-muted); display:block;">Total</span>
                      <strong style="font-size:14px; color:var(--text-main);">${deckTotalCards}</strong>
                    </div>
                    <div>
                      <span style="color:var(--text-muted); display:block;">Vencidos</span>
                      <strong style="font-size:14px; color:var(--accent-amber);">${Number(deck.dueCards) || 0}</strong>
                    </div>
                    <div>
                      <span style="color:var(--text-muted); display:block;">Retenção</span>
                      <strong style="font-size:14px; color:var(--accent-green);">${Number(deck.retentionRate) || 0}%</strong>
                    </div>
                  </div>
                </div>

                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:14px; pt:8px; border-top:1px solid var(--border-color);">
                  <div style="display:flex; gap:6px;">
                    <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" data-action="open-deck-editor" data-id="${deck.id}">
                      ${icon('edit', 14)} Cartões (${deckTotalCards})
                    </button>
                    <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" data-action="set-content-status" data-content-type="flashcard_deck" data-id="${deck.id}" data-status="${deck.content_status === 'publicado' ? 'em_revisao' : 'publicado'}">${deck.content_status === 'publicado' ? 'Revisar' : 'Publicar'}</button>
                    <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" data-action="open-manage-audience" data-id="${deck.id}" data-type="flashcard_deck" title="Definir Público-Alvo">
                      ${icon('users', 14)}
                    </button>
                    <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" data-action="edit-mentor-deck" data-id="${deck.id}" title="Configurações do Baralho">
                      ${icon('settings', 14)}
                    </button>
                    <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" style="color:var(--accent-rose);" data-action="delete-mentor-deck" data-id="${deck.id}" title="Excluir Baralho">
                      ${icon('trash', 14)}
                    </button>
                  </div>
                  <button type="button" class="m2-btn m2-btn-sm m2-btn-primary" data-action="open-json-import-modal" data-mode="flashcards">
                    + Importar
                  </button>
                </div>
              </div>
            `;
            }).join('')}
          </div>
        `}
        ${paging}
      </div>
    `;
  }

  // M12.1: gestão de cartões do mentor, separada da sessão de revisão do aluno.
export function viewMentorDeckEditor() {
    const decks = window.M2Data.flashcardDecks || [];
    const deck = decks.find(item => String(item.id) === String(state.activeDeckId));

    if (!deck) {
      return `<div class="m2-content"><div class="m2-page-header"><div class="m2-page-title-group"><span class="m2-eyebrow">Baralhos Oficiais</span><h1 class="m2-page-title">Baralho não encontrado</h1><p class="m2-page-subtitle">O baralho não está mais disponível na lista atual.</p></div><button type="button" class="m2-btn m2-btn-secondary" data-nav="mentor-flashcards">Voltar aos baralhos</button></div></div>`;
    }

    const cards = Array.isArray(deck.cards) ? deck.cards : [];
    const cardCount = `${cards.length} ${cards.length === 1 ? 'cartão' : 'cartões'}`;
    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Editor de Baralho</span>
            <h1 class="m2-page-title">${escapeHtml(deck.title || deck.name || 'Baralho')}</h1>
            <p class="m2-page-subtitle">${cardCount} · ${escapeHtml(deck.subject || 'Geral')}. Crie e atualize os cartões distribuídos aos alunos.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="m2-btn m2-btn-secondary" data-nav="mentor-flashcards">Voltar aos baralhos</button>
            <button type="button" class="m2-btn m2-btn-primary" data-action="create-mentor-card" data-deck-id="${escapeHtml(deck.id)}">${icon('plus', 16)} Novo cartão</button>
          </div>
        </div>
        ${cards.length === 0 ? `
          <div class="m2-card" style="text-align:center; padding:48px 24px;">
            <div style="width:48px; height:48px; border-radius:50%; background:var(--bg-surface); display:grid; place-items:center; margin:0 auto 12px; color:var(--accent-teal);">${icon('layers', 24)}</div>
            <h2 style="font-size:18px; margin:0 0 8px;">Este baralho ainda não tem cartões</h2>
            <p style="color:var(--text-muted); margin:0 auto 16px; max-width:460px;">Adicione o primeiro cartão com frente, verso e uma dica opcional.</p>
            <button type="button" class="m2-btn m2-btn-primary" data-action="create-mentor-card" data-deck-id="${escapeHtml(deck.id)}">${icon('plus', 16)} Adicionar cartão</button>
          </div>
        ` : `<div style="display:grid; gap:12px;">
          <div style="display:flex; align-items:center; gap:8px; padding:0 4px;">
            <input type="checkbox" data-action="toggle-all-flashcards" ${cards.length > 0 && (state.selectedFlashcards || []).length === cards.length ? 'checked' : ''} aria-label="Selecionar todos os cartões exibidos">
            <span style="font-size:12px; color:var(--text-muted);">Selecionar todos os cartões exibidos</span>
          </div>
          ${cards.map((card, index) => `
            <article class="m2-card" style="padding:18px;">
              <div style="display:flex; justify-content:space-between; gap:16px; align-items:flex-start;">
                <input type="checkbox" data-action="toggle-flashcard-select" data-card-id="${escapeHtml(card.id)}" aria-label="Selecionar cartão ${index + 1}" ${(state.selectedFlashcards || []).includes(String(card.id)) ? 'checked' : ''}>
                <div style="min-width:0; flex:1;">
                  <span class="m2-eyebrow">Cartão ${index + 1}</span>
                  <div class="m2-grid-split" style="margin-top:10px; gap:12px;">
                    <div><strong style="font-size:12px; color:var(--text-muted);">Frente</strong><p style="margin:5px 0 0; white-space:pre-wrap;">${plainTextWithBreaks(card.front || '')}</p></div>
                    <div><strong style="font-size:12px; color:var(--text-muted);">Verso</strong><p style="margin:5px 0 0; white-space:pre-wrap;">${plainTextWithBreaks(card.back || '')}</p></div>
                  </div>
                  ${card.hint ? `<p style="font-size:12px; color:var(--text-muted); margin:12px 0 0;"><strong>Dica:</strong> ${escapeHtml(card.hint)}</p>` : ''}
                </div>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="edit-mentor-card" data-card-id="${escapeHtml(card.id)}" data-deck-id="${escapeHtml(deck.id)}">${icon('edit', 14)} Editar</button>
                  <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" style="color:var(--accent-rose);" data-action="delete-mentor-card" data-card-id="${escapeHtml(card.id)}" data-deck-id="${escapeHtml(deck.id)}">${icon('trash', 14)}</button>
                </div>
              </div>
            </article>`).join('')}
        </div>`}
        ${(state.selectedFlashcards || []).length > 0 ? `
          <div style="position:fixed; bottom:24px; left:50%; transform:translateX(-50%); background:var(--bg-card); border:1px solid var(--border-color); box-shadow:0 12px 36px rgba(0,0,0,0.4); padding:10px 20px; border-radius:999px; display:flex; align-items:center; gap:16px; z-index:1000;">
            <span style="font-size:13px; color:var(--text-main); font-weight:600;">${icon('check-square', 16, 'text-teal')} <strong>${state.selectedFlashcards.length}</strong> cartões selecionados</span>
            <button type="button" class="m2-btn m2-btn-sm" style="background:var(--accent-rose); color:#fff;" data-action="bulk-delete-flashcards">${icon('trash', 14)} Excluir Selecionados</button>
            <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" data-action="clear-selected-flashcards">Cancelar</button>
          </div>
        ` : ''}
      </div>`;
  }

  // M13: Materiais do Mentor
export function viewMentorMaterials() {
    const materials = window.M2Data.materials || [];
    const paging = mentorPagination('mentor-materials');
    const filterState = window.M2Data.mentorListState?.['mentor-materials']?.filters || {};
    const meta = window.M2Data.mentorListState?.['mentor-materials']?.meta;

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Materiais Didáticos</span>
            <h1 class="m2-page-title">Upload de Materiais & PDFs</h1>
            <p class="m2-page-subtitle">Vincule apostilas, resumos e leis esquematizadas aos tópicos do edital.</p>
          </div>
          <button type="button" class="m2-btn m2-btn-primary" data-action="upload-material">
            ${icon('upload', 16)} Novo Upload
          </button>
        </div>

        <!-- Barra de Busca e Filtro de Pasta de Materiais -->
        <div style="display:flex; gap:10px; align-items:center; margin-bottom:16px; flex-wrap:wrap; background:var(--bg-card); padding:12px 16px; border-radius:var(--radius-md); border:1px solid var(--border-color);">
          <div style="flex:1; min-width:220px; position:relative;">
            <input type="text" class="m2-field-input" data-action="mentor-filter-search" data-screen="mentor-materials" placeholder="Buscar material por título..." value="${escapeHtml(filterState.search || '')}" style="width:100%; padding:8px 12px; border-radius:var(--radius-sm); border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-main);">
          </div>
          <div style="min-width:180px;">
            <input type="text" class="m2-field-input" data-action="mentor-filter-folder" data-screen="mentor-materials" placeholder="Filtrar por pasta/tópico..." value="${escapeHtml(filterState.folder || '')}" style="width:100%; padding:8px 12px; border-radius:var(--radius-sm); border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-main);">
          </div>
        </div>

        ${materials.length === 0 ? `
          <div class="m2-card" style="text-align:center; padding:48px 24px;">
            <div style="width:48px; height:48px; border-radius:50%; background:var(--bg-surface); display:grid; place-items:center; margin:0 auto 12px; color:var(--accent-teal);">
              ${icon('upload', 24)}
            </div>
            <h3 style="font-size:18px; font-weight:700;">Nenhum material didático encontrado</h3>
            <p style="font-size:13px; color:var(--text-muted); margin:6px auto 16px; max-width:440px;">
              Envie PDFs, resumos e esquemas para que os alunos possam baixar no painel de estudos.
            </p>
            <button type="button" class="m2-btn m2-btn-primary" data-action="upload-material">
              ${icon('upload', 16)} Fazer Upload de Material
            </button>
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:12px;">
            ${materials.map(m => `
              <div class="m2-card" style="flex-direction:row; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
                <div>
                  <strong style="font-size:14px; color:var(--text-main);">${escapeHtml(m.title)}</strong>
                  <div style="display:flex; align-items:center; gap:8px; margin-top:4px; flex-wrap:wrap;">
                    <span style="font-size:12px; color:var(--text-muted);">${escapeHtml(m.folder || m.topic || 'Geral')} · ${escapeHtml(m.file_name || m.size || m.type || '')}</span>
                    ${renderAudienceBadge(m.targets)}
                  </div>
                </div>
                <div style="display:flex; gap:6px; align-items:center;">
                  <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="download-material" data-id="${m.id}" data-url="${escapeHtml(m.url || m.external_url || '')}">Baixar</button>
                  <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="open-manage-audience" data-id="${m.id}" data-type="material" title="Definir Público-Alvo">${icon('users', 14)} Público</button>
                  <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="edit-material" data-id="${m.id}">${icon('edit', 14)} Editar</button>
                  <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" style="color:var(--accent-rose);" data-action="delete-material" data-id="${m.id}">${icon('trash', 14)}</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
        ${paging}
      </div>
    `;
  }

  // M14: Simulados do Mentor
export function viewMentorMockExams() {
    const mocks = window.M2Data.mockExams || [];
    const officialMocks = state.officialMocks || [];
    const mockCatalog = window.M2Data.mockCatalog || [];

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Provas e Agendamentos</span>
            <h1 class="m2-page-title">Configuração de Simulados</h1>
            <p class="m2-page-subtitle">Cadastre simulados com PDF simples, defina gratuidade ou venda via Checkout Getfy e gerencie provas oficiais.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="m2-btn m2-btn-primary" data-action="open-mock-catalog-modal">${icon('plus', 16)} Novo Simulado PDF / Checkout</button>
            <button type="button" class="m2-btn m2-btn-secondary" data-action="load-official-mocks">${icon('refresh-cw', 16)} Atualizar oficiais</button>
            <button type="button" class="m2-btn m2-btn-secondary" data-action="open-official-mock-modal">${icon('award', 16)} Publicar oficial</button>
          </div>
        </div>

        <div class="m2-card" style="margin-bottom:16px;">
          <div class="m2-card-header">
            <div>
              <h2 style="font-size:18px;font-weight:700;">Simulados em PDF & Checkout Getfy</h2>
              <p style="font-size:13px;color:var(--text-muted);margin-top:4px;">Disponibilize o PDF para download gratuito ou configure valor para compra via Checkout Getfy.</p>
            </div>
            <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-action="open-mock-catalog-modal">${icon('plus', 14)} Cadastrar Simulado</button>
          </div>
          ${mockCatalog.length === 0 ? `
            <p class="m2-empty-inline">Nenhum simulado em PDF cadastrado ainda. Clique em "Cadastrar Simulado" para enviar um PDF e definir se é gratuito ou pago.</p>
          ` : `
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${mockCatalog.map(mc => `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;padding:14px;border:1px solid var(--border-color);border-radius:10px;flex-wrap:wrap;">
                  <div>
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                      <strong style="font-size:15px;">${escapeHtml(mc.title)}</strong>
                      ${mc.is_paid
                        ? `<span class="m2-pill m2-pill-amber">Pago · R$ ${Number(mc.price || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>`
                        : `<span class="m2-pill m2-pill-green">Gratuito</span>`}
                      ${mc.has_pdf
                        ? `<span class="m2-pill m2-pill-teal">PDF anexado</span>`
                        : `<span class="m2-pill">Sem PDF</span>`}
                    </div>
                    <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">
                      ${[mc.board_style, mc.questions_count ? `${mc.questions_count} questões` : null, mc.time_minutes ? `${mc.time_minutes} min` : null].filter(Boolean).join(' · ') || 'Simulado'}
                      ${mc.checkout_url ? ` · Checkout: <a href="${escapeHtml(mc.checkout_url)}" target="_blank" style="color:var(--accent-teal);text-decoration:underline;">${escapeHtml(mc.checkout_url)}</a>` : ''}
                    </div>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    ${mc.download_url ? `<a href="${escapeHtml(mc.download_url)}" class="m2-btn m2-btn-secondary m2-btn-sm" target="_blank">${icon('download', 14)} PDF</a>` : ''}
                    <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="edit-mock-catalog" data-id="${escapeHtml(mc.id)}">${icon('edit', 14)} Editar</button>
                    <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" style="color:var(--accent-rose);" data-action="delete-mock-catalog" data-id="${escapeHtml(mc.id)}">${icon('trash', 14)}</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <div class="m2-card" style="margin-bottom:16px;">
          <div class="m2-card-header"><div><h2 style="font-size:18px;font-weight:700;">Simulados oficiais publicados</h2><p style="font-size:13px;color:var(--text-muted);margin-top:4px;">Cada resultado considera apenas alunos que aderiram ao ranking da turma.</p></div></div>
          ${officialMocks.length === 0 ? '<p class="m2-empty-inline">Ainda n?o h? simulados oficiais carregados. Use ?Atualizar oficiais? para consultar os publicados ou crie o primeiro.</p>' : `<div style="display:flex;flex-direction:column;gap:10px;">${officialMocks.map(mock => `<div style="display:flex;justify-content:space-between;align-items:center;gap:14px;padding:12px;border:1px solid var(--border-color);border-radius:10px;flex-wrap:wrap;"><div><strong>${escapeHtml(mock.name)}</strong><div style="font-size:13px;color:var(--text-muted);margin-top:4px;">${escapeHtml(mock.cohort_name)} ? ${mock.questions_count} quest?es ? ${mock.completed_count}/${mock.students_count} conclu?ram ? at? ${mock.max_attempts} tentativa(s)</div></div><button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="view-official-ranking" data-official-id="${escapeHtml(mock.id)}" data-name="${escapeHtml(mock.name)}">${icon('trophy', 14)} Ver ranking</button></div>`).join('')}</div>`}
        </div>

        ${mocks.length === 0 ? `<div class="m2-card" style="text-align:center; padding:36px 24px;"><h3 style="font-size:18px; font-weight:700;">Nenhum simulado individual carregado</h3><p style="font-size:13px; color:var(--text-muted); margin:6px auto 16px; max-width:440px;">Crie um simulado individual ou publique uma prova oficial para a turma.</p><button type="button" class="m2-btn m2-btn-primary" data-action="create-mock">${icon('plus', 16)} Criar Simulado</button></div>` : `<div style="display:flex; flex-direction:column; gap:16px;">${mocks.map(mock => `<div class="m2-card"><div class="m2-card-header"><div><h2 style="font-size:18px; font-weight:700;">${escapeHtml(mock.title || mock.name || 'Simulado')}</h2><span style="font-size:12px; color:var(--text-muted);">${escapeHtml(mock.boardStyle || 'Geral')} ? ${mock.questionsCount || 0} Quest?es</span></div><div style="display:flex; gap:6px;"><button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="edit-mock" data-id="${escapeHtml(mock.id)}">${icon('edit', 14)} Editar</button><button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" style="color:var(--accent-rose);" data-action="delete-mock" data-id="${escapeHtml(mock.id)}">${icon('trash', 14)}</button></div></div></div>`).join('')}</div>`}
      </div>
    `;
  }

  // M15: Metas e Desafios
export function viewMentorGoals() {
    const goals = window.M2Data.goals || [];

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Engajamento</span>
            <h1 class="m2-page-title">Metas & Desafios da Turma</h1>
            <p class="m2-page-subtitle">Atribua metas semanais ou desafios de fim de semana para impulsionar a constância.</p>
          </div>
          <button type="button" class="m2-btn m2-btn-primary" data-action="create-goal">
            ${icon('plus', 16)} Atribuir Nova Meta
          </button>
        </div>

        ${goals.length === 0 ? `
          <div class="m2-card" style="text-align:center; padding:48px 24px;">
            <div style="width:48px; height:48px; border-radius:50%; background:var(--bg-surface); display:grid; place-items:center; margin:0 auto 12px; color:var(--accent-teal);">
              ${icon('target', 24)}
            </div>
            <h3 style="font-size:18px; font-weight:700;">Nenhuma meta atribuída à turma</h3>
            <p style="font-size:13px; color:var(--text-muted); margin:6px auto 16px; max-width:440px;">
              Crie metas semanais (ex: 200 questões, 15 horas líquidas) para engajar os alunos.
            </p>
            <button type="button" class="m2-btn m2-btn-primary" data-action="create-goal">
              ${icon('plus', 16)} Atribuir Meta
            </button>
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:12px;">
            ${goals.map(g => `
              <div class="m2-card" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                <div>
                  <div style="display:flex; align-items:center; gap:8px;">
                    <strong style="font-size:15px; color:var(--text-main);">${escapeHtml(g.title || g.name || 'Meta')}</strong>
                    ${g.is_challenge ? `<span class="m2-pill m2-pill-amber">Desafio</span>` : ''}
                  </div>
                  <span style="font-size:12px; color:var(--text-muted); display:block; margin-top:4px;">
                    Meta: <strong>${g.target} ${escapeHtml(g.unit || g.metric || '')}</strong> · Progresso: <strong>${g.progress || 0}/${g.target} (${Math.round(((g.progress || 0) / (g.target || 1)) * 100)}%)</strong>
                  </span>
                </div>
                <button type="button" class="m2-btn m2-btn-sm m2-btn-secondary" style="color:var(--accent-rose); border-color:var(--accent-rose);" data-action="delete-goal" data-id="${g.id}">
                  ${icon('x', 14)} Excluir Meta
                </button>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  }

  // M16: Feedbacks & Correção de Redações
export function viewMentorFeedback() {
    const feedbacks = window.M2Data.mentorFeedbacks || [];
    const essaySubmissions = window.M2Data.mentorEssaySubmissions || [];

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Canal Direto & Avaliações</span>
            <h1 class="m2-page-title">Feedbacks & Correção Pedagógica</h1>
            <p class="m2-page-subtitle">Avalie redações submetidas pelos alunos e responda orientações pedagógicas.</p>
          </div>
        </div>

        <!-- Seção 1: Redações Submetidas para Correção -->
        <div class="m2-card" style="margin-bottom:20px;">
          <div class="m2-card-header">
            <span class="m2-card-title">${icon('file-text', 18)} Redações Enviadas pelos Alunos</span>
            <span class="m2-pill m2-pill-teal">${essaySubmissions.length} redações</span>
          </div>

          ${essaySubmissions.length === 0 ? `
            <div style="text-align:center; padding:32px 16px; color:var(--text-muted);">
              <div style="color:var(--accent-teal); margin-bottom:8px;">${icon('award', 28)}</div>
              <strong>Nenhuma redação enviada para correção no momento</strong>
              <p style="font-size:12px; margin-top:4px;">Quando os alunos submeterem textos no módulo de Redações Discursivas, elas aparecerão aqui para avaliação e atribuição de nota.</p>
            </div>
          ` : `
            <div class="m2-table-wrapper">
              <table class="m2-table">
                <thead>
                  <tr>
                    <th>Aluno</th>
                    <th>Tema da Proposta</th>
                    <th>Extensão</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  ${essaySubmissions.map(sub => `
                    <tr>
                      <td>
                        <strong>${escapeHtml(sub.student_name || 'Aluno')}</strong>
                        <span style="display:block; font-size:11px; color:var(--text-muted);">ID: #${sub.student_id || sub.id}</span>
                      </td>
                      <td>
                        <strong style="color:var(--text-main);">${escapeHtml(sub.essay_title || 'Proposta de Redação')}</strong>
                        <span style="display:block; font-size:11px; color:var(--text-muted);">${sub.submitted_at ? new Date(sub.submitted_at).toLocaleDateString('pt-BR') : 'Enviado'}</span>
                      </td>
                      <td>
                        <span class="m2-pill m2-pill-gray">${Number(sub.word_count) || 0} palavras</span>
                      </td>
                      <td>
                        ${sub.status === 'graded' ? `
                          <span class="m2-pill m2-pill-green">Corrigida (${Number(sub.total_score)} pts)</span>
                        ` : `
                          <span class="m2-pill m2-pill-amber">Aguardando Correção</span>
                        `}
                      </td>
                      <td>
                        <button type="button" class="m2-btn m2-btn-sm ${sub.status === 'graded' ? 'm2-btn-secondary' : 'm2-btn-primary'}" data-action="open-grade-essay" data-id="${sub.id}">
                          ${sub.status === 'graded' ? 'Reavaliar' : 'Avaliar e Dar Nota'}
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>

        <!-- Seção 2: Feedbacks e Anotações -->
        <div class="m2-card">
          <div class="m2-card-header">
            <span class="m2-card-title">${icon('message-square', 18)} Anotações e Atendimento</span>
            <span class="m2-pill m2-pill-teal">${feedbacks.length} feedbacks</span>
          </div>

          ${feedbacks.length === 0 ? `
            <div style="text-align:center; padding:32px 16px; color:var(--text-muted);">
              <div style="color:var(--accent-teal); margin-bottom:8px;">${icon('message-square', 28)}</div>
              <strong>Nenhum feedback pendente</strong>
              <p style="font-size:12px; margin-top:4px;">Quando os alunos compartilharem notas de estudo ou solicitarem orientação pedagógica, as notificações aparecerão aqui.</p>
            </div>
          ` : `
            <div style="display:flex; flex-direction:column; gap:12px; margin-top:12px;">
              ${feedbacks.map(f => `
                <div class="m2-card" style="background:var(--bg-app); border:1px solid var(--border-color);">
                  <div style="display:flex; justify-content:space-between; align-items:center;">
                    <p style="font-size:13px; color:var(--text-muted); margin:0;">
                      O(A) aluno(a) <strong>${escapeHtml(f.studentName || 'Aluno')}</strong> compartilhou uma anotação com você.
                    </p>
                    ${f.reply ? `<span class="m2-pill m2-pill-green">Respondido</span>` : `<span class="m2-pill m2-pill-amber">Pendente</span>`}
                  </div>
                  ${f.message ? `<div style="margin:8px 0; font-size:13px; color:var(--text-main); font-style:italic;">"${escapeHtml(f.message)}"</div>` : ''}
                  ${f.reply ? `<div style="margin:8px 0; font-size:12px; color:var(--accent-teal);"><strong>Sua resposta:</strong> ${escapeHtml(f.reply)}</div>` : ''}
                  <div style="margin-top:8px;">
                    <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-action="open-shared-note" data-id="${f.id}">${f.reply ? 'Atualizar Resposta' : 'Responder Feedback'}</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  }

  // M17: Estatísticas Exclusivas do Mentor & Exportação
export function viewMentorReports() {
    const analytics = window.M2Data.mentorAnalytics || {};
    const summary = analytics.summary || { total_students: 0, most_active_count: 0, less_active_count: 0, never_opened_count: 0 };
    const byOrigin = Array.isArray(analytics.by_origin) ? analytics.by_origin : [];
    const allStudents = Array.isArray(analytics.students) ? analytics.students : [];
    const activeSegment = state.analyticsSegment || 'all';
    const filtered = activeSegment === 'all'
      ? allStudents
      : allStudents.filter(st => st.segment === activeSegment);

    const segmentLabels = {
      all: 'Todos os alunos',
      most_active: 'Mais ativos',
      less_active: 'Menos ativos',
      never_opened: 'Nunca abertos'
    };

    const segmentPill = seg => {
      if (seg === 'most_active') return '<span class="m2-pill m2-pill-green">Mais ativo</span>';
      if (seg === 'never_opened') return '<span class="m2-pill m2-pill-rose">Nunca aberto</span>';
      return '<span class="m2-pill m2-pill-amber">Menos ativo</span>';
    };

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Exclusivo do Mentor</span>
            <h1 class="m2-page-title">Estatísticas, Origem & Exportação</h1>
            <p class="m2-page-subtitle">Acompanhe a origem dos alunos, nível de engajamento e exporte listas com nome, e-mail e telefone.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="m2-btn m2-btn-primary" data-action="export-analytics-csv" data-segment="${escapeHtml(activeSegment)}">
              ${icon('download', 16)} Exportar ${escapeHtml(segmentLabels[activeSegment] || 'Lista')} (CSV)
            </button>
          </div>
        </div>

        <section class="m2-grid-4" style="margin-bottom:18px;">
          <article class="m2-card"><span class="m2-kpi-label">Total de Alunos</span><strong class="m2-kpi-value">${summary.total_students}</strong></article>
          <article class="m2-card"><span class="m2-kpi-label">Mais Ativos</span><strong class="m2-kpi-value" style="color:var(--accent-green);">${summary.most_active_count}</strong></article>
          <article class="m2-card"><span class="m2-kpi-label">Menos Ativos</span><strong class="m2-kpi-value" style="color:var(--accent-amber);">${summary.less_active_count}</strong></article>
          <article class="m2-card"><span class="m2-kpi-label">Nunca Abertos</span><strong class="m2-kpi-value" style="color:var(--accent-rose);">${summary.never_opened_count}</strong></article>
        </section>

        <section class="m2-card" style="margin-bottom:18px;">
          <div class="m2-card-header">
            <div>
              <h2 class="m2-card-title">Origem dos Alunos</h2>
              <p class="m2-card-subtitle">Distribuição por canal de aquisição, UTM de checkout ou produto de entrada.</p>
            </div>
          </div>
          ${byOrigin.length === 0 ? `<p class="m2-empty-inline">Nenhuma origem registrada ainda.</p>` : `
            <div style="display:grid; gap:10px;">
              ${byOrigin.map(item => `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 12px; border:1px solid var(--border-color); border-radius:10px;">
                  <div style="flex:1;">
                    <strong style="font-size:13px;">${escapeHtml(item.origin)}</strong>
                    <div class="m2-progress-track" style="margin-top:6px; height:6px;">
                      <div class="m2-progress-fill" style="width:${Number(item.percentage || 0)}%;"></div>
                    </div>
                  </div>
                  <div style="text-align:right; min-width:90px;">
                    <strong>${item.count} aluno(s)</strong>
                    <span style="display:block; font-size:11px; color:var(--text-muted);">${item.percentage}%</span>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </section>

        <section class="m2-card">
          <div class="m2-card-header" style="flex-wrap:wrap; gap:12px;">
            <div>
              <h2 class="m2-card-title">Segmentação de Alunos & Exportação</h2>
              <p class="m2-card-subtitle">Filtre e exporte nome, e-mail e telefone por engajamento.</p>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="m2-btn m2-btn-sm ${activeSegment === 'all' ? 'm2-btn-primary' : 'm2-btn-secondary'}" data-action="filter-analytics-segment" data-segment="all">Todos (${summary.total_students})</button>
              <button type="button" class="m2-btn m2-btn-sm ${activeSegment === 'most_active' ? 'm2-btn-primary' : 'm2-btn-secondary'}" data-action="filter-analytics-segment" data-segment="most_active">Mais ativos (${summary.most_active_count})</button>
              <button type="button" class="m2-btn m2-btn-sm ${activeSegment === 'less_active' ? 'm2-btn-primary' : 'm2-btn-secondary'}" data-action="filter-analytics-segment" data-segment="less_active">Menos ativos (${summary.less_active_count})</button>
              <button type="button" class="m2-btn m2-btn-sm ${activeSegment === 'never_opened' ? 'm2-btn-primary' : 'm2-btn-secondary'}" data-action="filter-analytics-segment" data-segment="never_opened">Nunca abertos (${summary.never_opened_count})</button>
            </div>
          </div>

          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px;">
            <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="export-analytics-csv" data-segment="most_active">${icon('download', 13)} Exportar Mais Ativos</button>
            <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="export-analytics-csv" data-segment="less_active">${icon('download', 13)} Exportar Menos Ativos</button>
            <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="export-analytics-csv" data-segment="never_opened">${icon('download', 13)} Exportar Nunca Abertos</button>
          </div>

          <div class="m2-table-wrapper">
            <table class="m2-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Telefone</th>
                  <th>Origem</th>
                  <th>Segmento</th>
                  <th>Horas (7d)</th>
                  <th>Questões</th>
                  <th>Última Atividade</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.length === 0 ? `
                  <tr><td colspan="8" style="text-align:center; padding:24px; color:var(--text-muted);">Nenhum aluno encontrado neste segmento.</td></tr>
                ` : filtered.map(st => `
                  <tr>
                    <td><strong>${escapeHtml(st.name)}</strong></td>
                    <td>${escapeHtml(st.email)}</td>
                    <td>${escapeHtml(st.phone || 'Não informado')}</td>
                    <td>${escapeHtml(st.origin)}</td>
                    <td>${segmentPill(st.segment)}</td>
                    <td>${st.hours_7d}h</td>
                    <td>${st.questions_solved}</td>
                    <td>${escapeHtml(st.last_activity_at || 'Nunca acessou')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;
  }

  // M18: Produtos Getfy
export function viewMentorProducts() {
    const products = window.M2Data.mentorProducts || [];

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Integração Comercial Getfy</span>
            <h1 class="m2-page-title">Produtos & Checkout Getfy</h1>
            <p class="m2-page-subtitle">Configure por produto quais módulos e recursos da Mentoria 2.0 cada produto terá acesso.</p>
          </div>
        </div>

        ${products.length === 0 ? `
          <div class="m2-card" style="text-align:center; padding:48px 24px;">
            <div style="width:48px; height:48px; border-radius:50%; background:var(--bg-surface); display:grid; place-items:center; margin:0 auto 12px; color:var(--accent-teal);">
              ${icon('shopping-bag', 24)}
            </div>
            <h3 style="font-size:18px; font-weight:700;">Nenhum produto Getfy vinculado à Mentoria 2.0</h3>
            <p style="font-size:13px; color:var(--text-muted); margin:6px auto 0; max-width:440px;">
              Habilite a Mentoria 2.0 nos produtos do seu checkout Getfy para que as matrículas sejam sincronizadas automaticamente.
            </p>
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:14px;">
            ${products.map(p => {
              const st = p.settings || {};
              const caps = p.capabilities || [];
              const isQuestionsOnly = caps.includes('questoes') && !caps.includes('edital') && !caps.includes('cronograma');
              const isMockOnly = caps.includes('simulados') && !caps.includes('edital') && !caps.includes('cronograma') && !caps.includes('questoes');
              const accessMode = st.access_mode || (isQuestionsOnly ? 'questions_only' : (isMockOnly ? 'mock_only' : 'full'));
              const modeLabel = accessMode === 'questions_only' ? 'Apenas Questões' : (accessMode === 'mock_only' ? 'Apenas Simulados' : (accessMode === 'custom' ? 'Módulos Personalizados' : 'Mentoria Completa'));

              return `
              <div class="m2-card" style="display:flex; flex-direction:column; gap:12px;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:16px; flex-wrap:wrap;">
                  <div style="flex:1; min-width:260px;">
                    <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
                      <strong style="font-size:16px; color:var(--text-main);">${escapeHtml(p.name || p.title || 'Produto')}</strong>
                      <span class="m2-pill ${p.mentoria2_enabled ? 'm2-pill-teal' : 'm2-pill-gray'}">${p.mentoria2_enabled ? 'Vinculado' : 'Não vinculado'}</span>
                    </div>
                    <span style="font-size:12px; color:var(--text-muted); display:block;">
                      Produto ID: #${escapeHtml(p.id)} · ${p.mentoria2_enabled ? 'Matrículas da Mentoria ativas' : 'Não concede matrícula na Mentoria'}
                    </span>
                  </div>

                  <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:flex-end;">
                    <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-action="open-product-config" data-product-id="${escapeHtml(p.id)}">
                      ${icon('settings', 14)} Configurar Módulos & Acesso
                    </button>
                    <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="${p.mentoria2_enabled ? 'disable-mentoria-product' : 'enable-mentoria-product'}" data-product-id="${escapeHtml(p.id)}">
                      ${p.mentoria2_enabled ? 'Desvincular' : 'Vincular à Mentoria'}
                    </button>
                  </div>
                </div>

                <!-- Detalhes dos Módulos Liberados -->
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; padding-top:8px; border-top:1px solid var(--border-color); font-size:12px;">
                  <span style="color:var(--text-muted); font-weight:600;">Modo de Entrega:</span>
                  <span class="m2-pill m2-pill-violet">${escapeHtml(modeLabel)}</span>
                  ${st.auto_bonus_7d ? `<span class="m2-pill m2-pill-amber">⚡ Bônus 7d Ativo</span>` : ''}
                  ${st.ai_enabled === false ? `<span class="m2-pill m2-pill-rose">🚫 Sem IA</span>` : `<span class="m2-pill m2-pill-teal">✨ Com IA</span>`}
                  ${Array.isArray(st.contest_ids) && st.contest_ids.length > 0 ? `<span class="m2-pill m2-pill-gray">${st.contest_ids.length} Concurso(s) Vinculado(s)</span>` : ''}
                </div>
              </div>
            `;}).join('')}
          </div>
        `}
      </div>
    `;
  }

// Configurações do Mentor
  export function viewMentorSettings() {
    const banner = window.M2Data.mentorship?.student_home_banner || null;
    const logo = window.M2Data.mentorship?.platform_logo || null;
    const branding = window.M2Data.mentorship?.platform_branding || { brand_name: 'Mentoria 2.0', student_area_label: 'Área do Aluno', mentor_panel_label: 'Painel do Mentor' };
    const loginPage = window.M2Data.mentorship?.login_page || {
      title: branding.brand_name || 'Mentoria 2.0', subtitle: 'Entre com seu e-mail e senha para continuar seus estudos.',
      background_image: '', background_color: '#0B0B0C', primary_color: '#D7192A', background_overlay_opacity: 50, template: 'v1'
    };
    const platformColors = window.M2Data.mentorship?.platform_colors || {
      primary: '#0f766e',
      secondary: '#7c3aed',
      sidebar: '#0f172a',
      sidebar_text: '#94a3b8',
      bg_app: '#090d16',
      bg_card: '#111827',
      border_color: '#1e293b',
      text_main: '#f8fafc',
      text_muted: '#94a3b8',
      accent_green: '#10b981',
      accent_amber: '#f59e0b',
      accent_rose: '#ef4444',
      theme_preset: 'midnight'
    };
    const activeTab = state.mentorSettingsTab || 'general';
    const colorEditScheme = state.colorEditScheme || 'dark';
    const activeColors = (colorEditScheme === 'light' ? (platformColors.light || platformColors) : (platformColors.dark || platformColors)) || {};

    const bannerPreview = banner?.url
      ? `<img src="${escapeHtml(banner.url)}" alt="Previa da capa da area do aluno">`
      : '';
    const logoPreview = logo?.url
      ? `<img src="${escapeHtml(logo.url)}" alt="Previa da logo da plataforma" class="m2-logo-preview-img">`
      : '';

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Parâmetros Globais</span>
            <h1 class="m2-page-title">Configurações da Mentoria</h1>
            <p class="m2-page-subtitle">Personalize a identidade visual, temas, logo, banners e textos da plataforma.</p>
          </div>
        </div>

        <!-- Abas Superiores de Configuração -->
        <div class="m2-settings-tab-nav" role="tablist">
          <button type="button" class="m2-settings-tab-btn ${activeTab === 'general' ? 'active' : ''}" data-action="switch-mentor-settings-tab" data-tab="general" role="tab">
            ${icon('settings', 16)} Geral & Marca
          </button>
          <button type="button" class="m2-settings-tab-btn ${activeTab === 'appearance' ? 'active' : ''}" data-action="switch-mentor-settings-tab" data-tab="appearance" role="tab">
            ${icon('palette', 16)} Cores & Personalização de Temas
          </button>
          <button type="button" class="m2-settings-tab-btn ${activeTab === 'promotions' ? 'active' : ''}" data-action="switch-mentor-settings-tab" data-tab="promotions" role="tab">
            ${icon('tag', 16)} Banners Promocionais
          </button>
        </div>

        <!-- CONTEÚDO DA ABA 1: GERAL & MARCA -->
        ${activeTab === 'general' ? `
          <div class="m2-settings-grid">
            <!-- Card de Logo do Ambiente -->
            <section class="m2-card m2-brand-settings-card">
              <div class="m2-settings-card-heading">
                <div>
                  <h2 class="m2-card-title">${icon('award', 18)} Logo do Ambiente</h2>
                  <p>Personalize a logo exibida no topo do menu lateral do painel do mentor e da área do aluno.</p>
                </div>
              </div>

              <!-- Upload da Logo -->
              <div style="margin-top:14px; padding:14px; background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--radius-md);">
                <label class="m2-field-label" style="font-weight:600; margin-bottom:8px;">Logo do ambiente</label>
                <div style="display:flex; align-items:center; gap:16px; margin-top:8px; flex-wrap:wrap;">
                  <div class="m2-logo-settings-preview ${logoPreview ? 'is-visible' : ''}" style="width:220px; max-width:100%; aspect-ratio:1024 / 399; border-radius:var(--radius-md); border:1px dashed var(--border-color); display:grid; place-items:center; background:var(--bg-card); overflow:hidden; padding:4px;">
                    ${logoPreview || icon('image', 24)}
                  </div>
                  <div>
                    <input id="m2-platform-logo-input" type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" hidden>
                    <div style="display:flex; gap:8px;">
                      <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-action="choose-platform-logo">${icon('upload', 14)} Enviar logo</button>
                      <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="remove-platform-logo" ${logoPreview ? '' : 'hidden'}>Remover logo</button>
                    </div>
                    <p class="m2-form-hint" style="margin-top:6px;">JPG, PNG, WebP ou SVG de até 5 MB. Proporção recomendada: <strong>1024 × 399 px</strong> (~2,6:1 horizontal).</p>
                  </div>
                </div>
              </div>
            </section>

            <!-- Card de Capa / Banner da Área do Aluno -->
            <section class="m2-card m2-banner-settings-card">
              <div class="m2-settings-card-heading">
                <div>
                  <h2 class="m2-card-title">${icon('image', 18)} Capa da Área do Aluno</h2>
                  <p>Exibida no início do painel do aluno para acolhimento e identidade visual.</p>
                </div>
              </div>
              <div class="m2-banner-settings-preview ${bannerPreview ? 'is-visible' : ''}">${bannerPreview}</div>
              <input id="m2-student-home-banner-input" type="file" accept="image/jpeg,image/png,image/webp" hidden>
              <div class="m2-banner-settings-actions">
                <button type="button" class="m2-btn m2-btn-primary" data-action="choose-student-home-banner">${icon('upload', 16)} Enviar capa</button>
                <button type="button" class="m2-btn m2-btn-secondary" data-action="remove-student-home-banner" ${bannerPreview ? '' : 'hidden'}>Remover capa</button>
              </div>
              <p class="m2-form-hint">Use JPG, PNG ou WebP de até 5 MB. Proporção exata: <strong>16:4</strong> (ex.: <strong>1600 × 400 px</strong> ou <strong>1920 × 480 px</strong>).</p>
            </section>

            <section class="m2-card" style="grid-column:1 / -1;">
              <div class="m2-settings-card-heading">
                <div>
                  <h2 class="m2-card-title">${icon('shield', 18)} Página de login dos alunos</h2>
                  <p>Personalize a tela exibida quando o aluno acessa a mentoria sem estar conectado. A logo usa a imagem do ambiente.</p>
                </div>
              </div>
              <div class="m2-settings-grid" style="margin-top:14px;">
                <label class="m2-field-group">
                  <span class="m2-field-label">Título</span>
                  <input id="m2-login-page-title" class="m2-input" maxlength="100" value="${escapeHtml(loginPage.title || branding.brand_name || 'Mentoria 2.0')}">
                </label>
                <label class="m2-field-group">
                  <span class="m2-field-label">Subtítulo</span>
                  <input id="m2-login-page-subtitle" class="m2-input" maxlength="200" value="${escapeHtml(loginPage.subtitle || '')}">
                </label>
                <label class="m2-field-group" style="grid-column:1 / -1;">
                  <span class="m2-field-label">Imagem de fundo (URL)</span>
                  <input id="m2-login-page-background-image" class="m2-input" type="url" maxlength="2000" placeholder="https://..." value="${escapeHtml(loginPage.background_image || '')}">
                </label>
                <label class="m2-field-group">
                  <span class="m2-field-label">Cor de fundo</span>
                  <input id="m2-login-page-background-color" class="m2-input" type="color" value="${escapeHtml(loginPage.background_color || '#0B0B0C')}">
                </label>
                <label class="m2-field-group">
                  <span class="m2-field-label">Cor principal</span>
                  <input id="m2-login-page-primary-color" class="m2-input" type="color" value="${escapeHtml(loginPage.primary_color || '#D7192A')}">
                </label>
                <label class="m2-field-group">
                  <span class="m2-field-label">Escurecimento da imagem: ${Number(loginPage.background_overlay_opacity ?? 50)}%</span>
                  <input id="m2-login-page-overlay" class="m2-input" type="range" min="0" max="100" value="${Number(loginPage.background_overlay_opacity ?? 50)}">
                </label>
                <label class="m2-field-group">
                  <span class="m2-field-label">Modelo da tela</span>
                  <select id="m2-login-page-template" class="m2-input">
                    <option value="v1" ${loginPage.template === 'v1' ? 'selected' : ''}>Cartão centralizado</option>
                    <option value="v2" ${loginPage.template === 'v2' ? 'selected' : ''}>Imagem lateral</option>
                  </select>
                </label>
                <label class="m2-field-group" style="grid-column:1 / -1;">
                  <span class="m2-field-label">Senha inicial para novos alunos</span>
                  <input id="m2-login-page-initial-password" class="m2-input" type="password" minlength="8" maxlength="128" autocomplete="new-password" placeholder="${loginPage.initial_password_configured ? 'Senha configurada; deixe vazio para manter' : 'Mínimo de 8 caracteres'}">
                  <span class="m2-form-hint">Usada apenas em contas novas. No primeiro acesso, o aluno deverá criar uma senha própria. ${loginPage.initial_password_configured ? '<span style="display:flex;align-items:center;gap:8px;margin-top:8px"><input id="m2-login-page-clear-initial-password" type="checkbox"> Remover a senha inicial salva</span>' : ''}</span>
                </label>
              </div>
              <div style="display:flex; justify-content:flex-end; margin-top:14px;">
                <button type="button" class="m2-btn m2-btn-primary" data-action="save-student-login-page">${icon('check', 16)} Salvar tela de login</button>
              </div>
            </section>

            <!-- Card de Parâmetros IA -->
            <div class="m2-card" style="max-width:680px;">
              <h2 class="m2-card-title">${icon('settings', 18)} Parâmetros do Provedor de IA</h2>
              <p style="font-size:13px; color:var(--text-muted); margin-top:4px;">Integração via plugin <strong>ai-member</strong> do Getfy e adaptador OpenRouter.</p>
            </div>
          </div>
        ` : activeTab === 'appearance' ? `
          <!-- CONTEÚDO DA ABA 2: CORES & TEMAS CUSTOMIZÁVEIS -->
          <div style="display:flex; flex-direction:column; gap:20px;">
            <!-- Seletor de Modo: Tema Escuro vs Tema Claro -->
            <div class="m2-card" style="border-left: 4px solid var(--accent-teal); padding:16px 20px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
                <div>
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="font-size:15px; font-weight:700; color:var(--text-main);">Personalizar Paleta:</span>
                    <span class="m2-pill ${colorEditScheme === 'dark' ? 'm2-pill-violet' : 'm2-pill-amber'}" style="font-size:11px; font-weight:700;">
                      ${colorEditScheme === 'dark' ? '🌙 Modo Escuro Ativo' : '☀️ Modo Claro Ativo'}
                    </span>
                  </div>
                  <p style="font-size:12px; color:var(--text-muted); margin:4px 0 0 0;">
                    Alterne entre os modos para configurar e pré-visualizar as cores de cada tema. Ambos são salvos juntos na plataforma.
                  </p>
                </div>
                <div class="m2-theme-mode-tabs">
                  <button type="button" class="m2-theme-mode-tab-btn ${colorEditScheme === 'dark' ? 'is-active' : ''}" data-action="switch-color-edit-scheme" data-scheme="dark">
                    🌙 Tema Escuro (Dark)
                  </button>
                  <button type="button" class="m2-theme-mode-tab-btn ${colorEditScheme === 'light' ? 'is-active' : ''}" data-action="switch-color-edit-scheme" data-scheme="light">
                    ☀️ Tema Claro (Light)
                  </button>
                </div>
              </div>
            </div>

            <!-- Seção 1: Temas Pré-definidos com 1-Clique -->
            <section class="m2-card">
              <div class="m2-settings-card-heading">
                <div>
                  <h2 class="m2-card-title">${icon('palette', 18)} Escolha um Tema Pré-definido (1-Clique)</h2>
                  <p>Aplique paletas harmônicas completas criadas especialmente para plataformas educacionais.</p>
                </div>
              </div>

              <div class="m2-theme-presets-grid" style="margin-top:14px;">
                <!-- Preset 0: Rota da Farda (Identidade Oficial) -->
                <div class="m2-theme-preset-card ${activeColors.theme_preset === 'rota_da_farda' ? 'is-active' : ''}" data-action="select-theme-preset" data-preset="rota_da_farda">
                  <div class="m2-theme-dots-row">
                    <span class="m2-theme-dot" style="background:#D7192A;" title="Vermelho #D7192A"></span>
                    <span class="m2-theme-dot" style="background:#E8A332;" title="Dourado #E8A332"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#1B1B1E' : '#F4F4F5'};" title="${colorEditScheme === 'dark' ? 'Carvão #1B1B1E' : 'Gelo #F4F4F5'}"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#0B0B0C' : '#FFFFFF'};" title="${colorEditScheme === 'dark' ? 'Preto #0B0B0C' : 'Branco #FFFFFF'}"></span>
                  </div>
                  <div>
                    <strong style="font-size:14px; color:var(--text-main); display:block;">🦅 Rota da Farda (${colorEditScheme === 'dark' ? 'Dark' : 'Light'})</strong>
                    <small style="color:var(--text-muted); font-size:11px;">Vermelho (#D7192A), Dourado (#E8A332) e Preto Carvão (#0B0B0C).</small>
                  </div>
                </div>

                <!-- Preset 1: Midnight Pro -->
                <div class="m2-theme-preset-card ${activeColors.theme_preset === 'midnight' ? 'is-active' : ''}" data-action="select-theme-preset" data-preset="midnight">
                  <div class="m2-theme-dots-row">
                    <span class="m2-theme-dot" style="background:#0f766e;"></span>
                    <span class="m2-theme-dot" style="background:#7c3aed;"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#0f172a' : '#f8fafc'};"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#090d16' : '#f1f5f9'};"></span>
                  </div>
                  <div>
                    <strong style="font-size:14px; color:var(--text-main); display:block;">🌌 Midnight (${colorEditScheme === 'dark' ? 'Dark' : 'Light'})</strong>
                    <small style="color:var(--text-muted); font-size:11px;">Teal elegante, violeta suave e base moderna.</small>
                  </div>
                </div>

                <!-- Preset 2: Esmeralda Jurídico -->
                <div class="m2-theme-preset-card ${activeColors.theme_preset === 'emerald' ? 'is-active' : ''}" data-action="select-theme-preset" data-preset="emerald">
                  <div class="m2-theme-dots-row">
                    <span class="m2-theme-dot" style="background:#059669;"></span>
                    <span class="m2-theme-dot" style="background:#d97706;"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#064e3b' : '#f0fdf4'};"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#022c22' : '#ffffff'};"></span>
                  </div>
                  <div>
                    <strong style="font-size:14px; color:var(--text-main); display:block;">💎 Esmeralda Jurídico</strong>
                    <small style="color:var(--text-muted); font-size:11px;">Verde esmeralda com toques âmbar de lei seca.</small>
                  </div>
                </div>

                <!-- Preset 3: Polícia & Tático -->
                <div class="m2-theme-preset-card ${activeColors.theme_preset === 'police' ? 'is-active' : ''}" data-action="select-theme-preset" data-preset="police">
                  <div class="m2-theme-dots-row">
                    <span class="m2-theme-dot" style="background:#2563eb;"></span>
                    <span class="m2-theme-dot" style="background:#06b6d4;"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#0f172a' : '#f0f9ff'};"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#0a0f1d' : '#ffffff'};"></span>
                  </div>
                  <div>
                    <strong style="font-size:14px; color:var(--text-main); display:block;">⚡ Polícia & Tático</strong>
                    <small style="color:var(--text-muted); font-size:11px;">Azul royal, ciano elétrico e azul marinho.</small>
                  </div>
                </div>

                <!-- Preset 4: Clean Minimalista -->
                <div class="m2-theme-preset-card ${activeColors.theme_preset === 'clean_light' ? 'is-active' : ''}" data-action="select-theme-preset" data-preset="clean_light">
                  <div class="m2-theme-dots-row">
                    <span class="m2-theme-dot" style="background:#2563eb;"></span>
                    <span class="m2-theme-dot" style="background:#6366f1;"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#0f172a' : '#f8fafc'};"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#0b0f19' : '#ffffff'};"></span>
                  </div>
                  <div>
                    <strong style="font-size:14px; color:var(--text-main); display:block;">☀️ Clean Minimalista</strong>
                    <small style="color:var(--text-muted); font-size:11px;">Alto contraste e foco absoluto em leitura.</small>
                  </div>
                </div>

                <!-- Preset 5: Tech Violet -->
                <div class="m2-theme-preset-card ${activeColors.theme_preset === 'violet' ? 'is-active' : ''}" data-action="select-theme-preset" data-preset="violet">
                  <div class="m2-theme-dots-row">
                    <span class="m2-theme-dot" style="background:#7c3aed;"></span>
                    <span class="m2-theme-dot" style="background:#ec4899;"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#1e1b4b' : '#faf5ff'};"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#0f0d24' : '#ffffff'};"></span>
                  </div>
                  <div>
                    <strong style="font-size:14px; color:var(--text-main); display:block;">🟣 Tech Violet</strong>
                    <small style="color:var(--text-muted); font-size:11px;">Violeta vibrante e rosa neon envolvente.</small>
                  </div>
                </div>

                <!-- Preset 6: Noturno Âmbar -->
                <div class="m2-theme-preset-card ${activeColors.theme_preset === 'amber_focus' ? 'is-active' : ''}" data-action="select-theme-preset" data-preset="amber_focus">
                  <div class="m2-theme-dots-row">
                    <span class="m2-theme-dot" style="background:#d97706;"></span>
                    <span class="m2-theme-dot" style="background:#ea580c;"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#1c1917' : '#fefce8'};"></span>
                    <span class="m2-theme-dot" style="background:${colorEditScheme === 'dark' ? '#0c0a09' : '#fffbeb'};"></span>
                  </div>
                  <div>
                    <strong style="font-size:14px; color:var(--text-main); display:block;">🍁 Foco Noturno (Warm Âmbar)</strong>
                    <small style="color:var(--text-muted); font-size:11px;">Tons quentes de âmbar e menor fadiga visual.</small>
                  </div>
                </div>
              </div>
            </section>

            <!-- Seção 2: Personalização Detalhada de Cores (Separado por Grupos) -->
            <section class="m2-card">
              <div class="m2-settings-card-heading">
                <div>
                  <h2 class="m2-card-title">${icon('sliders', 18)} Ajuste Fino das Cores (${colorEditScheme === 'dark' ? 'Modo Escuro' : 'Modo Claro'})</h2>
                  <p>Personalize cada elemento da interface individualmente para alinhar à sua marca no modo selecionado.</p>
                </div>
              </div>

              <input type="hidden" id="m2-platform-theme-preset" value="${escapeHtml(activeColors.theme_preset || 'midnight')}">

              <div class="m2-color-sections-container" style="margin-top:16px;">
                <!-- Grupo 1: Destaques & Acentos -->
                <div class="m2-color-group-box">
                  <div class="m2-color-group-title">
                    ${icon('sparkles', 15)} 1. Cores Principais & Acentos
                  </div>
                  <div class="m2-color-fields-row">
                    <div class="m2-color-field-item">
                      <label>Cor Principal (Primária)</label>
                      <input id="m2-platform-color-primary" class="m2-color-field-input" type="color" data-color-key="primary" value="${escapeHtml(activeColors.primary || '#0f766e')}">
                    </div>
                    <div class="m2-color-field-item">
                      <label>Cor Secundária</label>
                      <input id="m2-platform-color-secondary" class="m2-color-field-input" type="color" data-color-key="secondary" value="${escapeHtml(activeColors.secondary || '#7c3aed')}">
                    </div>
                    <div class="m2-color-field-item">
                      <label>Sucesso / Acertos</label>
                      <input id="m2-platform-color-accent_green" class="m2-color-field-input" type="color" data-color-key="accent_green" value="${escapeHtml(activeColors.accent_green || '#10b981')}">
                    </div>
                    <div class="m2-color-field-item">
                      <label>Atenção / Revisões</label>
                      <input id="m2-platform-color-accent_amber" class="m2-color-field-input" type="color" data-color-key="accent_amber" value="${escapeHtml(activeColors.accent_amber || '#f59e0b')}">
                    </div>
                    <div class="m2-color-field-item">
                      <label>Alerta / Erros</label>
                      <input id="m2-platform-color-accent_rose" class="m2-color-field-input" type="color" data-color-key="accent_rose" value="${escapeHtml(activeColors.accent_rose || '#ef4444')}">
                    </div>
                  </div>
                </div>

                <!-- Grupo 2: Menu Lateral (Sidebar) -->
                <div class="m2-color-group-box">
                  <div class="m2-color-group-title">
                    ${icon('sidebar', 15)} 2. Barra Lateral & Navegação
                  </div>
                  <div class="m2-color-fields-row">
                    <div class="m2-color-field-item">
                      <label>Fundo da Barra Lateral</label>
                      <input id="m2-platform-color-sidebar" class="m2-color-field-input" type="color" data-color-key="sidebar" value="${escapeHtml(activeColors.sidebar || (colorEditScheme === 'light' ? '#f8fafc' : '#0f172a'))}">
                    </div>
                    <div class="m2-color-field-item">
                      <label>Texto dos Links</label>
                      <input id="m2-platform-color-sidebar_text" class="m2-color-field-input" type="color" data-color-key="sidebar_text" value="${escapeHtml(activeColors.sidebar_text || (colorEditScheme === 'light' ? '#475569' : '#94a3b8'))}">
                    </div>
                  </div>
                </div>

                <!-- Grupo 3: Ambiente & Superfícies -->
                <div class="m2-color-group-box">
                  <div class="m2-color-group-title">
                    ${icon('layers', 15)} 3. Fundo & Superfícies da Plataforma
                  </div>
                  <div class="m2-color-fields-row">
                    <div class="m2-color-field-item">
                      <label>Fundo Geral da Aplicação</label>
                      <input id="m2-platform-color-bg_app" class="m2-color-field-input" type="color" data-color-key="bg_app" value="${escapeHtml(activeColors.bg_app || (colorEditScheme === 'light' ? '#f1f5f9' : '#090d16'))}">
                    </div>
                    <div class="m2-color-field-item">
                      <label>Fundo dos Cards / Painéis</label>
                      <input id="m2-platform-color-bg_card" class="m2-color-field-input" type="color" data-color-key="bg_card" value="${escapeHtml(activeColors.bg_card || (colorEditScheme === 'light' ? '#ffffff' : '#111827'))}">
                    </div>
                    <div class="m2-color-field-item">
                      <label>Bordas e Divisórias</label>
                      <input id="m2-platform-color-border_color" class="m2-color-field-input" type="color" data-color-key="border_color" value="${escapeHtml(activeColors.border_color || (colorEditScheme === 'light' ? '#e2e8f0' : '#1e293b'))}">
                    </div>
                  </div>
                </div>

                <!-- Grupo 4: Tipografia -->
                <div class="m2-color-group-box">
                  <div class="m2-color-group-title">
                    ${icon('type', 15)} 4. Tipografia & Textos
                  </div>
                  <div class="m2-color-fields-row">
                    <div class="m2-color-field-item">
                      <label>Texto Principal (Títulos/Corpo)</label>
                      <input id="m2-platform-color-text_main" class="m2-color-field-input" type="color" data-color-key="text_main" value="${escapeHtml(activeColors.text_main || (colorEditScheme === 'light' ? '#0f172a' : '#f8fafc'))}">
                    </div>
                    <div class="m2-color-field-item">
                      <label>Texto Secundário / Legendas</label>
                      <input id="m2-platform-color-text_muted" class="m2-color-field-input" type="color" data-color-key="text_muted" value="${escapeHtml(activeColors.text_muted || (colorEditScheme === 'light' ? '#64748b' : '#94a3b8'))}">
                    </div>
                  </div>
                </div>
              </div>

              <!-- Live Preview do Tema -->
              <div style="margin-top:20px;">
                <label style="font-size:12px; font-weight:700; text-transform:uppercase; color:var(--text-muted); letter-spacing:0.5px; display:block; margin-bottom:8px;">
                  Pré-visualização do Tema (${colorEditScheme === 'dark' ? 'Modo Escuro' : 'Modo Claro'}):
                </label>
                <div class="m2-theme-preview-card" id="m2-theme-preview-container" style="background:${escapeHtml(activeColors.bg_card || (colorEditScheme === 'light' ? '#ffffff' : '#111827'))}; border:1px solid ${escapeHtml(activeColors.border_color || (colorEditScheme === 'light' ? '#e2e8f0' : '#1e293b'))}; color:${escapeHtml(activeColors.text_main || (colorEditScheme === 'light' ? '#0f172a' : '#f8fafc'))};">
                  <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div>
                      <span class="m2-pill" style="background:${escapeHtml(activeColors.primary || '#0f766e')}; color:#fff; font-weight:700;">Destaque Ativo</span>
                      <span class="m2-pill" style="background:${escapeHtml(activeColors.secondary || '#7c3aed')}; color:#fff; font-weight:700; margin-left:6px;">Secundário</span>
                    </div>
                    <span style="font-size:11px; color:${escapeHtml(activeColors.text_muted || (colorEditScheme === 'light' ? '#64748b' : '#94a3b8'))};">Exemplo de Card (${colorEditScheme === 'dark' ? 'Dark' : 'Light'})</span>
                  </div>
                  <h3 style="margin:8px 0 4px 0; font-size:17px; font-weight:700; color:${escapeHtml(activeColors.text_main || (colorEditScheme === 'light' ? '#0f172a' : '#f8fafc'))};">
                    Título do Edital ou Disciplina
                  </h3>
                  <p style="margin:0 0 12px 0; font-size:13px; color:${escapeHtml(activeColors.text_muted || (colorEditScheme === 'light' ? '#64748b' : '#94a3b8'))};">
                    Este texto reflete as cores de leitura, botões e bordas em tempo real antes de salvar.
                  </p>
                  <div style="display:flex; gap:8px;">
                    <button type="button" class="m2-btn" style="background:${escapeHtml(activeColors.primary || '#0f766e')}; color:#fff; border:none; padding:6px 14px; border-radius:6px; font-weight:600;">
                      Botão Primário
                    </button>
                    <button type="button" class="m2-btn" style="background:${escapeHtml(activeColors.bg_app || (colorEditScheme === 'light' ? '#f1f5f9' : '#090d16'))}; border:1px solid ${escapeHtml(activeColors.border_color || (colorEditScheme === 'light' ? '#e2e8f0' : '#1e293b'))}; color:${escapeHtml(activeColors.text_main || (colorEditScheme === 'light' ? '#0f172a' : '#f8fafc'))}; padding:6px 14px; border-radius:6px; font-weight:600;">
                      Botão Secundário
                    </button>
                  </div>
                </div>
              </div>
              <!-- Ações de Salvar Tema -->
              <div style="display:flex; justify-content:space-between; align-items:center; margin-top:20px; flex-wrap:wrap; gap:12px; border-top:1px solid var(--border-color); padding-top:16px;">
                <button type="button" class="m2-btn m2-btn-secondary" data-action="reset-platform-colors">
                  ${icon('rotate-ccw', 15)} Restaurar Tema Padrão
                </button>
                <button type="button" class="m2-btn m2-btn-primary m2-btn-lg" data-action="save-platform-colors">
                  ${icon('save', 16)} Salvar Tema & Paleta de Cores
                </button>
              </div>
            </section>
          </div>
        ` : `
          <!-- CONTEÚDO DA ABA 3: BANNERS PROMOCIONAIS -->
          <div style="display:flex; flex-direction:column; gap:20px;">
            <div class="m2-card" style="padding:22px;">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:16px; flex-wrap:wrap;">
                <div>
                  <div style="display:flex; align-items:center; gap:8px;">
                    <div style="width:36px; height:36px; border-radius:var(--radius-md); background:var(--accent-amber-soft); color:var(--accent-amber); display:grid; place-items:center;">
                      ${icon('tag', 20)}
                    </div>
                    <div>
                      <h2 class="m2-card-title" style="margin:0;">Banners Promocionais & Ofertas</h2>
                      <span style="font-size:12px; color:var(--text-muted);">
                        Configure campanhas com imagem, chamada e link de checkout para exibir no topo da área do aluno.
                      </span>
                    </div>
                  </div>
                </div>
                <button type="button" class="m2-btn m2-btn-primary" data-action="open-promotional-banner-modal">
                  ${icon('plus', 16)} Novo Banner Promocional
                </button>
              </div>
            </div>

            <!-- Lista de Banners Configurados -->
            <div style="display:flex; flex-direction:column; gap:14px;">
              ${(window.M2Data.mentorship?.promotional_banners || []).length === 0 ? `
                <div class="m2-card" style="text-align:center; padding:56px 24px; border:1px dashed var(--border-color);">
                  <div style="width:52px; height:52px; border-radius:50%; background:var(--bg-surface); display:grid; place-items:center; margin:0 auto 14px; color:var(--accent-amber);">
                    ${icon('tag', 24)}
                  </div>
                  <h3 style="font-size:17px; font-weight:700;">Nenhum banner promocional cadastrado</h3>
                  <p style="font-size:13px; color:var(--text-muted); margin:6px auto 16px; max-width:440px;">
                    Crie banners promocionais (ex: Black Friday, Planos Anuais, Mentorias VIP) para direcionar os alunos para seus checkouts.
                  </p>
                  <button type="button" class="m2-btn m2-btn-primary" data-action="open-promotional-banner-modal">
                    ${icon('plus', 16)} Criar Primeiro Banner
                  </button>
                </div>
              ` : (window.M2Data.mentorship?.promotional_banners || []).map(b => {
                const contests = window.M2Data.contests || [];
                const contestName = b.contest_id ? (contests.find(c => String(c.id) === String(b.contest_id))?.name || 'Concurso Específico') : '';
                return `
                  <div class="m2-card" style="display:flex; flex-direction:column; gap:14px; border-left:4px solid ${b.is_active ? 'var(--accent-amber)' : 'var(--border-color)'};">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:16px; flex-wrap:wrap;">
                      <div style="display:flex; gap:16px; flex:1; min-width:280px;">
                        ${b.image_url ? `
                          <div style="width:120px; height:72px; border-radius:var(--radius-md); overflow:hidden; border:1px solid var(--border-color); flex-shrink:0; background:var(--bg-surface);">
                            <img src="${escapeHtml(b.image_url)}" alt="${escapeHtml(b.title)}" style="width:100%; height:100%; object-fit:cover;">
                          </div>
                        ` : `
                          <div style="width:72px; height:72px; border-radius:var(--radius-md); border:1px dashed var(--border-color); display:grid; place-items:center; flex-shrink:0; color:var(--accent-amber); background:var(--accent-amber-soft);">
                            ${icon('tag', 24)}
                          </div>
                        `}
                        <div>
                          <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
                            <strong style="font-size:16px; color:var(--text-main);">${escapeHtml(b.title)}</strong>
                            <span class="m2-pill ${b.is_active ? 'm2-pill-green' : 'm2-pill-gray'}">${b.is_active ? 'Ativo' : 'Inativo'}</span>
                            <span class="m2-pill ${b.target === 'all' ? 'm2-pill-teal' : 'm2-pill-violet'}">
                              ${b.target === 'all' ? 'Todos os Alunos' : `Edital: ${escapeHtml(contestName)}`}
                            </span>
                          </div>
                          ${b.link_url ? `
                            <a href="${escapeHtml(b.link_url)}" target="_blank" rel="noopener noreferrer" style="font-size:12px; color:var(--accent-teal); display:inline-flex; align-items:center; gap:4px; text-decoration:none;">
                              ${icon('link', 12)} ${escapeHtml(b.link_url)}
                            </a>
                          ` : '<span style="font-size:12px; color:var(--text-muted);">Sem link configurado</span>'}
                          <span style="font-size:11px; color:var(--text-muted); display:block; margin-top:4px;">
                            Texto do Botão: <strong>${escapeHtml(b.link_text || 'Clique aqui')}</strong>
                          </span>
                        </div>
                      </div>

                      <div style="display:flex; align-items:center; gap:8px;">
                        <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="toggle-promo-banner-active" data-id="${escapeHtml(b.id)}">
                          ${b.is_active ? 'Desativar' : 'Ativar'}
                        </button>
                        <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="edit-promotional-banner" data-id="${escapeHtml(b.id)}">
                          ${icon('edit', 14)} Editar
                        </button>
                        <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" style="color:var(--accent-rose);" data-action="delete-promotional-banner" data-id="${escapeHtml(b.id)}">
                          ${icon('trash-2', 14)}
                        </button>
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `}
      </div>
    `;
  }

  // M20: Auditoria
export function viewMentorAudit() {
    const logs = window.M2Data.auditLogs || [];

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Segurança & Rastreabilidade</span>
            <h1 class="m2-page-title">Trilha de Auditoria</h1>
            <p class="m2-page-subtitle">Registro cronológico e imutável de todas as ações de mentores, alunos e jobs automáticos.</p>
          </div>
        </div>

        <div class="m2-card">
          <div class="m2-table-wrapper">
            <table class="m2-table">
              <thead>
                <tr>
                  <th>Data / Hora</th>
                  <th>Ator</th>
                  <th>Ação</th>
                  <th>Alvo</th>
                  <th>Detalhes</th>
                </tr>
              </thead>
              <tbody>
                ${logs.length === 0 ? `
                  <tr>
                    <td colspan="5" style="text-align:center; padding:32px; color:var(--text-muted);">
                      Nenhum registro de auditoria gerado até o momento.
                    </td>
                  </tr>
                ` : logs.map(log => `
                  <tr>
                    <td><span style="font-size:11px; color:var(--text-dim);">${log.timestamp}</span></td>
                    <td><strong>${log.actor}</strong></td>
                    <td><span class="m2-pill m2-pill-gray">${log.action}</span></td>
                    <td>${log.target}</td>
                    <td>${log.details}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // Central de Prompts para IA Externa e Importação JSON
export function viewMentorPrompts() {
    const tab = state.promptTab || 'questions';
    const prompts = window.M2Data.prompts || {};
    const examples = window.M2Data.promptExamples || {};

    const currentPrompt = prompts[tab] || '';
    const currentExample = examples[tab] || '';

    const tabConfig = {
      questions: {
        title: 'Gerador de Questões Inéditas para Concursos',
        desc: 'Cria questões no formato múltipla escolha ou certo/errado, estruturadas com hierarquia de matéria macro, assunto/lei, alternativas sem letras prefixadas e justificativa fundamentada.',
        target: 'Banco de Questões da Turma',
        icon: 'circle-help'
      },
      flashcards: {
        title: 'Gerador de Baralhos de Flashcards (Frente & Verso)',
        desc: 'Gera cartões de estudo ativo com gatilhos rápidos na frente e respostas explicativas no verso, prontos para o algoritmo de repetição espaçada SM-2 / FSRS.',
        target: 'Baralhos Oficiais da Mentoria',
        icon: 'rotate-3d'
      },
      catalog: {
        title: 'Estruturador de Edital & Árvore Programática',
        desc: 'Analisa o conteúdo programático bruto do Diário Oficial ou edital em PDF e extrai a hierarquia de disciplinas, pesos e tópicos verticalizados em formato padrão.',
        target: 'Catálogo de Concursos & Editais',
        icon: 'file-text'
      }
    };

    const cfg = tabConfig[tab] || tabConfig.questions;

    return `
      <div class="m2-content">
        <div class="m2-page-header">
          <div class="m2-page-title-group">
            <span class="m2-eyebrow">Central Pedagógica · Engenharia de Prompts & IA Externa</span>
            <h1 class="m2-page-title">Prompts IA & Importação JSON</h1>
            <p class="m2-page-subtitle">Copie os prompts oficiais homologados para usar em IAs externas (ChatGPT, Claude, Gemini, DeepSeek) e importe o conteúdo gerado via JSON diretamente para a plataforma.</p>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="m2-btn m2-btn-primary" data-action="open-json-import-modal" data-mode="${tab}">
              ${icon('download', 16)} Importar JSON
            </button>
          </div>
        </div>

        <!-- Seletor de Tipo de Recurso -->
        <div class="m2-card" style="padding:12px 18px; margin-bottom:18px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="m2-btn ${tab === 'questions' ? 'm2-btn-primary' : 'm2-btn-secondary'} m2-btn-sm" data-action="set-prompt-tab" data-tab="questions">
                ${icon('circle-help', 14)} 1. Questões de Concurso
              </button>
              <button type="button" class="m2-btn ${tab === 'flashcards' ? 'm2-btn-primary' : 'm2-btn-secondary'} m2-btn-sm" data-action="set-prompt-tab" data-tab="flashcards">
                ${icon('rotate-3d', 14)} 2. Baralhos de Flashcards
              </button>
              <button type="button" class="m2-btn ${tab === 'catalog' ? 'm2-btn-primary' : 'm2-btn-secondary'} m2-btn-sm" data-action="set-prompt-tab" data-tab="catalog">
                ${icon('file-text', 14)} 3. Edital Verticalizado
              </button>
            </div>
            <div style="display:flex; align-items:center; gap:6px; font-size:12px; color:var(--accent-teal); font-weight:600;">
              ${icon('sparkles', 14)} Homologado para GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro e DeepSeek-V3
            </div>
          </div>
        </div>

        <!-- Guia do Fluxo em 3 Etapas -->
        <div class="m2-grid-3" style="margin-bottom:18px;">
          <div class="m2-card" style="padding:14px; border-left:3px solid var(--accent-teal);">
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
              <span class="m2-pill m2-pill-teal">Passo 1</span>
              <strong style="font-size:13px; color:var(--text-main);">Copiar o Prompt</strong>
            </div>
            <p style="font-size:12px; color:var(--text-muted); margin:0;">
              Copie o template estruturado abaixo e preencha o assunto/lei e o material-base no seu chat de IA.
            </p>
          </div>
          <div class="m2-card" style="padding:14px; border-left:3px solid var(--accent-amber);">
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
              <span class="m2-pill m2-pill-amber">Passo 2</span>
              <strong style="font-size:13px; color:var(--text-main);">Gerar na IA Externa</strong>
            </div>
            <p style="font-size:12px; color:var(--text-muted); margin:0;">
              A IA externa processa o PDF ou texto da lei e gera estritamente o código JSON estruturado.
            </p>
          </div>
          <div class="m2-card" style="padding:14px; border-left:3px solid var(--accent-green);">
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
              <span class="m2-pill m2-pill-green">Passo 3</span>
              <strong style="font-size:13px; color:var(--text-main);">Importar em 1 Clique</strong>
            </div>
            <p style="font-size:12px; color:var(--text-muted); margin:0;">
              Abra o importador, cole o JSON gerado e a plataforma cadastra e valida tudo automaticamente.
            </p>
          </div>
        </div>

        <!-- Área Principal: Prompt e Exemplo de JSON -->
        <div class="m2-grid-split">
          <!-- Bloco do Prompt -->
          <div class="m2-card">
            <div class="m2-card-header">
              <div style="display:flex; align-items:center; gap:8px;">
                <div style="width:32px; height:32px; border-radius:var(--radius-md); background:var(--accent-teal-soft); color:var(--accent-teal); display:grid; place-items:center;">
                  ${icon(cfg.icon, 16)}
                </div>
                <div>
                  <h2 class="m2-card-title">${cfg.title}</h2>
                  <span style="font-size:11px; color:var(--text-muted);">Destino padrão: ${cfg.target}</span>
                </div>
              </div>
              <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-action="copy-import-prompt" data-mode="${tab}">
                ${icon('copy', 14)} Copiar Prompt
              </button>
            </div>

            <p style="font-size:12px; color:var(--text-muted); line-height:1.5; margin-bottom:12px;">
              ${cfg.desc}
            </p>

            <div style="position:relative;">
              <pre style="background:var(--bg-app); border:1px solid var(--border-color); padding:14px; border-radius:var(--radius-md); font-family:var(--font-mono, monospace); font-size:11px; color:var(--text-main); max-height:420px; overflow-y:auto; white-space:pre-wrap; line-height:1.5;">${currentPrompt}</pre>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px; flex-wrap:wrap; gap:8px;">
              <span style="font-size:11px; color:var(--text-muted);">
                💡 Dica: Ao anexar PDFs no ChatGPT ou Claude, use este prompt na mensagem inicial.
              </span>
              <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="copy-import-prompt" data-mode="${tab}">
                ${icon('copy', 14)} Copiar Prompt Completo
              </button>
            </div>
          </div>

          <!-- Bloco do Exemplo de JSON Esperado -->
          <div class="m2-card">
            <div class="m2-card-header">
              <div style="display:flex; align-items:center; gap:8px;">
                <div style="width:32px; height:32px; border-radius:var(--radius-md); background:var(--accent-green-soft); color:var(--accent-green); display:grid; place-items:center;">
                  ${icon('file-code', 16)}
                </div>
                <div>
                  <h2 class="m2-card-title">Estrutura JSON Homologada</h2>
                  <span style="font-size:11px; color:var(--text-muted);">Exemplo válido pronto para teste imediato</span>
                </div>
              </div>
              <button type="button" class="m2-btn m2-btn-secondary m2-btn-sm" data-action="open-json-import-modal" data-mode="${tab}">
                ${icon('sparkles', 14)} Testar no Importador
              </button>
            </div>

            <p style="font-size:12px; color:var(--text-muted); line-height:1.5; margin-bottom:12px;">
              A plataforma aceita exatamente esta chave de payload. Você pode testar a importação deste exemplo agora mesmo.
            </p>

            <div style="position:relative;">
              <pre style="background:var(--bg-app); border:1px solid var(--border-color); padding:14px; border-radius:var(--radius-md); font-family:var(--font-mono, monospace); font-size:11px; color:var(--accent-teal); max-height:420px; overflow-y:auto; white-space:pre-wrap; line-height:1.5;">${currentExample}</pre>
            </div>

            <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:12px;">
              <button type="button" class="m2-btn m2-btn-primary m2-btn-sm" data-action="open-json-import-modal" data-mode="${tab}">
                ${icon('download', 16)} Abrir Importador JSON
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }
