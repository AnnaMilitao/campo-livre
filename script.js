const textoStatusEl = document.getElementById("texto-status");
const horaAtualEl = document.getElementById("hora-atual");
const seletorDiasEl = document.getElementById("seletor-dias");
const gradeHorariosEl = document.getElementById("grade-horarios");

const formReservaEl = document.getElementById("form-reserva");
const resumoSelecaoEl = document.getElementById("resumo-selecao");
const inputNomeEl = document.getElementById("input-nome");
const inputDataEl = document.getElementById("input-data");
const inputInicioEl = document.getElementById("input-inicio");
const inputFimEl = document.getElementById("input-fim");
const btnEnviarReservaEl = document.getElementById("btn-enviar-reserva");

const mensagemSucessoEl = document.getElementById("mensagem-sucesso");
const detalheSucessoEl = document.getElementById("detalhe-sucesso");
const btnNovaReservaEl = document.getElementById("btn-nova-reserva");

const HORA_ABERTURA = 8;
const HORA_FECHAMENTO = 22;

const ocupadosPorData = {
  // Exemplo: "2026-12-05": [16, 17]
};

// Endpoint de envio do seu Google Forms (/formResponse no lugar de /viewform)
const URL_ENVIO_FORMS =
  "https://docs.google.com/forms/d/e/1FAIpQLScHh_Y9Ib3ECuw-xL4ZHPoxCJusYx1F_nmTWocRYvnEvrzWbA/formResponse";

const ENTRY_NOME = "entry.2021135937";
const ENTRY_DATA = "entry.1142664504";
const ENTRY_HORARIO_INICIO = "entry.1153764751";
const ENTRY_HORARIO_FIM = "entry.1955341385";

let diaSelecionadoISO = formatarDataISO(new Date());
let horariosSelecionados = [];

function formatarDataISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function formatarHora(hora) {
  return `${String(hora).padStart(2, "0")}:00`;
}

function atualizarStatusAgora() {
  const agora = new Date();
  const horaExata = agora.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  horaAtualEl.textContent = `Horário atual: ${horaExata}`;

  const horaAtual = agora.getHours();
  const dataHojeISO = formatarDataISO(agora);
  const ocupadosHoje = ocupadosPorData[dataHojeISO] || [];

  if (horaAtual < HORA_ABERTURA || horaAtual >= HORA_FECHAMENTO) {
    textoStatusEl.textContent = `Campo fechado no momento (funciona das ${formatarHora(HORA_ABERTURA)} às ${formatarHora(HORA_FECHAMENTO)}). Veja os próximos horários abaixo.`;
    return;
  }

  if (ocupadosHoje.includes(horaAtual)) {
    textoStatusEl.textContent = `Campo ocupado agora (${formatarHora(horaAtual)}). Confira os horários livres para agendar!`;
  } else {
    textoStatusEl.textContent = `Campo disponível agora (${formatarHora(horaAtual)})! Toque em um ou mais horários livres abaixo.`;
  }
}

function alternarHorario(hora) {
  mensagemSucessoEl.hidden = true;

  if (horariosSelecionados.includes(hora)) {
    horariosSelecionados = horariosSelecionados.filter((h) => h !== hora);
  } else {
    horariosSelecionados.push(hora);
    horariosSelecionados.sort((a, b) => a - b);
  }

  renderizarHorarios(diaSelecionadoISO);
  atualizarFormularioReserva();
}

function atualizarFormularioReserva() {
  if (horariosSelecionados.length === 0) {
    formReservaEl.hidden = true;
    return;
  }

  const saoConsecutivos = horariosSelecionados.every(
    (hora, index) => index === 0 || hora === horariosSelecionados[index - 1] + 1
  );

  formReservaEl.hidden = false;

  if (!saoConsecutivos) {
    resumoSelecaoEl.textContent =
      "Atenção: selecione apenas horários seguidos (ex.: 13:00, 14:00, 15:00).";
    inputDataEl.value = diaSelecionadoISO;
    inputInicioEl.value = "--:--";
    inputFimEl.value = "--:--";
    btnEnviarReservaEl.disabled = true;
    return;
  }

  btnEnviarReservaEl.disabled = false;
  const horaInicio = formatarHora(horariosSelecionados[0]);
  const horaFim = formatarHora(
    horariosSelecionados[horariosSelecionados.length - 1] + 1
  );

  resumoSelecaoEl.textContent = `Período selecionado: ${horaInicio} às ${horaFim} (${horariosSelecionados.length}h)`;
  inputDataEl.value = diaSelecionadoISO;
  inputInicioEl.value = horaInicio;
  inputFimEl.value = horaFim;
}

function criarBotoesDias(quantidadeDias = 4) {
  seletorDiasEl.innerHTML = "";
  const hoje = new Date();

  for (let i = 0; i < quantidadeDias; i++) {
    const dataOpcao = new Date(hoje);
    dataOpcao.setDate(hoje.getDate() + i);

    const iso = formatarDataISO(dataOpcao);
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "btn-dia" + (iso === diaSelecionadoISO ? " ativo" : "");

    if (i === 0) {
      botao.textContent = "Hoje";
    } else if (i === 1) {
      botao.textContent = "Amanhã";
    } else {
      botao.textContent = dataOpcao.toLocaleDateString("pt-BR", {
        weekday: "short",
        day: "2-digit",
        month: "2-digit",
      });
    }

    botao.addEventListener("click", () => {
      diaSelecionadoISO = iso;
      horariosSelecionados = [];
      mensagemSucessoEl.hidden = true;
      atualizarFormularioReserva();
      criarBotoesDias(quantidadeDias);
      renderizarHorarios(diaSelecionadoISO);
    });

    seletorDiasEl.appendChild(botao);
  }
}

function renderizarHorarios(dataISO) {
  gradeHorariosEl.innerHTML = "";

  const agora = new Date();
  const hojeISO = formatarDataISO(agora);
  const horaAtual = agora.getHours();
  const ocupadosDoDia = ocupadosPorData[dataISO] || [];

  for (let hora = HORA_ABERTURA; hora < HORA_FECHAMENTO; hora++) {
    const card = document.createElement("button");
    card.type = "button";
    card.classList.add("horario-item");

    const jaPassou = dataISO === hojeISO && hora < horaAtual;
    const estaOcupado = ocupadosDoDia.includes(hora);
    const estaSelecionado = horariosSelecionados.includes(hora);

    if (jaPassou) {
      card.classList.add("horario-passado");
      card.disabled = true;
      card.innerHTML = `<strong>${formatarHora(hora)}</strong><br><small>Encerrado</small>`;
    } else if (estaOcupado) {
      card.classList.add("horario-ocupado");
      card.disabled = true;
      card.innerHTML = `<strong>${formatarHora(hora)}</strong><br><small>Ocupado</small>`;
    } else {
      card.classList.add("horario-livre");
      if (estaSelecionado) {
        card.classList.add("horario-selecionado");
        card.innerHTML = `<strong>${formatarHora(hora)}</strong><br><small>Selecionado</small>`;
      } else {
        card.innerHTML = `<strong>${formatarHora(hora)}</strong><br><small>Disponível</small>`;
      }
      card.addEventListener("click", () => alternarHorario(hora));
    }

    gradeHorariosEl.appendChild(card);
  }
}

formReservaEl.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  if (horariosSelecionados.length === 0) return;

  const nome = inputNomeEl.value.trim();
  if (!nome) return;

  const data = inputDataEl.value;
  const inicio = inputInicioEl.value;
  const fim = inputFimEl.value;

  const dadosFormulario = new URLSearchParams();
  dadosFormulario.append(ENTRY_NOME, nome);
  dadosFormulario.append(ENTRY_DATA, data);
  dadosFormulario.append(ENTRY_HORARIO_INICIO, inicio);
  dadosFormulario.append(ENTRY_HORARIO_FIM, fim);

  btnEnviarReservaEl.disabled = true;
  btnEnviarReservaEl.textContent = "Enviando reserva...";

  try {
    await fetch(URL_ENVIO_FORMS, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: dadosFormulario.toString(),
    });

    // Marca localmente como ocupado na sessão atual para feedback imediato
    if (!ocupadosPorData[data]) {
      ocupadosPorData[data] = [];
    }
    ocupadosPorData[data].push(...horariosSelecionados);

    formReservaEl.hidden = true;
    formReservaEl.reset();
    horariosSelecionados = [];
    renderizarHorarios(diaSelecionadoISO);

    detalheSucessoEl.textContent = `${nome}, sua reserva para ${data} das ${inicio} às ${fim} foi registrada!`;
    mensagemSucessoEl.hidden = false;
  } catch (erro) {
    alert("Não foi possível enviar a reserva agora. Verifique sua internet e tente novamente.");
  } finally {
    btnEnviarReservaEl.disabled = false;
    btnEnviarReservaEl.textContent = "Confirmar reserva";
  }
});

btnNovaReservaEl.addEventListener("click", () => {
  mensagemSucessoEl.hidden = true;
});

const URL_PLANILHA_CSV =
"https://docs.google.com/spreadsheets/d/e/2PACX-1vToziDSL_dLqu8vaapJUsl9L7v2P8UZ8wpnUzxoevFGCGzn8YX68psgwx_0pU0SVq7bXWGDtchjAG8s/pub?gid=913370471&single=true&output=csv";

function extrairHoraNumero(textoHora) {
const match = String(textoHora || "").trim().match(/^(\d{1,2})/);
return match ? Number(match[1]) : null;
}

function converterDataParaISO(dataTexto) {
const limpo = String(dataTexto || "").trim();

if (/^\d{4}-\d{2}-\d{2}$/.test(limpo)) {
  return limpo;
}

const match = limpo.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
if (match) {
  const [, dia, mes, ano] = match;
  return `${ano}-${mes}-${dia}`;
}

return null;
}

function parseLinhaCSV(linha) {
const resultado = [];
let atual = "";
let entreAspas = false;

for (let i = 0; i < linha.length; i++) {
  const char = linha[i];
  const proximo = linha[i + 1];

  if (char === '"') {
    if (entreAspas && proximo === '"') {
      atual += '"';
      i++;
    } else {
      entreAspas = !entreAspas;
    }
  } else if (char === "," && !entreAspas) {
    resultado.push(atual.trim());
    atual = "";
  } else {
    atual += char;
  }
}

resultado.push(atual.trim());
return resultado;
}

async function carregarReservasDaPlanilha() {
if (!URL_PLANILHA_CSV || URL_PLANILHA_CSV.includes("COLE_AQUI")) {
  return;
}

try {
  const separador = URL_PLANILHA_CSV.includes("?") ? "&" : "?";
  const resposta = await fetch(`${URL_PLANILHA_CSV}${separador}t=${Date.now()}`);
  if (!resposta.ok) {
    throw new Error(`HTTP ${resposta.status}`);
  }

  const csvTexto = await resposta.text();
  const linhas = csvTexto.split(/\r?\n/).filter((l) => l.trim() !== "");

  // 0: Carimbo de data/hora | 1: Nome | 2: Data | 3: Início | 4: Término
  for (let i = 1; i < linhas.length; i++) {
    const colunas = parseLinhaCSV(linhas[i]);
    const dataReserva = converterDataParaISO(colunas[2]);
    const horaInicio = extrairHoraNumero(colunas[3]);
    const horaFim = extrairHoraNumero(colunas[4]);

    if (!dataReserva || horaInicio === null || horaFim === null) continue;

    if (!ocupadosPorData[dataReserva]) {
      ocupadosPorData[dataReserva] = [];
    }

    for (let h = horaInicio; h < horaFim; h++) {
      if (!ocupadosPorData[dataReserva].includes(h)) {
        ocupadosPorData[dataReserva].push(h);
      }
    }
  }

  atualizarStatusAgora();
  renderizarHorarios(diaSelecionadoISO);
} catch (erro) {
  console.error("Erro ao ler planilha:", erro);
}
}

atualizarStatusAgora();
criarBotoesDias(4);
renderizarHorarios(diaSelecionadoISO);
carregarReservasDaPlanilha();