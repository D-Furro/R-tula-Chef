// Módulo de Validade e Controle de Lote

function gerarLote(prefixo = "RC") {
  const now = new Date();
  const yr = String(now.getFullYear()).slice(-2);
  const mo = String(now.getMonth() + 1).padStart(2, "0");
  const dy = String(now.getDate()).padStart(2, "0");
  const rand = String(Math.floor(Math.random() * 9000) + 1000);
  return `${prefixo}${yr}${mo}${dy}-${rand}`;
}

function calcularValidade(dataFabricacao, vidaUtil, unidade = "dias") {
  const fab = new Date(dataFabricacao);
  if (isNaN(fab.getTime())) return null;
  
  const val = new Date(fab);
  if (unidade === "dias") {
    val.setDate(val.getDate() + parseInt(vidaUtil));
  } else if (unidade === "horas") {
    val.setHours(val.getHours() + parseInt(vidaUtil));
  } else if (unidade === "meses") {
    val.setMonth(val.getMonth() + parseInt(vidaUtil));
  }
  
  return val;
}

function formatarData(date, incluirHora = false) {
  if (!date || isNaN(date.getTime())) return "";
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const y = date.getFullYear();
  if (incluirHora) {
    const h = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");
    return `${d}/${m}/${y} ${h}:${min}`;
  }
  return `${d}/${m}/${y}`;
}

function statusValidade(dataValidade) {
  if (!dataValidade) return "indefinido";
  const agora = new Date();
  const diff = dataValidade - agora;
  const dias = diff / (1000 * 60 * 60 * 24);
  if (diff < 0) return "vencido";
  if (dias <= 1) return "critico";
  if (dias <= 3) return "atencao";
  return "ok";
}
