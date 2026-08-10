
import { calcularDataFim, dataLocal,
          diasUteis, formatarDataBR, 
          formatarDataCurta, hojeISO, 
          strLocal, calcularPreviaFim, 
          recalcularTodasAsDatasFinais } from "./calculoDatas.js";
import { obterPeriodosOrdenados, fecharModal, abrirModal } from "./auxiliares.js";
import { gerarSolicitacao } from "./solicitacao.js";

const $ = (id) => document.getElementById(id);
const API_URL = 'https://servidor-gerenciamentomds.onrender.com';
const token = sessionStorage.getItem('tokenJWT');

if(!token){
  window.location.href = 'index.html';
}

export let bancoDeCursos = [];


window.onload = function() {
  $('dataSolicitacao').value = hojeISO();
  carregarSelectCursos();
  adicionarPeriodo(hojeISO(), ''); 
};


$('cursoSelect').addEventListener('change', (event) =>{
  const idSelecionado = event.target.value;

  const cursoSelecionado = bancoDeCursos.find(c => c._id === idSelecionado);

  if(cursoSelecionado){
    $('localEntrega').value = cursoSelecionado.local;

  } else {
    $('localEntrega').value = '';
  }

});


async function carregarSelectCursos() { 
  try{
    const resposta = await fetch(`${API_URL}/cursos`, {
      method: 'GET',
      headers: {
        'Authorization': token
      }
    });

    if(!resposta.ok){
      throw new Error('Falha na resposta do servidor');
    }

    bancoDeCursos = await resposta.json();

    const select = $('cursoSelect');

    if(bancoDeCursos.length === 0){
      select.innerHTML = `<option value="">Nenhum curso cadastrado ainda...</option>`;
    } else {
      const opcaoPadrao = `<option value="" selected disabled>Selecione um curso...</option>`;

      const opcoesCursos = bancoDeCursos.map(c => 
        `<option value="${c._id}">${c.nome} - ${c.cargaHoraria}h</option>`
      ).join('');

      select.innerHTML = opcaoPadrao + opcoesCursos;
    }

    aoSelecionarCurso();
  } catch(err) {
    console.error("Erro ao carregar cursos", err);
    alert("Não foi poossível carregar os cursos");
  }
}


bancoDeCursos.forEach(curso => {
  const option = document.createElement('option');
  option.value = curso._id;

  option.textContent = `${curso.nome} - ${curso.local}`;

  $('cursoSelect').appendChild(option);
})


function aoSelecionarCurso() {
  const idSelecionado = $('cursoSelect').value;
  const curso = bancoDeCursos.find(c => c._id === idSelecionado);

  if(curso){
    const inputInicio = document.querySelectorAll('.inicioPeriodo');
    inputInicio.forEach(input => {
      if(input.value){
        recalcularDataFimDestePeriodo(input);
      }
    });
    gerarSolicitacao();
  }
}


function adicionarPeriodo(inicio = hojeISO(), qtdDia = '') {
  const box = document.createElement('div');
  box.className = 'periodo-box';

  box.innerHTML = `
    <div class="row">
      <div>
        <label>Data de Início</label>
        <input class="inicioPeriodo" type="date" value="${inicio}" onchange="recalcularDataFimDestePeriodo(this)">
      </div>
      <div>
        <label>Data Final (Calculada / Editável)</label>
        <input class="fimPeriodo" type="date" onchange="gerarSolicitacao()" style="font-weight: bold; color: #0f766e;">
      </div>
    </div>
    <div class="row" style="margin-top: 10px;">
      <div>
        <label>Qtd de Alunos (Lanches/Dia)</label>
        <input class="qtdDiaPeriodo" type="number" value="${qtdDia}" min="1" placeholder="Ex: 20" oninput="gerarSolicitacao()">
      </div>
    </div>
    <div class="actions">
      <button type="button" class="btn-danger" onclick="this.closest('.periodo-box').remove(); gerarSolicitacao();">Remover Turma</button>
    </div>
  `;

  $('periodos').appendChild(box);
  if (inicio) {
    recalcularDataFimDestePeriodo(box.querySelector('.inicioPeriodo'));
  } else {
    gerarSolicitacao();
  }
}


function recalcularDataFimDestePeriodo(inputInicio) {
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


async function salvarNovaTurma() {
  const nome = $('novoNome').value.trim().toUpperCase();
  const local = $('novoLocal').value.trim();
  const carga = parseInt($('novaCarga').value);
  const inicio = $('novoInicio').value;

  if (!nome || !local || !inicio || isNaN(carga)) {
    alert("Por favor, preencha todos os campos para cadastrar a turma.");
    return;
  }

  const dadosCurso = {
    nome: nome,
    cargaHoraria: carga,
    local: local
  };

  try{
    const resposta = await fetch(`${API_URL}/cursos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token
      },
      body: JSON.stringify(dadosCurso)
    });

    if(!resposta.ok) throw new Error('Erro ao salvar no banco de dados');

    const cursoSalvo = await resposta.json();

    bancoDeCursos.push(cursoSalvo);

    const select = $('cursoSelect');
    select.innerHTML += `<option value="${cursoSalvo._id}">${cursoSalvo.nome} - ${cursoSalvo.cargaHoraria}h</option>`;
    select.value = cursoSalvo._id;

    aoSelecionarCurso();

    $('periodos').innerHTML = '';
    adicionarPeriodo(inicio, '');

    fecharModal();
  } catch (err) {
    console.error("Erro ao salvar curso: ", err);
    alert("Erro ao conectar com o servidor");
  }
}

window.gerarSolicitacao = gerarSolicitacao;
window.aoSelecionarCurso = aoSelecionarCurso;
window.adicionarPeriodo = adicionarPeriodo;
window.recalcularDataFimDestePeriodo = recalcularDataFimDestePeriodo;
window.abrirModal = abrirModal;
window.fecharModal = fecharModal;
window.calcularPreviaFim = calcularPreviaFim;
window.salvarNovaTurma = salvarNovaTurma;