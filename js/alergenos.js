// Módulo de Detecção de Alergênicos
// Baseado na ANVISA RDC 26/2015

const ALERGENOS_CONFIG = {
  gluten:    { label: "GLÚTEN", msg_sim: "CONTÉM GLÚTEN", msg_nao: "NÃO CONTÉM GLÚTEN", keys: ["gluten", "trigo", "cevada", "centeio", "aveia", "espelta"] },
  lactose:   { label: "LACTOSE", msg_sim: "CONTÉM LACTOSE", msg_nao: "", keys: ["leite", "lactose", "soro de leite", "manteiga", "queijo", "creme de leite"] },
  soja:      { label: "SOJA", msg_sim: "CONTÉM SOJA", msg_nao: "", keys: ["soja", "lecitina de soja", "proteína de soja"] },
  ovo:       { label: "OVO", msg_sim: "CONTÉM OVO", msg_nao: "", keys: ["ovo", "gema", "clara", "albumina"] },
  amendoim:  { label: "AMENDOIM", msg_sim: "CONTÉM AMENDOIM", msg_nao: "", keys: ["amendoim"] },
  castanha:  { label: "CASTANHA", msg_sim: "CONTÉM CASTANHA", msg_nao: "", keys: ["castanha", "noz", "nozes", "avelã", "macadâmia", "pistache", "pecã", "amêndoa", "caju"] },
  peixe:     { label: "PEIXE", msg_sim: "CONTÉM PEIXE", msg_nao: "", keys: ["peixe", "atum", "sardinha", "bacalhau", "merluza", "tilápia", "salmão"] },
  crustaceo: { label: "CRUSTÁCEO", msg_sim: "CONTÉM CRUSTÁCEOS", msg_nao: "", keys: ["camarão", "caranguejo", "lagosta", "siri", "crustáceo"] },
  molusco:   { label: "MOLUSCO", msg_sim: "CONTÉM MOLUSCOS", msg_nao: "", keys: ["ostra", "mexilhão", "mariscos", "lula", "polvo", "molusco"] },
  sesamo:    { label: "GERGELIM", msg_sim: "CONTÉM GERGELIM (SÉSAMO)", msg_nao: "", keys: ["gergelim", "sésamo", "tahine"] },
  sulfito:   { label: "SULFITO", msg_sim: "CONTÉM SULFITO", msg_nao: "", keys: ["sulfito", "dióxido de enxofre", "metabissulfito"] },
  mostarda:  { label: "MOSTARDA", msg_sim: "CONTÉM MOSTARDA", msg_nao: "", keys: ["mostarda"] },
  aipo:      { label: "AIPO", msg_sim: "CONTÉM AIPO", msg_nao: "", keys: ["aipo", "salsão", "celery"] },
};

function detectarAlergenos(ingredientes) {
  const encontrados = new Set();
  
  ingredientes.forEach(ing => {
    const nomeBase = (ing.nomeCustom || ing.nome || "").toLowerCase();
    const alergenosBase = ing.alergenos || [];
    
    // Detectar por alergenos da base TACO
    alergenosBase.forEach(a => encontrados.add(a));
    
    // Detectar por nome do ingrediente customizado
    Object.entries(ALERGENOS_CONFIG).forEach(([key, config]) => {
      config.keys.forEach(k => {
        if (nomeBase.includes(k)) encontrados.add(key);
      });
    });
  });
  
  return encontrados;
}

function gerarDeclaracoes(ingredientes) {
  const encontrados = detectarAlergenos(ingredientes);
  const declaracoes = [];
  
  // Glúten é OBRIGATÓRIO declarar positivo ou negativo (IN 75/2020)
  if (encontrados.has("gluten")) {
    declaracoes.push({ tipo: "alerta", texto: ALERGENOS_CONFIG.gluten.msg_sim, icone: "⚠️" });
  } else {
    declaracoes.push({ tipo: "ok", texto: ALERGENOS_CONFIG.gluten.msg_nao, icone: "✓" });
  }
  
  // Lactose - declarar se contiver
  if (encontrados.has("lactose") || encontrados.has("leite")) {
    declaracoes.push({ tipo: "alerta", texto: ALERGENOS_CONFIG.lactose.msg_sim, icone: "⚠️" });
  }
  
  // Demais alergênicos
  const outros = ["soja", "ovo", "amendoim", "castanha", "peixe", "crustaceo", "molusco", "sesamo", "sulfito", "mostarda"];
  outros.forEach(key => {
    if (encontrados.has(key)) {
      declaracoes.push({ tipo: "alerta", texto: ALERGENOS_CONFIG[key].msg_sim, icone: "⚠️" });
    }
  });
  
  // Declaração compilada
  const alergenos = declaracoes.filter(d => d.tipo === "alerta" && d.texto.startsWith("CONTÉM"));
  let declaracaoComposta = "";
  if (alergenos.length > 0) {
    const nomes = alergenos.map(a => a.texto.replace("CONTÉM ", ""));
    declaracaoComposta = `ALÉRGICOS: CONTÉM ${nomes.join(", ")}.`;
  }
  
  return { declaracoes, declaracaoComposta, alergenos: encontrados };
}
