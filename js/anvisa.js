// Módulo de Geração de Tabela Nutricional e Etiqueta ANVISA
// Padrão IN 75/2020 e RDC 429/2020

function renderTabelaNutricional(porcao, vd, nomeProduto, numeroPorcoes) {
  const porcaoLabel = porcao.pesoPorcao >= 1000
    ? `${(porcao.pesoPorcao / 1000).toFixed(2)} kg`
    : `${porcao.pesoPorcao} g`;

  // %VD como inteiros limpos
  const fmtVD = (v) => (v === null || v === undefined) ? '*' : Math.round(v);
  // Sódio arredondado para inteiro
  const sodioFmt = Math.round(porcao.sodio || 0);

  return `
<div class="tabela-nutricional-anvisa" id="tabela-anvisa-print">
  <div class="tn-header">
    <strong>INFORMAÇÃO NUTRICIONAL</strong>
    <span>Porção de ${porcaoLabel}${numeroPorcoes ? ` (${numeroPorcoes} porção${numeroPorcoes > 1 ? 'ões' : ''} por embalagem)` : ''}</span>
  </div>
  <table class="tn-table">
    <tbody>
      <tr class="tn-row-main">
        <td><strong>Valor energético</strong></td>
        <td><strong>${porcao.kcal} kcal = ${Math.round(porcao.kcal * 4.184)} kJ</strong></td>
        <td><strong>${fmtVD(vd.kcal)}%</strong></td>
      </tr>
      <tr>
        <td><strong>Carboidratos</strong></td>
        <td>${formatNutri(porcao.carb)} g</td>
        <td>${fmtVD(vd.carb)}%</td>
      </tr>
      <tr class="tn-sub">
        <td>&nbsp;&nbsp;Açúcares adicionados</td>
        <td>${formatNutri(porcao.acucarAdicionado)} g</td>
        <td>**</td>
      </tr>
      <tr>
        <td><strong>Proteínas</strong></td>
        <td>${formatNutri(porcao.prot)} g</td>
        <td>${fmtVD(vd.prot)}%</td>
      </tr>
      <tr>
        <td><strong>Gorduras totais</strong></td>
        <td>${formatNutri(porcao.lipid)} g</td>
        <td>${fmtVD(vd.lipid)}%</td>
      </tr>
      <tr class="tn-sub">
        <td>&nbsp;&nbsp;Gorduras saturadas</td>
        <td>${formatNutri(porcao.satFat)} g</td>
        <td>${fmtVD(vd.satFat)}%</td>
      </tr>
      <tr class="tn-sub">
        <td>&nbsp;&nbsp;Gorduras trans</td>
        <td>${formatNutri(porcao.transFat)} g</td>
        <td>†</td>
      </tr>
      <tr>
        <td><strong>Fibra alimentar</strong></td>
        <td>${formatNutri(porcao.fibra)} g</td>
        <td>${fmtVD(vd.fibra)}%</td>
      </tr>
      <tr>
        <td><strong>Sódio</strong></td>
        <td>${sodioFmt} mg</td>
        <td>${fmtVD(vd.sodio)}%</td>
      </tr>
    </tbody>
  </table>
  <div class="tn-footnotes">
    <p>* Percentual de valores diários fornecidos pela porção com base em uma dieta de 2.000 kcal ou 8.400 kJ. Seus valores diários podem ser maiores ou menores dependendo de suas necessidades energéticas.</p>
    <p>** Não existe valor diário de referência (VDR) para açúcares adicionados.</p>
    <p>† Não existe valor diário de referência (VDR) para gorduras trans.</p>
  </div>
</div>`;
}

function renderEtiquetaCompleta(receita) {
  const { nome, ingredientes, porcao, vd, alertas, declaracoes, validade, lote, fabricante, pesoPorcao, numeroPorcoes } = receita;

  const ingOrdenados = ordenarIngredientesPeso(ingredientes || []);
  const listaIng = ingOrdenados.map(i => i.nomeCustom || i.nome).join(", ");

  const alertasHTML = (alertas || []).map(a => `
    <div class="alerta-frontal">
      <div class="octa-etiqueta"></div>
      <span>${a.label}</span>
    </div>
  `).join("");

  const decl = declaracoes?.declaracaoComposta || "";
  const declsAll = declaracoes?.declaracoes || [];

  // Grupos nutricionais na etiqueta
  let gruposEtiquetaHTML = '';
  if (typeof detectarGrupos === 'function' && porcao && ingredientes) {
    const alSet = new Set((ingredientes || []).flatMap(i => i.alergenos || []));
    const grupos = detectarGrupos(porcao, alSet, ingredientes);
    if (grupos.length > 0) {
      gruposEtiquetaHTML = `
      <div class="etiqueta-grupos">
        ${grupos.filter(g => !g.isAlerta).map(g => {
          const cor = GRUPO_CORES[g.cor] || { bg: '#555', text: '#fff' };
          return `<span class="grupo-badge" style="background:${cor.bg};color:${cor.text};font-size:0.62rem;padding:2px 7px;">${g.label}</span>`;
        }).join('')}
      </div>`;
    }
  }

  return `
<div class="etiqueta-completa" id="etiqueta-print">
  <div class="etiqueta-header">
    <div class="etiqueta-logo">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#f5f0e8"><path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>
      <span class="etiqueta-logo-text">Rótula Chef</span>
    </div>
    <h2 class="etiqueta-produto">${nome || "Produto"}</h2>
  </div>

  ${alertasHTML ? `<div class="alertas-frontais">${alertasHTML}</div>` : ""}

  <div class="etiqueta-body">
    ${renderTabelaNutricional(porcao, vd, nome, numeroPorcoes)}

    ${gruposEtiquetaHTML}

    <div class="etiqueta-ingredientes">
      <strong>INGREDIENTES:</strong> ${listaIng || "—"}
    </div>

    <div class="etiqueta-alergenos">
      ${decl ? `<strong>${decl}</strong>` : ""}
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;">
        ${declsAll.map(d => `<span class="gluten-badge ${d.tipo}">${d.texto}</span>`).join('')}
      </div>
    </div>

    <div class="etiqueta-info-grid">
      ${fabricante ? `<div><strong>Fabricante:</strong> ${fabricante}</div>` : ""}
      ${validade?.fabricacao ? `<div><strong>Fabricação:</strong> ${validade.fabricacao}</div>` : ""}
      ${validade?.validade ? `<div><strong>Validade:</strong> ${validade.validade}</div>` : ""}
      ${lote ? `<div><strong>Lote:</strong> ${lote}</div>` : ""}
    </div>

    <div class="etiqueta-peso">
      Peso Líquido: ${calcularPesoLiquido(receita)} g
    </div>
  </div>
</div>`;
}

function calcularPesoLiquido(receita) {
  if (receita.pesoPorcao && receita.numeroPorcoes) {
    return receita.pesoPorcao * receita.numeroPorcoes;
  }
  return receita.pesoFinal || "—";
}

function formatNutri(val) {
  if (val === null || val === undefined) return "0";
  if (val < 0.05) return "0";
  return val.toFixed(1).replace(".", ",");
}
