import { calcularPreviaFim, hojeISO } from "./calculoDatas.js";

const $ = (id) => document.getElementById(id);


export function obterPeriodosOrdenados() {
  const boxes = [...document.querySelectorAll('.periodo-box')];
  return boxes.map(box => ({
    inicio: box.querySelector('.inicioPeriodo')?.value || '',
    fim: box.querySelector('.fimPeriodo')?.value || '',
    qtdDia: Number(box.querySelector('.qtdDiaPeriodo')?.value || 0)
  })).filter(p => p.inicio && p.fim).sort((a, b) => a.inicio.localeCompare(b.inicio));
}


export function fecharModal() {
  $('modalCadastro').style.display = 'none';
}


export function abrirModal() {
  $('novoNome').value = '';
  $('novoLocal').value = '';
  $('novaCarga').value = '40';
  $('novoInicio').value = hojeISO();
  $('novoFim').value = '';
  
  $('modalCadastro').style.display = 'flex';
  calcularPreviaFim();
}