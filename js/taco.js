// Tabela Brasileira de Composição de Alimentos (TACO) - Dados por 100g
// Fonte: NEPA/UNICAMP - 4ª edição
const TACO_DB = [
  // Cereais e derivados
  { id: 1, nome: "Arroz, branco, cozido", grupo: "Cereais", kcal: 128, carb: 28.1, prot: 2.5, lipid: 0.2, satFat: 0.07, transFat: 0, fibra: 1.6, sodio: 1, alergenos: [] },
  { id: 2, nome: "Arroz, integral, cozido", grupo: "Cereais", kcal: 124, carb: 25.8, prot: 2.6, lipid: 1.0, satFat: 0.2, transFat: 0, fibra: 2.7, sodio: 1, alergenos: [] },
  { id: 3, nome: "Farinha de trigo, enriquecida", grupo: "Cereais", kcal: 360, carb: 75.1, prot: 9.8, lipid: 1.4, satFat: 0.2, transFat: 0, fibra: 2.3, sodio: 2, alergenos: ["gluten", "trigo"] },
  { id: 4, nome: "Macarrão, cozido", grupo: "Cereais", kcal: 133, carb: 27.5, prot: 4.8, lipid: 0.3, satFat: 0.05, transFat: 0, fibra: 1.7, sodio: 1, alergenos: ["gluten", "trigo"] },
  { id: 5, nome: "Pão francês", grupo: "Cereais", kcal: 300, carb: 58.6, prot: 8.0, lipid: 3.1, satFat: 0.8, transFat: 0, fibra: 2.3, sodio: 592, alergenos: ["gluten", "trigo"] },
  { id: 6, nome: "Aveia, flocos", grupo: "Cereais", kcal: 394, carb: 66.6, prot: 13.9, lipid: 8.5, satFat: 1.5, transFat: 0, fibra: 9.1, sodio: 4, alergenos: ["gluten", "aveia"] },
  { id: 7, nome: "Milho, cozido", grupo: "Cereais", kcal: 76, carb: 15.6, prot: 2.6, lipid: 1.2, satFat: 0.2, transFat: 0, fibra: 2.1, sodio: 1, alergenos: [] },
  { id: 8, nome: "Fubá de milho", grupo: "Cereais", kcal: 352, carb: 77.7, prot: 7.4, lipid: 1.5, satFat: 0.2, transFat: 0, fibra: 4.0, sodio: 4, alergenos: [] },
  { id: 9, nome: "Biscoito maisena", grupo: "Cereais", kcal: 433, carb: 68.5, prot: 6.7, lipid: 15.2, satFat: 6.5, transFat: 0, fibra: 1.8, sodio: 400, alergenos: ["gluten", "trigo"] },
  { id: 10, nome: "Granola com mel", grupo: "Cereais", kcal: 415, carb: 73.0, prot: 7.5, lipid: 11.2, satFat: 1.8, transFat: 0, fibra: 5.5, sodio: 50, alergenos: ["gluten", "aveia"] },

  // Leguminosas
  { id: 11, nome: "Feijão preto, cozido", grupo: "Leguminosas", kcal: 77, carb: 14.0, prot: 4.5, lipid: 0.5, satFat: 0.1, transFat: 0, fibra: 8.4, sodio: 2, alergenos: [] },
  { id: 12, nome: "Feijão carioca, cozido", grupo: "Leguminosas", kcal: 76, carb: 13.6, prot: 4.8, lipid: 0.5, satFat: 0.1, transFat: 0, fibra: 8.5, sodio: 2, alergenos: [] },
  { id: 13, nome: "Lentilha, cozida", grupo: "Leguminosas", kcal: 93, carb: 16.3, prot: 6.3, lipid: 0.5, satFat: 0.1, transFat: 0, fibra: 7.9, sodio: 2, alergenos: [] },
  { id: 14, nome: "Grão de bico, cozido", grupo: "Leguminosas", kcal: 129, carb: 22.0, prot: 7.1, lipid: 2.1, satFat: 0.2, transFat: 0, fibra: 6.4, sodio: 5, alergenos: [] },
  { id: 15, nome: "Soja, cozida", grupo: "Leguminosas", kcal: 141, carb: 11.5, prot: 14.6, lipid: 6.0, satFat: 0.9, transFat: 0, fibra: 8.7, sodio: 1, alergenos: ["soja"] },

  // Carnes e derivados
  { id: 16, nome: "Frango, peito, grelhado", grupo: "Carnes", kcal: 163, carb: 0, prot: 31.5, lipid: 3.8, satFat: 1.0, transFat: 0, fibra: 0, sodio: 53, alergenos: [] },
  { id: 17, nome: "Carne bovina, patinho, grelhado", grupo: "Carnes", kcal: 189, carb: 0, prot: 30.2, lipid: 7.1, satFat: 2.7, transFat: 0.1, fibra: 0, sodio: 58, alergenos: [] },
  { id: 18, nome: "Suíno, pernil, assado", grupo: "Carnes", kcal: 191, carb: 0, prot: 28.1, lipid: 8.5, satFat: 2.9, transFat: 0, fibra: 0, sodio: 66, alergenos: [] },
  { id: 19, nome: "Atum, enlatado em água", grupo: "Carnes", kcal: 99, carb: 0, prot: 22.4, lipid: 0.8, satFat: 0.2, transFat: 0, fibra: 0, sodio: 376, alergenos: ["peixe"] },
  { id: 20, nome: "Sardinha, enlatada em óleo", grupo: "Carnes", kcal: 208, carb: 0, prot: 25.5, lipid: 11.5, satFat: 3.0, transFat: 0, fibra: 0, sodio: 400, alergenos: ["peixe"] },
  { id: 21, nome: "Ovo de galinha, inteiro, cozido", grupo: "Carnes", kcal: 146, carb: 0.8, prot: 11.5, lipid: 10.2, satFat: 3.0, transFat: 0.1, fibra: 0, sodio: 156, alergenos: ["ovo"] },
  { id: 22, nome: "Linguiça de frango, grelhada", grupo: "Carnes", kcal: 206, carb: 3.0, prot: 15.5, lipid: 15.2, satFat: 4.5, transFat: 0, fibra: 0, sodio: 630, alergenos: [] },
  { id: 23, nome: "Presunto, fatiado", grupo: "Carnes", kcal: 126, carb: 2.5, prot: 16.2, lipid: 5.8, satFat: 2.0, transFat: 0, fibra: 0, sodio: 1230, alergenos: [] },

  // Leite e laticínios
  { id: 24, nome: "Leite integral, pasteurizado", grupo: "Laticínios", kcal: 61, carb: 4.7, prot: 3.2, lipid: 3.3, satFat: 1.9, transFat: 0.1, fibra: 0, sodio: 45, alergenos: ["leite", "lactose"] },
  { id: 25, nome: "Leite desnatado", grupo: "Laticínios", kcal: 35, carb: 5.0, prot: 3.4, lipid: 0.1, satFat: 0.05, transFat: 0, fibra: 0, sodio: 52, alergenos: ["leite", "lactose"] },
  { id: 26, nome: "Iogurte natural integral", grupo: "Laticínios", kcal: 66, carb: 5.5, prot: 4.0, lipid: 3.0, satFat: 1.9, transFat: 0.1, fibra: 0, sodio: 46, alergenos: ["leite", "lactose"] },
  { id: 27, nome: "Queijo mussarela", grupo: "Laticínios", kcal: 300, carb: 2.3, prot: 28.0, lipid: 19.5, satFat: 12.2, transFat: 0.5, fibra: 0, sodio: 600, alergenos: ["leite", "lactose"] },
  { id: 28, nome: "Queijo prato", grupo: "Laticínios", kcal: 358, carb: 2.5, prot: 26.7, lipid: 27.2, satFat: 17.0, transFat: 0.7, fibra: 0, sodio: 580, alergenos: ["leite", "lactose"] },
  { id: 29, nome: "Manteiga", grupo: "Laticínios", kcal: 726, carb: 0.1, prot: 0.9, lipid: 80.7, satFat: 50.5, transFat: 2.5, fibra: 0, sodio: 675, alergenos: ["leite", "lactose"] },
  { id: 30, nome: "Creme de leite", grupo: "Laticínios", kcal: 296, carb: 3.1, prot: 1.8, lipid: 30.0, satFat: 18.8, transFat: 0.8, fibra: 0, sodio: 40, alergenos: ["leite", "lactose"] },
  { id: 31, nome: "Requeijão cremoso", grupo: "Laticínios", kcal: 240, carb: 2.1, prot: 9.2, lipid: 21.0, satFat: 13.0, transFat: 0.5, fibra: 0, sodio: 680, alergenos: ["leite", "lactose"] },
  { id: 32, nome: "Leite condensado", grupo: "Laticínios", kcal: 325, carb: 54.5, prot: 7.4, lipid: 8.0, satFat: 5.0, transFat: 0.2, fibra: 0, sodio: 130, alergenos: ["leite", "lactose"] },

  // Óleos e gorduras
  { id: 33, nome: "Óleo de soja", grupo: "Óleos", kcal: 884, carb: 0, prot: 0, lipid: 100, satFat: 15.6, transFat: 0, fibra: 0, sodio: 0, alergenos: ["soja"] },
  { id: 34, nome: "Óleo de girassol", grupo: "Óleos", kcal: 884, carb: 0, prot: 0, lipid: 100, satFat: 11.3, transFat: 0, fibra: 0, sodio: 0, alergenos: [] },
  { id: 35, nome: "Azeite de oliva", grupo: "Óleos", kcal: 884, carb: 0, prot: 0, lipid: 100, satFat: 14.3, transFat: 0, fibra: 0, sodio: 2, alergenos: [] },
  { id: 36, nome: "Margarina vegetal", grupo: "Óleos", kcal: 720, carb: 0.5, prot: 0.5, lipid: 79.0, satFat: 23.0, transFat: 3.0, fibra: 0, sodio: 670, alergenos: ["leite"] },

  // Açúcares e doces
  { id: 37, nome: "Açúcar cristal", grupo: "Açúcares", kcal: 387, carb: 99.9, prot: 0, lipid: 0, satFat: 0, transFat: 0, fibra: 0, sodio: 1, alergenos: [] },
  { id: 38, nome: "Açúcar refinado", grupo: "Açúcares", kcal: 387, carb: 99.9, prot: 0, lipid: 0, satFat: 0, transFat: 0, fibra: 0, sodio: 1, alergenos: [] },
  { id: 39, nome: "Mel de abelha", grupo: "Açúcares", kcal: 309, carb: 82.4, prot: 0.3, lipid: 0, satFat: 0, transFat: 0, fibra: 0.2, sodio: 6, alergenos: [] },
  { id: 40, nome: "Chocolate amargo (70%)", grupo: "Açúcares", kcal: 561, carb: 45.9, prot: 5.4, lipid: 40.0, satFat: 23.5, transFat: 0, fibra: 8.2, sodio: 7, alergenos: ["leite"] },
  { id: 41, nome: "Chocolate ao leite", grupo: "Açúcares", kcal: 544, carb: 56.8, prot: 7.4, lipid: 32.0, satFat: 18.9, transFat: 0.1, fibra: 2.3, sodio: 90, alergenos: ["leite"] },
  { id: 42, nome: "Cacau em pó", grupo: "Açúcares", kcal: 298, carb: 43.3, prot: 20.5, lipid: 9.0, satFat: 5.3, transFat: 0, fibra: 28.9, sodio: 8, alergenos: [] },

  // Hortaliças
  { id: 43, nome: "Alface, crespa, crua", grupo: "Hortaliças", kcal: 11, carb: 1.7, prot: 1.3, lipid: 0.2, satFat: 0.04, transFat: 0, fibra: 1.8, sodio: 11, alergenos: [] },
  { id: 44, nome: "Tomate, cru", grupo: "Hortaliças", kcal: 15, carb: 3.1, prot: 0.9, lipid: 0.2, satFat: 0.03, transFat: 0, fibra: 1.2, sodio: 3, alergenos: [] },
  { id: 45, nome: "Cenoura, crua", grupo: "Hortaliças", kcal: 34, carb: 7.7, prot: 0.8, lipid: 0.3, satFat: 0.05, transFat: 0, fibra: 3.2, sodio: 67, alergenos: [] },
  { id: 46, nome: "Cebola, crua", grupo: "Hortaliças", kcal: 34, carb: 7.8, prot: 0.9, lipid: 0.1, satFat: 0.02, transFat: 0, fibra: 2.2, sodio: 3, alergenos: [] },
  { id: 47, nome: "Batata inglesa, cozida", grupo: "Hortaliças", kcal: 52, carb: 11.9, prot: 1.2, lipid: 0.1, satFat: 0.03, transFat: 0, fibra: 1.3, sodio: 2, alergenos: [] },
  { id: 48, nome: "Batata-doce, cozida", grupo: "Hortaliças", kcal: 77, carb: 18.4, prot: 1.4, lipid: 0.1, satFat: 0.02, transFat: 0, fibra: 2.5, sodio: 27, alergenos: [] },
  { id: 49, nome: "Alho, cru", grupo: "Hortaliças", kcal: 150, carb: 32.8, prot: 5.9, lipid: 0.2, satFat: 0.04, transFat: 0, fibra: 4.6, sodio: 17, alergenos: [] },
  { id: 50, nome: "Espinafre, cozido", grupo: "Hortaliças", kcal: 26, carb: 4.0, prot: 2.8, lipid: 0.3, satFat: 0.05, transFat: 0, fibra: 3.7, sodio: 70, alergenos: [] },
  { id: 51, nome: "Brócolis, cozido", grupo: "Hortaliças", kcal: 25, carb: 4.6, prot: 2.0, lipid: 0.3, satFat: 0.05, transFat: 0, fibra: 3.4, sodio: 21, alergenos: [] },
  { id: 52, nome: "Abobrinha, cozida", grupo: "Hortaliças", kcal: 16, carb: 2.8, prot: 1.0, lipid: 0.4, satFat: 0.08, transFat: 0, fibra: 1.6, sodio: 2, alergenos: [] },
  { id: 53, nome: "Pimentão vermelho, cru", grupo: "Hortaliças", kcal: 31, carb: 6.3, prot: 0.9, lipid: 0.3, satFat: 0.05, transFat: 0, fibra: 2.1, sodio: 2, alergenos: [] },

  // Frutas
  { id: 54, nome: "Banana, prata", grupo: "Frutas", kcal: 98, carb: 26.0, prot: 1.3, lipid: 0.1, satFat: 0.03, transFat: 0, fibra: 2.0, sodio: 1, alergenos: [] },
  { id: 55, nome: "Maçã, com casca, crua", grupo: "Frutas", kcal: 56, carb: 15.2, prot: 0.3, lipid: 0.1, satFat: 0.02, transFat: 0, fibra: 2.0, sodio: 1, alergenos: [] },
  { id: 56, nome: "Laranja, pêra, crua", grupo: "Frutas", kcal: 37, carb: 8.9, prot: 0.9, lipid: 0.1, satFat: 0.01, transFat: 0, fibra: 1.1, sodio: 1, alergenos: [] },
  { id: 57, nome: "Morango, cru", grupo: "Frutas", kcal: 30, carb: 6.7, prot: 0.8, lipid: 0.3, satFat: 0.03, transFat: 0, fibra: 2.0, sodio: 1, alergenos: [] },
  { id: 58, nome: "Manga, palmer, crua", grupo: "Frutas", kcal: 64, carb: 17.0, prot: 0.4, lipid: 0.3, satFat: 0.07, transFat: 0, fibra: 1.6, sodio: 2, alergenos: [] },
  { id: 59, nome: "Abacaxi, cru", grupo: "Frutas", kcal: 48, carb: 12.3, prot: 0.9, lipid: 0.1, satFat: 0.01, transFat: 0, fibra: 1.0, sodio: 1, alergenos: [] },
  { id: 60, nome: "Maracujá, suco concentrado", grupo: "Frutas", kcal: 72, carb: 17.8, prot: 2.2, lipid: 0.7, satFat: 0.1, transFat: 0, fibra: 0.1, sodio: 35, alergenos: [] },

  // Bebidas e café
  { id: 61, nome: "Café, bebida, sem açúcar", grupo: "Bebidas", kcal: 2, carb: 0.5, prot: 0.2, lipid: 0, satFat: 0, transFat: 0, fibra: 0, sodio: 1, alergenos: [] },
  { id: 62, nome: "Café, pó torrado e moído", grupo: "Bebidas", kcal: 287, carb: 29.5, prot: 13.3, lipid: 15.4, satFat: 8.3, transFat: 0, fibra: 37.0, sodio: 21, alergenos: [] },

  // Temperos e condimentos
  { id: 63, nome: "Sal de cozinha", grupo: "Temperos", kcal: 0, carb: 0, prot: 0, lipid: 0, satFat: 0, transFat: 0, fibra: 0, sodio: 39311, alergenos: [] },
  { id: 64, nome: "Molho de tomate, industrializado", grupo: "Temperos", kcal: 31, carb: 6.0, prot: 1.1, lipid: 0.4, satFat: 0.06, transFat: 0, fibra: 1.2, sodio: 380, alergenos: [] },
  { id: 65, nome: "Vinagre de maçã", grupo: "Temperos", kcal: 8, carb: 0.9, prot: 0, lipid: 0, satFat: 0, transFat: 0, fibra: 0, sodio: 3, alergenos: [] },
  { id: 66, nome: "Farinha de rosca", grupo: "Cereais", kcal: 392, carb: 78.3, prot: 10.7, lipid: 3.1, satFat: 0.7, transFat: 0, fibra: 2.6, sodio: 728, alergenos: ["gluten", "trigo"] },
  { id: 67, nome: "Fermento biológico seco", grupo: "Cereais", kcal: 325, carb: 35.5, prot: 41.5, lipid: 5.5, satFat: 1.5, transFat: 0, fibra: 20.4, sodio: 72, alergenos: [] },
  { id: 68, nome: "Fermento em pó", grupo: "Temperos", kcal: 47, carb: 22.0, prot: 0.3, lipid: 0.1, satFat: 0, transFat: 0, fibra: 0, sodio: 7900, alergenos: [] },
  { id: 69, nome: "Amido de milho (maisena)", grupo: "Cereais", kcal: 356, carb: 88.5, prot: 0.3, lipid: 0, satFat: 0, transFat: 0, fibra: 0.5, sodio: 3, alergenos: [] },
  { id: 70, nome: "Amendoim, torrado", grupo: "Oleaginosas", kcal: 567, carb: 21.5, prot: 23.7, lipid: 44.0, satFat: 7.5, transFat: 0, fibra: 8.5, sodio: 4, alergenos: ["amendoim"] },
  { id: 71, nome: "Castanha-do-pará", grupo: "Oleaginosas", kcal: 656, carb: 12.3, prot: 14.3, lipid: 63.5, satFat: 15.1, transFat: 0, fibra: 7.5, sodio: 2, alergenos: ["castanha"] },
  { id: 72, nome: "Nozes", grupo: "Oleaginosas", kcal: 620, carb: 14.4, prot: 14.3, lipid: 59.4, satFat: 5.6, transFat: 0, fibra: 5.2, sodio: 2, alergenos: ["castanha"] },
  { id: 73, nome: "Extrato de tomate", grupo: "Temperos", kcal: 61, carb: 12.8, prot: 2.8, lipid: 0.3, satFat: 0.04, transFat: 0, fibra: 3.1, sodio: 480, alergenos: [] },
  { id: 74, nome: "Farinha de aveia", grupo: "Cereais", kcal: 394, carb: 67.9, prot: 14.7, lipid: 8.5, satFat: 1.5, transFat: 0, fibra: 9.0, sodio: 6, alergenos: ["gluten", "aveia"] },
  { id: 75, nome: "Leite de coco", grupo: "Laticínios", kcal: 196, carb: 3.0, prot: 1.8, lipid: 20.2, satFat: 18.0, transFat: 0, fibra: 2.2, sodio: 13, alergenos: [] },
  { id: 76, nome: "Gelatina em pó incolor", grupo: "Outros", kcal: 335, carb: 0, prot: 84.4, lipid: 0.1, satFat: 0, transFat: 0, fibra: 0, sodio: 166, alergenos: [] },
  { id: 77, nome: "Queijo cottage", grupo: "Laticínios", kcal: 98, carb: 3.3, prot: 10.9, lipid: 4.3, satFat: 2.7, transFat: 0.1, fibra: 0, sodio: 380, alergenos: ["leite", "lactose"] },
  { id: 78, nome: "Cream cheese", grupo: "Laticínios", kcal: 342, carb: 4.1, prot: 6.0, lipid: 34.0, satFat: 19.5, transFat: 1.0, fibra: 0, sodio: 320, alergenos: ["leite", "lactose"] },
  { id: 79, nome: "Farinha de amêndoas", grupo: "Oleaginosas", kcal: 576, carb: 21.8, prot: 21.4, lipid: 49.9, satFat: 3.8, transFat: 0, fibra: 12.5, sodio: 1, alergenos: ["castanha"] },
  { id: 80, nome: "Tapioca, goma hidratada", grupo: "Cereais", kcal: 337, carb: 83.8, prot: 0.2, lipid: 0.2, satFat: 0.04, transFat: 0, fibra: 0.7, sodio: 2, alergenos: [] },
];

// Mapa de busca rápida
const TACO_MAP = {};
TACO_DB.forEach(item => {
  TACO_MAP[item.id] = item;
});

function buscarIngrediente(termo) {
  if (!termo || termo.length < 2) return [];
  const lower = termo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return TACO_DB.filter(item => {
    const nome = item.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return nome.includes(lower);
  }).slice(0, 10);
}

function getIngrediente(id) {
  return TACO_MAP[id] || null;
}
