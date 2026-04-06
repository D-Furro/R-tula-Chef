// ============================================================
// RÓTULA CHEF — grupos.js
// Classificação automática de grupos nutricionais
// Baseado nos macros calculados + ingredientes detectados
// ============================================================

/**
 * DEFINIÇÃO DOS GRUPOS
 * Cada grupo possui:
 *  - id, label, descricao
 *  - cor (para o badge CSS)
 *  - icone SVG
 *  - criterio: função(porcao, alergenos, ingredientes) → boolean
 */
const GRUPOS_CONFIG = [
  // ─── ESTILO DE VIDA ──────────────────────────────────────
  {
    id: 'vegano',
    label: 'Vegano',
    descricao: 'Sem ingredientes de origem animal',
    cor: 'green-dark',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
    criterio: (porcao, alergenos, ingredientes) => {
      // Sem nenhum alérgeno animal
      const animais = ['leite', 'lactose', 'ovo', 'peixe', 'crustaceo', 'molusco'];
      if (animais.some(a => alergenos.has(a))) return false;
      // Sem carnes por nome
      const carneKeys = ['frango', 'carne', 'bacon', 'peito de peru', 'presunto', 'atum',
        'sardinha', 'salmão', 'peixe', 'camarão', 'linguiça', 'salame', 'salaminho',
        'parma', 'pancetta', 'costela', 'bife', 'picanha', 'pernil', 'torresmo'];
      return !_contemIngrediente(ingredientes, carneKeys);
    },
  },
  {
    id: 'vegetariano',
    label: 'Vegetariano',
    descricao: 'Sem carnes ou frutos do mar',
    cor: 'green',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 0 1 10 10c0 5.52-4.48 10-10 10S2 17.52 2 12"/><path d="M12 6v6l4 2"/></svg>`,
    criterio: (porcao, alergenos, ingredientes) => {
      const carneKeys = ['frango', 'carne', 'bacon', 'peito de peru', 'presunto', 'atum',
        'sardinha', 'salmão', 'peixe', 'camarão', 'linguiça', 'salame', 'salaminho',
        'parma', 'pancetta', 'costela', 'bife', 'picanha', 'pernil', 'torresmo'];
      const peixes = ['peixe', 'crustaceo', 'molusco'];
      if (peixes.some(a => alergenos.has(a))) return false;
      return !_contemIngrediente(ingredientes, carneKeys);
    },
  },

  // ─── INTOLERÂNCIAS ────────────────────────────────────────
  {
    id: 'sem-lactose',
    label: 'Sem Lactose',
    descricao: 'Ausência de lactose e derivados do leite',
    cor: 'blue',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>`,
    criterio: (porcao, alergenos) =>
      !alergenos.has('leite') && !alergenos.has('lactose'),
  },
  {
    id: 'sem-gluten',
    label: 'Sem Glúten',
    descricao: 'Não contém glúten (trigo, cevada, centeio, aveia)',
    cor: 'amber',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>`,
    criterio: (porcao, alergenos) =>
      !alergenos.has('gluten') && !alergenos.has('trigo'),
  },
  {
    id: 'sem-ovos',
    label: 'Sem Ovos',
    descricao: 'Não contém ovos ou derivados',
    cor: 'yellow',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>`,
    criterio: (porcao, alergenos) => !alergenos.has('ovo'),
  },
  {
    id: 'sem-soja',
    label: 'Sem Soja',
    descricao: 'Não contém soja ou derivados',
    cor: 'olive',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>`,
    criterio: (porcao, alergenos) => !alergenos.has('soja'),
  },

  // ─── MACRONUTRIENTES ──────────────────────────────────────
  {
    id: 'low-carb',
    label: 'Low Carb',
    descricao: 'Menos de 15g de carboidratos por porção',
    cor: 'orange',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
    criterio: (porcao) => (porcao.carb || 0) < 15,
  },
  {
    id: 'keto',
    label: 'Keto Friendly',
    descricao: 'Menos de 5g de carbs + gordura > 60% das calorias',
    cor: 'purple',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    criterio: (porcao) => {
      if (!porcao.kcal || porcao.kcal === 0) return false;
      const carbG   = porcao.carb   || 0;
      const lipidG  = porcao.lipid  || 0;
      const gordPct = (lipidG * 9 / porcao.kcal) * 100;
      return carbG < 5 && gordPct >= 60;
    },
  },
  {
    id: 'alto-proteina',
    label: 'Alto em Proteína',
    descricao: 'Mais de 15g de proteína por porção',
    cor: 'red',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>`,
    criterio: (porcao) => (porcao.prot || 0) >= 15,
  },
  {
    id: 'fonte-proteina',
    label: 'Fonte de Proteína',
    descricao: 'Entre 8g e 15g de proteína por porção',
    cor: 'coral',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>`,
    criterio: (porcao) => {
      const p = porcao.prot || 0;
      return p >= 8 && p < 15;
    },
  },
  {
    id: 'poucas-calorias',
    label: 'Poucas Calorias',
    descricao: 'Menos de 150 kcal por porção',
    cor: 'teal',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    criterio: (porcao) => (porcao.kcal || 0) < 150 && (porcao.kcal || 0) > 0,
  },
  {
    id: 'rico-fibras',
    label: 'Rico em Fibras',
    descricao: '3g ou mais de fibra alimentar por porção',
    cor: 'lime',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="3" x2="12" y2="21"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    criterio: (porcao) => (porcao.fibra || 0) >= 3,
  },
  {
    id: 'baixo-sodio',
    label: 'Baixo Sódio',
    descricao: 'Menos de 300mg de sódio por porção',
    cor: 'sky',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>`,
    criterio: (porcao) => (porcao.sodio || 0) < 300,
  },
  {
    id: 'sem-acucar-adicionado',
    label: 'Sem Açúcar Adicionado',
    descricao: 'Não contém açúcar adicionado na formulação',
    cor: 'pink',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>`,
    criterio: (porcao) => (porcao.acucarAdicionado || 0) === 0,
  },
  {
    id: 'zero-acucar',
    label: 'Zero Açúcar',
    descricao: 'Carboidratos totais < 2g e sem açúcar adicionado',
    cor: 'mint',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    criterio: (porcao) =>
      (porcao.carb || 0) < 2 && (porcao.acucarAdicionado || 0) === 0,
  },
  {
    id: 'baixo-gordura-saturada',
    label: 'Baixo em Gordura Saturada',
    descricao: 'Menos de 2g de gordura saturada por porção',
    cor: 'indigo',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    criterio: (porcao) => (porcao.satFat || 0) < 2,
  },

  // ─── ALERTAS DE EXCESSO ───────────────────────────────────
  {
    id: 'alto-acucar',
    label: 'Alto em Açúcar',
    descricao: 'Açúcar adicionado ultrapassa 20% do valor diário por porção',
    cor: 'warning',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    criterio: (porcao) =>
      pct(porcao.acucarAdicionado || 0, 50) >= 20,
    isAlerta: true,
  },
  {
    id: 'alto-sodio',
    label: 'Alto em Sódio',
    descricao: 'Sódio ultrapassa 20% do valor diário por porção',
    cor: 'warning',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    criterio: (porcao) => pct(porcao.sodio || 0, 2400) >= 20,
    isAlerta: true,
  },
  {
    id: 'alto-gordura-saturada',
    label: 'Alto em Gordura Saturada',
    descricao: 'Gordura saturada ultrapassa 20% do valor diário por porção',
    cor: 'warning',
    icone: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    criterio: (porcao) => pct(porcao.satFat || 0, 22) >= 20,
    isAlerta: true,
  },
];

// ─── Paleta de cores dos badges ───────────────────────────
const GRUPO_CORES = {
  'green-dark': { bg: '#1b5e20', text: '#fff' },
  'green':      { bg: '#2e7d32', text: '#fff' },
  'blue':       { bg: '#1565c0', text: '#fff' },
  'amber':      { bg: '#e65100', text: '#fff' },
  'yellow':     { bg: '#f9a825', text: '#333' },
  'olive':      { bg: '#558b2f', text: '#fff' },
  'orange':     { bg: '#bf360c', text: '#fff' },
  'purple':     { bg: '#4a148c', text: '#fff' },
  'red':        { bg: '#b71c1c', text: '#fff' },
  'coral':      { bg: '#c62828', text: '#fff' },
  'teal':       { bg: '#00695c', text: '#fff' },
  'lime':       { bg: '#33691e', text: '#fff' },
  'sky':        { bg: '#0277bd', text: '#fff' },
  'pink':       { bg: '#880e4f', text: '#fff' },
  'mint':       { bg: '#004d40', text: '#fff' },
  'indigo':     { bg: '#283593', text: '#fff' },
  'warning':    { bg: '#e65100', text: '#fff' },
};

// ─── Funções auxiliares ───────────────────────────────────
function _contemIngrediente(ingredientes, keywords) {
  return ingredientes.some(ing => {
    const nome = (ing.nomeCustom || ing.nome || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return keywords.some(k =>
      nome.includes(k.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
    );
  });
}

function pct(val, ref) {
  if (!ref || ref === 0) return 0;
  return (val / ref) * 100;
}

// ─── Função principal ─────────────────────────────────────
/**
 * Detecta todos os grupos aplicáveis a uma receita
 * @param {object} porcao   - macros por porção
 * @param {Set}    alergenos - Set de alérgenos detectados
 * @param {array}  ingredientes - lista de ingredientes
 * @returns {array} lista de grupos aplicáveis
 */
function detectarGrupos(porcao, alergenos, ingredientes) {
  if (!porcao) return [];
  return GRUPOS_CONFIG.filter(g => {
    try {
      return g.criterio(porcao, alergenos, ingredientes);
    } catch {
      return false;
    }
  });
}

/**
 * Renderiza os badges de grupos como HTML
 * @param {array}  grupos   - resultado de detectarGrupos()
 * @param {boolean} compacto - layout compacto para cards
 * @returns {string} HTML dos badges
 */
function renderGrupos(grupos, compacto = false) {
  if (!grupos || grupos.length === 0) return '';

  // Separar positivos dos alertas
  const positivos = grupos.filter(g => !g.isAlerta);
  const alertas   = grupos.filter(g => g.isAlerta);

  const badge = (g) => {
    const cor = GRUPO_CORES[g.cor] || GRUPO_CORES['teal'];
    return `<span class="grupo-badge ${compacto ? 'grupo-badge--sm' : ''}"
      style="background:${cor.bg}; color:${cor.text};"
      title="${g.descricao}">
      <span class="grupo-badge-icon">${g.icone}</span>
      ${g.label}
    </span>`;
  };

  const badgesPositivos = positivos.map(badge).join('');
  const badgesAlertas   = alertas.map(badge).join('');

  if (compacto) {
    return `<div class="grupos-wrap">${badgesPositivos}${badgesAlertas}</div>`;
  }

  return `
    <div class="grupos-container">
      ${positivos.length > 0 ? `
        <div class="grupos-secao">
          <p class="grupos-secao-label">Perfil Nutricional</p>
          <div class="grupos-wrap">${badgesPositivos}</div>
        </div>` : ''}
      ${alertas.length > 0 ? `
        <div class="grupos-secao">
          <p class="grupos-secao-label grupos-secao-label--alerta">Alertas ANVISA (RDC 429/2020)</p>
          <div class="grupos-wrap">${badgesAlertas}</div>
        </div>` : ''}
    </div>`;
}
