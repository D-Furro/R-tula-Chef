// ============================================================
// RÓTULA CHEF — openfoodfacts.js
// Integração com Open Food Facts API (mundial, gratuita, sem API key)
// Cobre alimentos industrializados: Nutella, lácteos, chocolates, etc.
// Documentação: https://wiki.openfoodfacts.org/API
// ============================================================

const OFF_BASE = 'https://world.openfoodfacts.org';
const OFF_SEARCH_URL = `${OFF_BASE}/api/v2/search`;
const OFF_FIELDS = [
  'product_name', 'product_name_pt', 'brands', 'categories_tags',
  'nutriments', 'allergens_tags', 'traces_tags', 'image_small_url',
  'quantity', '_id',
].join(',');

// Cache em memória para evitar buscas repetidas
const _offCache = new Map();

/**
 * Busca ingredientes no Open Food Facts
 * @param {string} termo  - texto da busca
 * @param {number} limite - máximo de resultados
 * @returns {Promise<Array>} ingredientes no formato interno da aplicação
 */
async function buscarOpenFoodFacts(termo, limite = 8) {
  const chave = `${termo.toLowerCase()}_${limite}`;
  if (_offCache.has(chave)) return _offCache.get(chave);

  const params = new URLSearchParams({
    search_terms: termo,
    fields: OFF_FIELDS,
    page_size: limite,
    sort_by: 'unique_scans_n',   // mais escaneados = mais conhecidos
    json: '1',
  });

  try {
    const response = await fetch(`${OFF_SEARCH_URL}?${params}`, {
      headers: { 'User-Agent': 'RotulaChef/1.0 (cafeteria labelmaking tool)' },
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    const ingredientes = (data.products || [])
      .map(produto => mapearProdutoOFF(produto))
      .filter(i => i !== null);

    _offCache.set(chave, ingredientes);
    return ingredientes;
  } catch (err) {
    console.warn('[OpenFoodFacts] Erro na busca:', err.message);
    return [];
  }
}

/**
 * Mapeia um produto OFF para o formato interno de ingrediente
 */
function mapearProdutoOFF(produto) {
  const n = produto.nutriments || {};

  // Descartar produtos sem dados nutricionais mínimos
  const kcal = parseFloat(n['energy-kcal_100g'] || n['energy_100g'] / 4.184 || 0);
  if (kcal === 0 && !n['carbohydrates_100g'] && !n['proteins_100g']) return null;

  const nome = (
    produto.product_name_pt ||
    produto.product_name ||
    'Produto sem nome'
  ).trim();

  if (!nome || nome.length < 2) return null;

  const marca   = produto.brands?.split(',')[0]?.trim() || '';
  const nomeExib = marca ? `${nome} (${marca})` : nome;

  // Sódio: OFF fornece em g/100g, precisamos mg/100g
  const sodioG   = parseFloat(n['sodium_100g'] || 0);
  const sodioMg  = Math.round(sodioG * 1000);

  // Alergênicos: OFF usa tags no formato "en:gluten", "en:milk", etc.
  const allergenTags = [
    ...(produto.allergens_tags || []),
    ...(produto.traces_tags   || []),
  ];
  const alergenos = mapearAlergenosOFF(allergenTags);

  return {
    id:       `off_${produto._id || Math.random().toString(36).slice(2)}`,
    nome:     nomeExib,
    nomeExib, // cópia para display
    grupo:    'Open Food Facts',
    fonte:    'off',

    // Macros por 100g
    kcal:     arredondar(kcal, 1),
    carb:     arredondar(parseFloat(n['carbohydrates_100g'] || 0), 1),
    prot:     arredondar(parseFloat(n['proteins_100g']      || 0), 1),
    lipid:    arredondar(parseFloat(n['fat_100g']           || 0), 1),
    satFat:   arredondar(parseFloat(n['saturated-fat_100g'] || 0), 1),
    transFat: arredondar(parseFloat(n['trans-fat_100g']     || 0), 1),
    fibra:    arredondar(parseFloat(n['fiber_100g']         || 0), 1),
    sodio:    sodioMg,
    acucarAdicionado_g: 0, // usuário preenche manualmente se necessário

    alergenos,
  };
}

/**
 * Mapeia tags de alergênicos do OFF para o formato da aplicação
 */
function mapearAlergenosOFF(tags) {
  const mapa = {
    'gluten':     ['gluten', 'trigo'],
    'wheat':      ['gluten', 'trigo'],
    'milk':       ['leite', 'lactose'],
    'dairy':      ['leite', 'lactose'],
    'eggs':       ['ovo'],
    'egg':        ['ovo'],
    'soybeans':   ['soja'],
    'soy':        ['soja'],
    'peanuts':    ['amendoim'],
    'peanut':     ['amendoim'],
    'nuts':       ['castanha'],
    'tree-nuts':  ['castanha'],
    'fish':       ['peixe'],
    'crustaceans':['crustaceo'],
    'shellfish':  ['crustaceo'],
    'sesame':     ['sesamo'],
    'mustard':    ['mostarda'],
    'celery':     ['aipo'],
    'lupin':      ['lupino'],
    'sulphites':  ['sulfitos'],
    'molluscs':   ['molusco'],
  };

  const resultado = new Set();
  tags.forEach(tag => {
    // Tag formato: "en:gluten" ou "en:contains-gluten"
    const chave = tag.replace(/^[a-z]{2}:/, '').replace('contains-', '').replace('may-contain-', '');
    Object.keys(mapa).forEach(k => {
      if (chave.includes(k)) {
        mapa[k].forEach(a => resultado.add(a));
      }
    });
  });

  return Array.from(resultado);
}

/**
 * Busca por código de barras (EAN/UPC)
 * @param {string} codigoBarras
 * @returns {Promise<object|null>}
 */
async function buscarPorCodigoBarras(codigoBarras) {
  try {
    const response = await fetch(
      `${OFF_BASE}/api/v0/product/${codigoBarras}.json?fields=${OFF_FIELDS}`,
      { headers: { 'User-Agent': 'RotulaChef/1.0' } }
    );
    const data = await response.json();
    if (data.status === 1 && data.product) {
      return mapearProdutoOFF(data.product);
    }
    return null;
  } catch {
    return null;
  }
}
