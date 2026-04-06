// Motor de Cálculo Nutricional
// Baseado em TACO e referências ANVISA IN 75/2020

// Valores Dietéticos de Referência (VDR) - ANVISA IN 75/2020
const VDR = {
  kcal:    2000,
  carb:    300,    // g
  prot:    75,     // g
  lipid:   65,     // g
  satFat:  22,     // g
  transFat: null,  // sem VD declarado
  fibra:   25,     // g
  sodio:   2400,   // mg
};

// Limiares para alertas frontais (RDC 429/2020)
// Alto em: > 20% do VDR por 100g ou porção conforme regulamentação
const LIMIAR_ALERTA = {
  // Por 100g do produto final
  acucarAdicionado: { kcalPct: null, vdPct: 20 }, // >20% VD de açúcar adicionado por porção
  gorduraSaturada:  { vdPct: 20 },  // >20% VD de gordura saturada por porção
  sodio:            { vdPct: 20 },  // >20% VD de sódio por porção
};

// VD para alerta (RDC 429 - valores por porção declarada)
const VD_ACUCAR = 50; // g/dia de açúcar total referência
const VD_GORDURA_SAT = 22; // g/dia
const VD_SODIO = 2400; // mg/dia

function calcularNutricional(ingredientes, perdaCozimento = 0) {
  // ingredientes: [{ id, nome, peso_g, acucarAdicionado_g }]
  // perdaCozimento: % de perda (0-100)
  
  let totais = {
    kcal: 0, carb: 0, prot: 0, lipid: 0,
    satFat: 0, transFat: 0, fibra: 0, sodio: 0,
    acucarAdicionado: 0,
    pesoTotal: 0,
  };
  
  ingredientes.forEach(ing => {
    const peso = parseFloat(ing.peso_g) || 0;
    const fator = peso / 100; // base TACO é por 100g
    
    totais.kcal    += (ing.kcal    || 0) * fator;
    totais.carb    += (ing.carb    || 0) * fator;
    totais.prot    += (ing.prot    || 0) * fator;
    totais.lipid   += (ing.lipid   || 0) * fator;
    totais.satFat  += (ing.satFat  || 0) * fator;
    totais.transFat+= (ing.transFat|| 0) * fator;
    totais.fibra   += (ing.fibra   || 0) * fator;
    totais.sodio   += (ing.sodio   || 0) * fator;
    totais.acucarAdicionado += (parseFloat(ing.acucarAdicionado_g) || 0);
    totais.pesoTotal += peso;
  });
  
  // Aplicar perda de cozimento
  const fatorPerda = 1 - (perdaCozimento / 100);
  totais.pesoTotal *= fatorPerda;
  // Nutrientes se concentram com a perda de água (exceto alguns)
  // Simplificação: peso final diminui, densidade nutricional aumenta proporcionalmente
  
  return totais;
}

function calcularPorPorcao(totais, pesoReceita, pesoPorcao) {
  // pesoReceita: peso final da receita em g (após perda)
  // pesoPorcao: peso de uma porção em g
  if (!pesoReceita || pesoReceita <= 0) return null;
  
  const fator = pesoPorcao / pesoReceita;
  
  return {
    kcal:             arredondar(totais.kcal * fator),
    carb:             arredondar(totais.carb * fator, 1),
    prot:             arredondar(totais.prot * fator, 1),
    lipid:            arredondar(totais.lipid * fator, 1),
    satFat:           arredondar(totais.satFat * fator, 1),
    transFat:         arredondar(totais.transFat * fator, 1),
    fibra:            arredondar(totais.fibra * fator, 1),
    sodio:            arredondar(totais.sodio * fator),
    acucarAdicionado: arredondar(totais.acucarAdicionado * fator, 1),
    pesoPorcao,
  };
}

function calcularVD(porcao) {
  return {
    kcal:    pct(porcao.kcal, VDR.kcal),
    carb:    pct(porcao.carb, VDR.carb),
    prot:    pct(porcao.prot, VDR.prot),
    lipid:   pct(porcao.lipid, VDR.lipid),
    satFat:  pct(porcao.satFat, VDR.satFat),
    transFat: null,
    fibra:   pct(porcao.fibra, VDR.fibra),
    sodio:   pct(porcao.sodio, VDR.sodio),
  };
}

function verificarAlertas(porcao) {
  const alertas = [];
  
  // %VD por porção
  const vdAcucar = pct(porcao.acucarAdicionado, VD_ACUCAR);
  const vdSatFat = pct(porcao.satFat, VD_GORDURA_SAT);
  const vdSodio  = pct(porcao.sodio, VD_SODIO);
  
  if (vdAcucar >= 20) {
    alertas.push({ tipo: "acucar", label: "ALTO EM AÇÚCAR ADICIONADO", pct: vdAcucar });
  }
  if (vdSatFat >= 20) {
    alertas.push({ tipo: "gordura", label: "ALTO EM GORDURA SATURADA", pct: vdSatFat });
  }
  if (vdSodio >= 20) {
    alertas.push({ tipo: "sodio", label: "ALTO EM SÓDIO", pct: vdSodio });
  }
  
  return alertas;
}

function pct(valor, referencia) {
  if (!referencia || referencia === 0) return null;
  return Math.round((valor / referencia) * 100);
}

function arredondar(valor, casas = 0) {
  const fator = Math.pow(10, casas);
  return Math.round(valor * fator) / fator;
}

// Ordenar ingredientes por peso decrescente (obrigatório ANVISA)
function ordenarIngredientesPeso(ingredientes) {
  return [...ingredientes].sort((a, b) => (parseFloat(b.peso_g) || 0) - (parseFloat(a.peso_g) || 0));
}
