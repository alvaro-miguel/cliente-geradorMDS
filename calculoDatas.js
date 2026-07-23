
import { gerarSolicitacao } from "./solicitacao.js";
import { bancoDeCursos } from "./script.js";

const feriados = [
  '2026-01-01', '2026-02-16', '2026-02-17', '2026-04-03', 
  '2026-04-21', '2026-05-01', '2026-06-04', '2026-09-07', 
  '2026-10-12', '2026-11-02', '2026-11-15', '2026-12-25'
];

const $ = (id) => document.getElementById(id);


export function dataLocal(dateStr) {
  const [y, m, d] = dateStr.split('-');
  return new Date(y, m - 1, d);
}


export function strLocal(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}


export function calcularDataFim(dataInicioStr, cargaHoraria) {
  if (!dataInicioStr) return '';
  
  const horasPorDia = 4;
  const diasUteisNecessarios = Math.ceil(cargaHoraria / horasPorDia);
  let data = dataLocal(dataInicioStr); 
  let diasContados = 0;

  while (diasContados < diasUteisNecessarios) {
    let diaSemana = data.getDay();
    let dataFormatada = strLocal(data);

    let ehFimDeSemana = (diaSemana === 0 || diaSemana === 6);
    let ehFeriado = feriados.includes(dataFormatada);

    if (!ehFimDeSemana && !ehFeriado) {
      diasContados++;
    }

    if (diasContados < diasUteisNecessarios) {
      data.setDate(data.getDate() + 1);
    }
  }

  return strLocal(data);
}


export function diasUteis(inicio, fim) {
  if (!inicio || !fim) return 0;
  let total = 0;
  let d = dataLocal(inicio);
  let dataFim = dataLocal(fim);

  while (d <= dataFim) {
    let diaSemana = d.getDay();
    let dataFormatada = strLocal(d);
    
    if (diaSemana !== 0 && diaSemana !== 6 && !feriados.includes(dataFormatada)) {
      total++;
    }
    d.setDate(d.getDate() + 1);
  }
  return total;
}


export function hojeISO() {
  return strLocal(new Date());
}


export function formatarDataBR(valor) {
  if (!valor) {
    return '';
  }
  
  const [ano, mes, dia] = valor.split('-');
  return `${dia}/${mes}/${ano}`;
}


export function formatarDataCurta(valor) {
  if (!valor) return '';
  const [ano, mes, dia] = valor.split('-');
  return `${dia}/${mes}/${ano.slice(2)}`;
}


export function calcularPreviaFim() {
  const inicio = $('novoInicio').value;
  const carga = parseInt($('novaCarga').value);
  
  if (inicio && carga > 0) {
    $('novoFim').value = calcularDataFim(inicio, carga);
  } else {
    $('novoFim').value = '';
  }
}


export function recalcularTodasAsDatasFinais() {
  document.querySelectorAll('.inicioPeriodo').forEach(input => {
    recalcularDataFimDestePeriodo(input);
  });
}


export function recalcularDataFimDestePeriodo(inputInicio) {
  const idSelecionado = $('cursoSelect').value;
  const curso = bancoDeCursos.find(c => c._id === idSelecionado);
  const box = inputInicio.closest('.periodo-box');
  const inputFim = box.querySelector('.fimPeriodo');
  
  if (curso && inputInicio.value) {
    inputFim.value = calcularDataFim(inputInicio.value, curso.cargaHoraria);
  } else {
    inputFim.value = '';
  }
  gerarSolicitacao();
}