// ============================================================
// RÓTULA CHEF — app.js — Aplicativo Principal
// ============================================================

// === Estado Global ===
const AppState = {
  receitas: [],       // Todas as receitas salvas
  meusIngredientes: [], // Ingredientes manuais ou OFF salvos localmente
  receitaAtual: null, // Receita em edição
  viewAtual: 'dashboard',
};

// === Init ===
document.addEventListener('DOMContentLoaded', () => {
  carregarDados();
  renderDashboard();
  navegarPara('dashboard');
  configurarEventos();
});

// === Persistência ===
function salvarDados() {
  localStorage.setItem('rotula_chef_receitas', JSON.stringify(AppState.receitas));
  localStorage.setItem('rotula_chef_ingredientes', JSON.stringify(AppState.meusIngredientes));
}

function carregarDados() {
  const rawRec = localStorage.getItem('rotula_chef_receitas');
  AppState.receitas = rawRec ? JSON.parse(rawRec) : [];

  const rawIng = localStorage.getItem('rotula_chef_ingredientes');
  AppState.meusIngredientes = rawIng ? JSON.parse(rawIng) : [];
}

// Salvar ingrediente para buscas futuras
function salvarIngredienteCustomizado(ing) {
  // Evitar duplicidade pelo ID base
  const existe = AppState.meusIngredientes.findIndex(i => i.id === ing.id || i.nome === ing.nome);
  if (existe > -1) {
    AppState.meusIngredientes[existe] = ing;
  } else {
    AppState.meusIngredientes.push(ing);
  }
  salvarDados();
}

// === Navegação ===
function navegarPara(view) {
  AppState.viewAtual = view;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const viewEl = document.getElementById(`view-${view}`);
  const navEl  = document.querySelector(`[data-view="${view}"]`);
  if (viewEl) viewEl.classList.add('active');
  if (navEl)  navEl.classList.add('active');

  // Atualizar título topbar
  const titles = {
    dashboard: 'Dashboard',
    'nova-ficha': 'Nova Ficha Técnica',
    etiquetas: 'Etiquetas Geradas',
    validade: 'Controle de Validade',
    imprimir: 'Imprimir / Exportar',
  };
  const titleEl = document.getElementById('topbar-title');
  if (titleEl) titleEl.textContent = titles[view] || '';

  // Renderizar view específica
  switch (view) {
    case 'dashboard':     renderDashboard(); break;
    case 'nova-ficha':    renderNovaFicha(); break;
    case 'etiquetas':     renderEtiquetas(); break;
    case 'validade':      renderValidade(); break;
    case 'imprimir':      renderImprimir(); break;
  }
}

function configurarEventos() {
  // Navegação sidebar
  document.querySelectorAll('.nav-item[data-view]').forEach(btn => {
    btn.addEventListener('click', () => navegarPara(btn.dataset.view));
  });

  // Botão menu mobile
  const menuBtn = document.getElementById('btn-menu-mobile');
  const sidebar = document.querySelector('.sidebar');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
  }

  // Fechar sidebar ao clicar fora
  document.addEventListener('click', (e) => {
    if (sidebar && sidebar.classList.contains('open') &&
        !sidebar.contains(e.target) && e.target !== menuBtn) {
      sidebar.classList.remove('open');
    }
  });
}

// ============================================================
// DASHBOARD
// ============================================================
function renderDashboard() {
  const total = AppState.receitas.length;
  const hoje  = new Date();

  let vencidos = 0, alertas = 0;
  AppState.receitas.forEach(r => {
    if (r.validade?.dataValidade) {
      const status = statusValidade(new Date(r.validade.dataValidade));
      if (status === 'vencido') vencidos++;
      if (status === 'critico' || status === 'atencao') alertas++;
    }
  });

  // Stats
  const statsEl = document.getElementById('dashboard-stats');
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat-card">
        <div class="stat-icon brown">${Icons.clipboardCheck}</div>
        <div class="stat-info">
          <h3>${total}</h3>
          <p>Fichas cadastradas</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon caramel">${Icons.tagMultiple}</div>
        <div class="stat-info">
          <h3>${total}</h3>
          <p>Etiquetas geradas</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon ${alertas > 0 ? 'espresso' : 'green'}">${Icons.alertCircle}</div>
        <div class="stat-info">
          <h3>${alertas}</h3>
          <p>Próximos ao vencimento</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon ${vencidos > 0 ? 'espresso' : 'green'}">${Icons.xCircle}</div>
        <div class="stat-info">
          <h3>${vencidos}</h3>
          <p>Produtos vencidos</p>
        </div>
      </div>
    `;
  }

  // Receitas recentes
  const gridEl = document.getElementById('dashboard-receitas');
  if (!gridEl) return;

  if (AppState.receitas.length === 0) {
    gridEl.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-icon-wrap">${Icons.fileText}</div>
        <h3>Nenhuma ficha criada ainda</h3>
        <p>Comece criando sua primeira ficha técnica</p>
        <button class="btn btn-primary" onclick="navegarPara('nova-ficha')">
          <span style="display:inline-flex;align-items:center;gap:6px">${Icons.plus} Criar primeira ficha</span>
        </button>
      </div>`;
    return;
  }

  const recentes = [...AppState.receitas]
    .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm))
    .slice(0, 6);

  gridEl.innerHTML = recentes.map(r => renderReceitaCard(r)).join('');
}

function renderReceitaCard(receita) {
  const p = receita.porcao || {};
  const status = receita.validade?.dataValidade
    ? statusValidade(new Date(receita.validade.dataValidade))
    : 'indefinido';

  const statusLabels = {
    ok: 'Dentro do prazo', atencao: 'Aten\u00e7\u00e3o', critico: 'Cr\u00edtico',
    vencido: 'Vencido', indefinido: 'Sem validade'
  };

  // Recalcular grupos se n\u00e3o estiverem salvos
  let gruposHTML = '';
  if (typeof detectarGrupos === 'function' && receita.porcao && receita.ingredientes) {
    const alSet = new Set(
      (receita.ingredientes || []).flatMap(i => i.alergenos || [])
    );
    const grupos = detectarGrupos(receita.porcao, alSet, receita.ingredientes);
    if (grupos.length > 0) {
      gruposHTML = renderGrupos(grupos, true);
    }
  }

  return `
  <div class="receita-card" onclick="abrirReceita('${receita.id}')">
    <div class="receita-card-header">
      <h3>${receita.nome || 'Sem nome'}</h3>
      <span class="receita-card-badge">${receita.ingredientes?.length || 0} ing.</span>
    </div>
    <div class="receita-card-body">
      <div class="receita-card-macros">
        <div class="macro-item">
          <span class="macro-val">${p.kcal || 0}</span>
          <span class="macro-label">kcal</span>
        </div>
        <div class="macro-item">
          <span class="macro-val">${p.carb || 0}g</span>
          <span class="macro-label">Carb</span>
        </div>
        <div class="macro-item">
          <span class="macro-val">${p.prot || 0}g</span>
          <span class="macro-label">Prot</span>
        </div>
        <div class="macro-item">
          <span class="macro-val">${p.lipid || 0}g</span>
          <span class="macro-label">Gord</span>
        </div>
      </div>
      ${gruposHTML ? `<div class="receita-card-grupos">${gruposHTML}</div>` : ''}
    </div>
    <div class="receita-card-footer">
      <span class="validade-badge ${status}">${statusLabels[status]}</span>
      <div class="card-actions" onclick="event.stopPropagation()">
        <button class="btn btn-sm btn-secondary btn-icon" onclick="editarReceita('${receita.id}')" title="Editar">${Icons.edit}</button>
        <button class="btn btn-sm btn-ghost btn-icon" onclick="imprimirReceita('${receita.id}')" title="Imprimir">${Icons.printer}</button>
        <button class="btn btn-sm btn-danger btn-icon" onclick="excluirReceita('${receita.id}')" title="Excluir">${Icons.trash}</button>
      </div>
    </div>
  </div>`;
}

// ============================================================
// NOVA FICHA TÉCNICA
// ============================================================
let fichaIngredientes = [];
let fichaIdEdicao = null;

function renderNovaFicha(receitaExistente = null) {
  fichaIngredientes = receitaExistente?.ingredientes ? JSON.parse(JSON.stringify(receitaExistente.ingredientes)) : [];
  fichaIdEdicao     = receitaExistente?.id || null;

  const viewEl = document.getElementById('view-nova-ficha');
  if (!viewEl) return;

  // Preencher campos se edição
  if (receitaExistente) {
    document.getElementById('ficha-nome').value        = receitaExistente.nome || '';
    document.getElementById('ficha-fabricante').value  = receitaExistente.fabricante || '';
    document.getElementById('ficha-perda').value       = receitaExistente.perdaCozimento || 0;
    document.getElementById('ficha-porcao').value      = receitaExistente.pesoPorcao || '';
    document.getElementById('ficha-num-porcoes').value = receitaExistente.numeroPorcoes || '';
    document.getElementById('ficha-fab-date').value    = receitaExistente.validade?.dataFabricacaoISO || '';
    document.getElementById('ficha-vida-util').value   = receitaExistente.validade?.vidaUtil || '';
    document.getElementById('ficha-vida-unidade').value= receitaExistente.validade?.unidade || 'dias';
    document.getElementById('ficha-lote').value        = receitaExistente.lote || '';
  } else {
    document.getElementById('ficha-form').reset();
    document.getElementById('ficha-lote').value = gerarLote();
  }

  renderTabelaIngredientes();
  recalcular();
}

function renderTabelaIngredientes() {
  const tbody = document.getElementById('ingredientes-tbody');
  if (!tbody) return;

  if (fichaIngredientes.length === 0) {
    tbody.innerHTML = `
      <tr id="ingredientes-empty">
        <td colspan="10" style="text-align:center; padding:28px; color:var(--text-light); font-size:0.85rem;">
          Pesquise e adicione ingredientes usando o painel abaixo
        </td>
      </tr>`;
    return;
  }

  const ordenados = ordenarIngredientesPeso(fichaIngredientes);
  tbody.innerHTML = ordenados.map((ing, idx) => `
    <tr data-id="${ing._uid}">
      <td>
        <span style="font-size:0.7rem; background:var(--parchment); padding:2px 8px; border-radius:99px; color:var(--text-light);">${idx + 1}°</span>
      </td>
      <td><strong style="color:var(--brown)">${ing.nomeCustom || ing.nome}</strong></td>
      <td style="color:var(--text-light); font-size:0.78rem">${ing.grupo || '—'}</td>
      <td>
        <input type="number" value="${ing.peso_g}" min="0" step="0.1"
          style="width:80px" class="peso-input"
          onchange="atualizarPeso('${ing._uid}', this.value)"
          oninput="atualizarPeso('${ing._uid}', this.value)">
      </td>
      <td>${arredondar((ing.kcal || 0) * ing.peso_g / 100)}</td>
      <td>${arredondar((ing.carb || 0) * ing.peso_g / 100, 1)}g</td>
      <td>${arredondar((ing.prot || 0) * ing.peso_g / 100, 1)}g</td>
      <td>${arredondar((ing.lipid || 0) * ing.peso_g / 100, 1)}g</td>
      <td>
        <input type="number" value="${ing.acucarAdicionado_g || 0}" min="0" step="0.1"
          style="width:70px" placeholder="0"
          onchange="atualizarAcucar('${ing._uid}', this.value)"
          title="Açúcar adicionado (g)">
      </td>
      <td>
        <button class="btn btn-sm btn-danger btn-icon" onclick="removerIngrediente('${ing._uid}')" title="Remover">${Icons.x}</button>
      </td>
    </tr>
  `).join('');
}

// ─── Buscador combinado TACO + Open Food Facts ──────────────
let searchTimeout = null;
const _offResultsTemp = new Map();

function buscarIngredienteInput(valor) {
  clearTimeout(searchTimeout);
  const dropdown = document.getElementById('busca-dropdown');
  if (!dropdown) return;

  if (!valor || valor.length < 2) {
    dropdown.style.display = 'none';
    return;
  }

  // TACO: síncrono e imediato
  const tacoResultados = buscarIngrediente(valor);

  // MEUS INGREDIENTES (Manuais ou OFF salvos localmente)
  const lower = valor.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const meusResultados = AppState.meusIngredientes.filter(item => {
    const nome = item.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return nome.includes(lower);
  }).slice(0, 10);

  _renderDropdown(dropdown, tacoResultados, meusResultados, valor, null);

  // OFF: assíncrono com delay
  searchTimeout = setTimeout(async () => {
    try {
      const offResultados = await buscarOpenFoodFacts(valor, 8);
      _offResultsTemp.clear();
      offResultados.forEach(r => _offResultsTemp.set(r.id, r));
      _renderDropdown(dropdown, tacoResultados, meusResultados, valor, offResultados);
    } catch {
      _renderDropdown(dropdown, tacoResultados, meusResultados, valor, []);
    }
  }, 500);
}

function _renderDropdown(dropdown, tacoResultados, meusResultados, termoBusca, offResultados) {
  let html = '';

  // Seção Meus Ingredientes
  if (meusResultados && meusResultados.length > 0) {
    html += `<div class="ac-section-header"><span class="ac-fonte" style="background:var(--caramel);color:white;">Favoritos / Manuais</span></div>`;
    html += meusResultados.map(r => `
      <div class="autocomplete-item" onclick="selecionarIngredienteMeu('${r.id}')">
        <span class="ac-nome">${r.nome}</span>
        <span class="ac-grupo">${r.grupo || 'Manual'} &middot; ${r.kcal} kcal &middot; C:${r.carb}g P:${r.prot}g G:${r.lipid}g</span>
      </div>`).join('');
  }

  // Seção TACO
  if (tacoResultados.length > 0) {
    html += `<div class="ac-section-header"><span class="ac-fonte taco">TACO / NEPA-UNICAMP</span></div>`;
    html += tacoResultados.map(r => `
      <div class="autocomplete-item" onclick="selecionarIngrediente(${r.id})">
        <span class="ac-nome">${r.nome}</span>
        <span class="ac-grupo">${r.grupo} &middot; ${r.kcal} kcal &middot; C:${r.carb}g P:${r.prot}g G:${r.lipid}g</span>
      </div>`).join('');
  } else if (!meusResultados || meusResultados.length === 0) {
    html += `<div class="autocomplete-item ac-empty-taco">
      <span class="ac-fonte taco">TACO</span>
      <span style="color:var(--text-light);font-size:0.8rem;margin-left:6px;">Sem resultado para "${termoBusca}"</span>
    </div>`;
  }

  // Seção OFF
  if (offResultados === null) {
    html += `<div class="autocomplete-item ac-loading" id="off-loading-row">
      <span class="ac-fonte off">Open Food Facts</span>
      <span style="color:var(--text-light);margin-left:6px;font-size:0.78rem;">buscando produtos industrializados…</span>
    </div>`;
  } else if (offResultados.length > 0) {
    html += `<div class="ac-section-header">
      <span class="ac-fonte off">Open Food Facts</span>
      <span style="font-size:0.68rem;color:var(--text-light);margin-left:6px;">produtos industrializados</span>
    </div>`;
    html += offResultados.map(r => `
      <div class="autocomplete-item" onclick="selecionarIngredienteOFF('${r.id}')">
        <span class="ac-nome">${r.nome}</span>
        <span class="ac-grupo">${r.kcal} kcal/100g &middot; C:${r.carb}g P:${r.prot}g G:${r.lipid}g${r.alergenos?.length ? ' &middot; Alerg.: ' + r.alergenos.slice(0,3).join(', ') : ''}</span>
      </div>`).join('');
  } else {
    html += `<div class="autocomplete-item">
      <span class="ac-fonte off">Open Food Facts</span>
      <span style="color:var(--text-light);font-size:0.78rem;margin-left:6px;">nenhum produto encontrado</span>
    </div>`;
  }

  dropdown.innerHTML = html;
  dropdown.style.display = 'block';
}

function selecionarIngredienteMeu(id) {
  const ing = AppState.meusIngredientes.find(i => i.id === id);
  if (!ing) return;
  _addIngredienteToFicha(ing);
}

function selecionarIngredienteOFF(offId) {
  const ing = _offResultsTemp.get(offId);
  if (!ing) { toast('Ingrediente n\u00e3o encontrado', 'error'); return; }
  
  // Salva no banco local para buscas futuras rápidas
  salvarIngredienteCustomizado(ing);
  _addIngredienteToFicha(ing);
}

function selecionarIngrediente(id) {
  const ing = getIngrediente(id);
  if (!ing) return;
  _addIngredienteToFicha(ing);
}

function _addIngredienteToFicha(ing) {
  const pesoInput  = document.getElementById('busca-peso');
  const peso = parseFloat(pesoInput?.value) || 100;
  const nomeCustom = document.getElementById('busca-nome-custom').value.trim();

  fichaIngredientes.push({
    ...ing,
    _uid: `uid_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,
    peso_g: peso,
    nomeCustom: nomeCustom || ing.nome,
    acucarAdicionado_g: 0,
  });

  document.getElementById('busca-input').value = '';
  document.getElementById('busca-nome-custom').value = '';
  if (pesoInput) pesoInput.value = 100;
  document.getElementById('busca-dropdown').style.display = 'none';

  renderTabelaIngredientes();
  recalcular();
  toast(`"${ing.nome.substring(0,30)}" adicionado`, 'success');
}

// Ingrediente manual (nome livre, sem TACO)
function adicionarIngredienteManual() {
  const nomeEl  = document.getElementById('busca-nome-custom');
  const pesoEl  = document.getElementById('busca-peso');
  const kcalEl  = document.getElementById('busca-kcal-manual');
  const carbEl  = document.getElementById('busca-carb-manual');
  const protEl  = document.getElementById('busca-prot-manual');
  const lipidEl = document.getElementById('busca-lipid-manual');

  const nomeManual = document.getElementById('manual-nome');
  const pesoManual  = document.getElementById('manual-peso');
  const kcalManual  = document.getElementById('manual-kcal');
  const carbManual  = document.getElementById('manual-carb');
  const protManual  = document.getElementById('manual-prot');
  const lipidManual = document.getElementById('manual-lipid');

  const nome = nomeManual?.value.trim();
  if (!nome) { toast('Informe o nome do ingrediente', 'error'); return; }

  // Cria o novo ingrediente (valores absolutos conforme input)
  const peso_g = parseFloat(pesoManual?.value) || 100;
  const novoIng = {
    id: `man_${Date.now()}`,
    nome,
    nomeCustom: nome,
    grupo: 'Manual',
    peso_g,
    kcal:    parseFloat(kcalManual?.value)  || 0,
    carb:    parseFloat(carbManual?.value)  || 0,
    prot:    parseFloat(protManual?.value)  || 0,
    lipid:   parseFloat(lipidManual?.value) || 0,
    satFat:  0, transFat: 0, fibra: 0, sodio: 0,
    acucarAdicionado_g: 0,
    alergenos: detectarAlergenosManual(nome),
  };

  // Normaliza os macros para 100g para salvar no banco de dados local
  const fatorBanco = 100 / peso_g;
  const ingParaBanco = { ...novoIng,
    peso_g: 100,
    kcal: arredondar(novoIng.kcal * fatorBanco, 1),
    carb: arredondar(novoIng.carb * fatorBanco, 1),
    prot: arredondar(novoIng.prot * fatorBanco, 1),
    lipid: arredondar(novoIng.lipid * fatorBanco, 1),
  };
  salvarIngredienteCustomizado(ingParaBanco);

  // Adiciona a ficha na porção daquele momento
  _addIngredienteToFicha({ ...novoIng, _uid: `uid_${Date.now()}_${Math.random().toString(36).slice(2,6)}` });

  // Limpa campos manuais
  nomeManual.value = '';
  if (pesoManual)  pesoManual.value  = 100;
  if (kcalManual)  kcalManual.value  = '';
  if (carbManual)  carbManual.value  = '';
  if (protManual)  protManual.value  = '';
  if (lipidManual) lipidManual.value = '';

  trocarAbaBusca('taco');
}

function detectarAlergenosManual(nome) {
  const alergenos = [];
  const n = nome.toLowerCase();
  if (n.includes('trigo') || n.includes('glúten') || n.includes('farinha')) alergenos.push('gluten','trigo');
  if (n.includes('leite') || n.includes('queijo') || n.includes('manteiga') || n.includes('creme')) alergenos.push('leite','lactose');
  if (n.includes('soja')) alergenos.push('soja');
  if (n.includes('ovo') || n.includes('gema') || n.includes('clara')) alergenos.push('ovo');
  if (n.includes('amendoim')) alergenos.push('amendoim');
  if (n.includes('castanha') || n.includes('noz') || n.includes('amêndoa')) alergenos.push('castanha');
  if (n.includes('peixe') || n.includes('atum') || n.includes('sardinha')) alergenos.push('peixe');
  return alergenos;
}

function atualizarPeso(uid, valor) {
  const ing = fichaIngredientes.find(i => i._uid === uid);
  if (ing) {
    ing.peso_g = parseFloat(valor) || 0;
    renderTabelaIngredientes();
    recalcular();
  }
}

function atualizarAcucar(uid, valor) {
  const ing = fichaIngredientes.find(i => i._uid === uid);
  if (ing) ing.acucarAdicionado_g = parseFloat(valor) || 0;
  recalcular();
}

function removerIngrediente(uid) {
  fichaIngredientes = fichaIngredientes.filter(i => i._uid !== uid);
  renderTabelaIngredientes();
  recalcular();
}

// === Recalculo nutricional em tempo real ===
function recalcular() {
  if (fichaIngredientes.length === 0) {
    limparResultados();
    return;
  }

  const perda       = parseFloat(document.getElementById('ficha-perda')?.value) || 0;
  const pesoPorcao  = parseFloat(document.getElementById('ficha-porcao')?.value) || 100;
  const numPorcoes  = parseInt(document.getElementById('ficha-num-porcoes')?.value) || null;

  const totaisReceita = calcularNutricional(fichaIngredientes, perda);
  const pesoFinal     = totaisReceita.pesoTotal;
  const porcao        = calcularPorPorcao(totaisReceita, pesoFinal, pesoPorcao);

  if (!porcao) { limparResultados(); return; }

  const vd      = calcularVD(porcao);
  const alertas = verificarAlertas(porcao);
  const decls   = gerarDeclaracoes(fichaIngredientes);

  // Atualizar painel de preview nutricional
  renderPreviewNutricional(porcao, vd, alertas, decls, pesoFinal, numPorcoes);

  // Armazenar resultado atual para salvar depois
  AppState._calculoAtual = { totaisReceita, porcao, vd, alertas, decls, pesoFinal };
}

function limparResultados() {
  const el = document.getElementById('preview-nutricional');
  if (el) el.innerHTML = `
    <div class="empty-state" style="padding:40px 20px">
      <div class="empty-icon-wrap">${Icons.calculator}</div>
      <p>Adicione ingredientes para ver o c\u00e1lculo nutricional</p>
    </div>`;
  AppState._calculoAtual = null;
}

function renderPreviewNutricional(porcao, vd, alertas, decls, pesoFinal, numPorcoes) {
  const el = document.getElementById('preview-nutricional');
  if (!el) return;

  // Alertas RDC 429
  const alertasHTML = alertas.map(a => `
    <div class="rdc429-alerta">
      <div class="octa"></div>
      ${a.label}
    </div>`).join('');

  // Declarações alergênicos
  const declsHTML = decls.declaracoes.map(d => `
    <span class="gluten-badge ${d.tipo}" title="${d.texto}">${d.texto}</span>
  `).join('');

  // Ingredientes ordenados por peso
  const ingOrdenados = ordenarIngredientesPeso(fichaIngredientes);
  const listaIng = ingOrdenados.map(i => i.nomeCustom || i.nome).join(', ');

  // Grupos nutricionais
  let gruposHTML = '';
  if (typeof detectarGrupos === 'function') {
    const alSet = new Set(fichaIngredientes.flatMap(i => i.alergenos || []));
    const grupos = detectarGrupos(porcao, alSet, fichaIngredientes);
    if (grupos.length > 0) {
      gruposHTML = `
        <div class="grupos-preview-card">
          ${renderGrupos(grupos, false)}
        </div>`;
    }
  }

  el.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:16px;">
      ${gruposHTML}

      ${alertas.length > 0 ? `
        <div>
          <p style="font-size:0.72rem; font-weight:700; color:var(--text-light); letter-spacing:.1em; text-transform:uppercase; margin-bottom:8px;">Alertas Nutricionais &mdash; RDC 429/2020</p>
          <div class="rdc429-preview">${alertasHTML}</div>
        </div>` : ''}

      <div>
        <p style="font-size:0.72rem; font-weight:700; color:var(--text-light); letter-spacing:.1em; text-transform:uppercase; margin-bottom:8px;">Tabela Nutricional &mdash; IN 75/2020</p>
        ${renderTabelaNutricional(porcao, vd, '', numPorcoes)}
      </div>

      <div style="background:var(--cream); border-radius:var(--radius-sm); padding:12px 16px; font-size:0.83rem; color:var(--text-mid);">
        <strong>Peso final da receita:</strong> ${arredondar(pesoFinal, 1)} g
        ${numPorcoes ? `&middot; <strong>${numPorcoes}</strong> por&ccedil;&otilde;es de <strong>${porcao.pesoPorcao}g</strong>` : ''}
      </div>

      <div>
        <p style="font-size:0.72rem; font-weight:700; color:var(--text-light); letter-spacing:.1em; text-transform:uppercase; margin-bottom:8px;">Declara&ccedil;&otilde;es Obrigat&oacute;rias</p>
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;">${declsHTML}</div>
        ${decls.declaracaoComposta ? `<p style="font-size:0.78rem; font-weight:600; color:var(--text-dark); margin-top:6px;">${decls.declaracaoComposta}</p>` : ''}
      </div>

      <div style="background:var(--cream); border-radius:var(--radius-sm); padding:12px 16px;">
        <p style="font-size:0.72rem; font-weight:700; color:var(--text-light); letter-spacing:.1em; text-transform:uppercase; margin-bottom:6px;">Ingredientes &mdash; ordem decrescente por peso</p>
        <p style="font-size:0.78rem; color:var(--text-dark); line-height:1.5;">${listaIng || '&mdash;'}</p>
      </div>
    </div>`;
}

// === Salvar Receita ===
function salvarReceita() {
  const nome = document.getElementById('ficha-nome')?.value.trim();
  if (!nome) { toast('Informe o nome do produto', 'error'); return; }
  if (fichaIngredientes.length === 0) { toast('Adicione ao menos 1 ingrediente', 'error'); return; }

  const pesoPorcao   = parseFloat(document.getElementById('ficha-porcao')?.value) || 100;
  const numPorcoes   = parseInt(document.getElementById('ficha-num-porcoes')?.value) || null;
  const perda        = parseFloat(document.getElementById('ficha-perda')?.value) || 0;
  const fabricante   = document.getElementById('ficha-fabricante')?.value.trim();
  const dataFabISO   = document.getElementById('ficha-fab-date')?.value;
  const vidaUtil     = parseInt(document.getElementById('ficha-vida-util')?.value) || null;
  const unidade      = document.getElementById('ficha-vida-unidade')?.value || 'dias';
  const lote         = document.getElementById('ficha-lote')?.value.trim();

  // Calcular
  const totais = calcularNutricional(fichaIngredientes, perda);
  const porcao  = calcularPorPorcao(totais, totais.pesoTotal, pesoPorcao);
  const vd      = porcao ? calcularVD(porcao) : {};
  const alertas = porcao ? verificarAlertas(porcao) : [];
  const decls   = gerarDeclaracoes(fichaIngredientes);

  // Validade
  let validadeObj = null;
  if (dataFabISO && vidaUtil) {
    const dataFab = new Date(dataFabISO);
    const dataVal = calcularValidade(dataFabISO, vidaUtil, unidade);
    validadeObj = {
      dataFabricacaoISO: dataFabISO,
      fabricacao: formatarData(dataFab),
      validade: formatarData(dataVal),
      dataValidade: dataVal?.toISOString(),
      vidaUtil,
      unidade,
    };
  }

  // Calcular grupos nutricionais
  let gruposSalvos = [];
  if (typeof detectarGrupos === 'function' && porcao) {
    const alSet = new Set(fichaIngredientes.flatMap(i => i.alergenos || []));
    gruposSalvos = detectarGrupos(porcao, alSet, fichaIngredientes).map(g => g.id);
  }

  const receita = {
    id: fichaIdEdicao || `rec_${Date.now()}`,
    nome,
    fabricante,
    ingredientes: fichaIngredientes,
    perdaCozimento: perda,
    pesoPorcao,
    numeroPorcoes: numPorcoes,
    porcao,
    vd,
    alertas,
    declaracoes: decls,
    grupos: gruposSalvos,
    validade: validadeObj,
    lote,
    pesoFinal: totais.pesoTotal,
    criadoEm: fichaIdEdicao
      ? (AppState.receitas.find(r => r.id === fichaIdEdicao)?.criadoEm || new Date().toISOString())
      : new Date().toISOString(),
    atualizadoEm: new Date().toISOString(),
  };

  if (fichaIdEdicao) {
    const idx = AppState.receitas.findIndex(r => r.id === fichaIdEdicao);
    if (idx !== -1) AppState.receitas[idx] = receita;
  } else {
    AppState.receitas.push(receita);
  }

  salvarDados();
  fichaIdEdicao = null;
  toast(`Ficha "${nome}" salva com sucesso`, 'success');
  setTimeout(() => navegarPara('etiquetas'), 600);
}

// ============================================================
// ETIQUETAS
// ============================================================
function renderEtiquetas() {
  const el = document.getElementById('etiquetas-list');
  if (!el) return;

  if (AppState.receitas.length === 0) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon-wrap">${Icons.tag}</div>
        <h3>Nenhuma etiqueta ainda</h3>
        <p>Crie uma ficha técnica para gerar a etiqueta</p>
        <button class="btn btn-primary" onclick="navegarPara('nova-ficha')">Nova ficha técnica</button>
      </div>`;
    return;
  }

  el.innerHTML = AppState.receitas
    .sort((a,b) => new Date(b.atualizadoEm) - new Date(a.atualizadoEm))
    .map(r => `
    <div class="etiqueta-list-item">
      <div class="card-thumb">${Icons.fileText}</div>
      <div class="etiqueta-list-info">
        <h3>${r.nome}</h3>
        <div class="etiqueta-list-meta">
          ${r.ingredientes?.length || 0} ingredientes &middot;
          ${r.porcao?.kcal || 0} kcal/porção &middot;
          Lote: ${r.lote || '&mdash;'} &middot;
          ${r.validade?.validade ? 'Val: ' + r.validade.validade : 'Sem validade'}
        </div>
      </div>
      <div class="etiqueta-list-actions">
        <button class="btn btn-sm btn-secondary" onclick="visualizarEtiqueta('${r.id}')">${Icons.eye} Ver</button>
        <button class="btn btn-sm btn-primary" onclick="imprimirReceita('${r.id}')">${Icons.printer} Imprimir</button>
        <button class="btn btn-sm btn-secondary" onclick="exportarExcelReceita('${r.id}')">${Icons.barChart} Excel</button>
        <button class="btn btn-sm btn-ghost btn-icon" onclick="editarReceita('${r.id}')" title="Editar">${Icons.edit}</button>
        <button class="btn btn-sm btn-danger btn-icon" onclick="excluirReceita('${r.id}')" title="Excluir">${Icons.trash}</button>
      </div>
    </div>`).join('');
}

function visualizarEtiqueta(id) {
  const r = AppState.receitas.find(r => r.id === id);
  if (!r) return;
  abrirModalEtiqueta(r);
}

function abrirModalEtiqueta(receita) {
  const html = renderEtiquetaCompleta(receita);
  const modal = document.getElementById('modal-overlay');
  const body  = document.getElementById('modal-body');
  if (!modal || !body) return;
  body.innerHTML = html;
  modal.style.display = 'flex';
}

function fecharModal() {
  const modal = document.getElementById('modal-overlay');
  if (modal) modal.style.display = 'none';
}

// ============================================================
// VALIDADE
// ============================================================
function renderValidade() {
  const el = document.getElementById('validade-panel');
  if (!el) return;

  if (AppState.receitas.length === 0) {
    el.innerHTML = `<div class="empty-state"><div class="empty-icon-wrap">${Icons.clock}</div><h3>Nenhum produto cadastrado</h3></div>`;
    return;
  }

  el.innerHTML = AppState.receitas.map(r => {
    const v = r.validade;
    const status = v?.dataValidade ? statusValidade(new Date(v.dataValidade)) : 'indefinido';
    const statusLabels = { ok: 'Dentro do prazo', atencao: 'Atenção', critico: 'Crítico', vencido: 'Vencido', indefinido: 'Sem validade' };

    let progresso = 0;
    if (v?.dataFabricacaoISO && v?.dataValidade) {
      const fab = new Date(v.dataFabricacaoISO).getTime();
      const val = new Date(v.dataValidade).getTime();
      const agora = Date.now();
      progresso = Math.max(0, Math.min(100, ((agora - fab) / (val - fab)) * 100));
    }

    return `
    <div class="validade-card">
      <div class="validade-card-header">
        <div>
          <h3>${r.nome}</h3>
          <span class="validade-badge ${status}" style="font-size:0.7rem; padding:2px 10px;">${statusLabels[status]}</span>
        </div>
        <button class="btn btn-sm btn-ghost btn-icon" onclick="editarReceita('${r.id}')" title="Editar">✏️</button>
      </div>
      <div class="validade-progress">
        <div class="validade-progress-bar ${status}" style="width:${progresso}%"></div>
      </div>
      <div class="validade-meta">
        <div><span class="label">Fabricação</span><br>${v?.fabricacao || '—'}</div>
        <div><span class="label">Validade</span><br>${v?.validade || '—'}</div>
        <div><span class="label">Lote</span><br>${r.lote || '—'}</div>
        <div><span class="label">Vida útil</span><br>${v?.vidaUtil ? v.vidaUtil + ' ' + v.unidade : '—'}</div>
      </div>
    </div>`;
  }).join('');
}

// ============================================================
// IMPRIMIR / EXPORTAR
// ============================================================
function renderImprimir() {
  const el = document.getElementById('imprimir-list');
  if (!el) return;

  if (AppState.receitas.length === 0) {
    el.innerHTML = `<div class="empty-state"><div class="empty-icon-wrap">${Icons.printer}</div><h3>Nenhum produto para imprimir</h3></div>`;
    return;
  }

  el.innerHTML = AppState.receitas.map(r => `
    <div class="etiqueta-list-item">
      <div class="card-thumb">${Icons.fileText}</div>
      <div class="etiqueta-list-info">
        <h3>${r.nome}</h3>
        <div class="etiqueta-list-meta">Lote: ${r.lote || '&mdash;'} &middot; ${r.porcao?.kcal || 0} kcal &middot; ${r.ingredientes?.length || 0} ingredientes</div>
      </div>
      <div class="etiqueta-list-actions">
        <button class="btn btn-primary" onclick="imprimirReceita('${r.id}')">${Icons.printer} PDF / Imprimir</button>
        <button class="btn btn-secondary" onclick="exportarExcelReceita('${r.id}')">${Icons.barChart} Excel</button>
      </div>
    </div>`).join('');
}

function imprimirReceita(id) {
  const r = AppState.receitas.find(r => r.id === id);
  if (!r) return;

  const janela = window.open('', '_blank');
  const etiqueta = renderEtiquetaCompleta(r);

  // Caminho base para CSS
  const base = window.location.href.replace(/[^/]*$/, '');

  janela.document.write(`
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Etiqueta — ${r.nome}</title>
  <link rel="stylesheet" href="${base}css/style.css">
  <style>
    * { box-sizing: border-box; }
    html, body {
      background: white;
      margin: 0;
      padding: 20px;
      min-height: auto;
      font-family: 'Inter', Arial, sans-serif;
    }
    .etiqueta-completa {
      max-width: 560px;
      margin: 0 auto;
      overflow: visible !important;
      page-break-inside: avoid;
    }
    .print-controls {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 2px solid #f0e8dc;
    }
    .print-controls h2 {
      font-family: 'Playfair Display', Georgia, serif;
      color: #3B1F0E;
      margin: 0;
      font-size: 1.2rem;
    }
    .print-controls button {
      padding: 10px 22px;
      background: #5C3317;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.9rem;
      font-weight: 600;
    }
    @media print {
      .print-controls { display: none; }
      body { padding: 0; }
      .etiqueta-completa { box-shadow: none; border: 1px solid #ccc; }
    }
  </style>
</head>
<body>
  <div class="print-controls">
    <h2>Rótula Chef &mdash; Etiqueta Nutricional</h2>
    <button onclick="window.print()">🖨️ Imprimir / Salvar PDF</button>
  </div>
  ${etiqueta}
  <script>setTimeout(() => window.print(), 900);<\/script>
</body>
</html>`);
  janela.document.close();
}

function exportarExcelReceita(id) {
  const r = AppState.receitas.find(r => r.id === id);
  if (!r) { exportarExcelTodos(); return; }
  exportarExcelLista([r]);
}

function exportarExcelTodos() {
  exportarExcelLista(AppState.receitas);
}

function exportarExcelLista(lista) {
  if (typeof XLSX === 'undefined') {
    toast('Biblioteca Excel não carregada', 'error');
    return;
  }

  const wb = XLSX.utils.book_new();

  // Aba: Receitas
  const receitasData = [
    ['Nome', 'Fabricante', 'Lote', 'Porção (g)', 'Nº Porções', 'Peso Final (g)',
     'Kcal', 'Carb (g)', 'Prot (g)', 'Gordura Total (g)', 'Gord. Saturada (g)',
     'Gord. Trans (g)', 'Fibra (g)', 'Sódio (mg)', 'Fabricação', 'Validade'],
    ...lista.map(r => [
      r.nome, r.fabricante || '', r.lote || '',
      r.pesoPorcao || '', r.numeroPorcoes || '', arredondar(r.pesoFinal, 1) || '',
      r.porcao?.kcal || '', r.porcao?.carb || '', r.porcao?.prot || '',
      r.porcao?.lipid || '', r.porcao?.satFat || '', r.porcao?.transFat || '',
      r.porcao?.fibra || '', r.porcao?.sodio || '',
      r.validade?.fabricacao || '', r.validade?.validade || '',
    ]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(receitasData), 'Receitas');

  // Aba: Ingredientes
  const ingData = [
    ['Receita', 'Ingrediente', 'Peso (g)', 'Kcal', 'Carb (g)', 'Prot (g)', 'Gord (g)', 'Sódio (mg)', 'Açúcar Adicionado (g)'],
    ...lista.flatMap(r =>
      (r.ingredientes || []).map(ing => [
        r.nome, ing.nomeCustom || ing.nome, ing.peso_g,
        arredondar((ing.kcal || 0) * ing.peso_g / 100),
        arredondar((ing.carb || 0) * ing.peso_g / 100, 1),
        arredondar((ing.prot || 0) * ing.peso_g / 100, 1),
        arredondar((ing.lipid || 0) * ing.peso_g / 100, 1),
        arredondar((ing.sodio || 0) * ing.peso_g / 100),
        ing.acucarAdicionado_g || 0,
      ])
    ),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(ingData), 'Ingredientes');

  XLSX.writeFile(wb, `RotulaChef_${new Date().toISOString().slice(0,10)}.xlsx`);
  toast('Excel exportado!', 'success');
}

// ============================================================
// UTILIDADES
// ============================================================
function abrirReceita(id) { visualizarEtiqueta(id); }

function editarReceita(id) {
  const r = AppState.receitas.find(r => r.id === id);
  if (!r) return;
  fecharModal();
  navegarPara('nova-ficha');
  setTimeout(() => renderNovaFicha(r), 50);
}

function excluirReceita(id) {
  const r = AppState.receitas.find(r => r.id === id);
  if (!r) return;
  if (!confirm(`Excluir "${r.nome}"?`)) return;
  AppState.receitas = AppState.receitas.filter(r => r.id !== id);
  salvarDados();
  toast('Ficha excluída', 'warning');
  renderDashboard();
  if (AppState.viewAtual === 'etiquetas') renderEtiquetas();
  if (AppState.viewAtual === 'validade')  renderValidade();
}

function gerarNovoLote() {
  const el = document.getElementById('ficha-lote');
  if (el) el.value = gerarLote();
}

function toast(msg, tipo = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast ${tipo}`;
  const icn = tipo === 'success' ? Icons.check : tipo === 'error' ? Icons.x : Icons.alertTriangle;
  el.innerHTML = `<span class="icon-wrap">${icn}</span> ${msg}`;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

// Fechar dropdown ao clicar fora
document.addEventListener('click', (e) => {
  const dropdown = document.getElementById('busca-dropdown');
  if (dropdown && !e.target.closest('.busca-wrapper')) {
    dropdown.style.display = 'none';
  }
});
