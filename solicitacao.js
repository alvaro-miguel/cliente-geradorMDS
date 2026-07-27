import { calcularDataFim, dataLocal, 
          diasUteis, formatarDataBR, 
          formatarDataCurta, hojeISO, 
          strLocal, calcularPreviaFim,
          dividirSemanas } from "./calculoDatas.js";
import { obterPeriodosOrdenados, fecharModal, abrirModal } from "./auxiliares.js";
import { bancoDeCursos } from "./script.js";

const $ = (id) => document.getElementById(id);


export function gerarSolicitacao() {
  const idSelecionado = $('cursoSelect').value;
  const cursoObj = bancoDeCursos.find(c => c._id === idSelecionado);
  const nomeCurso = cursoObj ? cursoObj.nome : '';
  const localCurso = cursoObj ? cursoObj.local : '';

  const projeto = $('projeto').value;
  const dataDoc = formatarDataBR($('dataSolicitacao').value);
  const rubrica = $('rubrica').value;
  const etapa = $('etapa').value;
  const meta = $('meta').value;
  const agencia = $('agencia').value;
  const conta = $('conta').value;
  const localEntrega = $('localEntrega').value;
  const responsavel = $('responsavel').value;
  const justificativa = $('justificativa').value;
  
  const periodos = obterPeriodosOrdenados();
  const prazoTexto = periodos.map(p => `${formatarDataCurta(p.inicio)} a ${formatarDataCurta(p.fim)}`).join(', ');
  let htmlLinhas = "";

  periodos.forEach(p => {
    const semanas = dividirSemanas(p.inicio, p.fim);

    semanas.forEach(semana => {
      const totalLanches = p.qtdDia ? (semana.diasUteis * p.qtdDia) : '___';
      const qtdTexto = p.qtdDia || '___';
      const desc = `Fornecimento  e entrega de ${qtdTexto} lanches (salgados + suco) POR DIA de tipos e sabores variados durante a realização do curso de ${nomeCurso} realizado em: ${localCurso}`;

      htmlLinhas += `
        <tr>
          <td class="bold">Lanches</td>
          <td class="center">${totalLanches}</td>
          <td class="center">Lanche</td>
          <td><span class="bold">PERÍODO: ${formatarDataCurta(semana.inicio)} a ${formatarDataCurta(semana.fim)}</span> - ${desc}</td>
        </tr>
      `;
    });
  });


  if(htmlLinhas === ""){
    htmlLinhas = `
      <tr>
        <td class="bold">Lanches</td>
        <td class="center">___</td>
        <td class="center">Lanche</td>
        <td><span class="bold">PERÍODO: ___/___/___ a ___/___/___</span> - Fornecimento e entrega de ___ lanches (salgado + suco) POR DIA de tipos e sabores variados durante a realização do curso de ${nomeCurso}</td>
      </tr>
    `;
  }


  $('saida').innerHTML = `
    <img src="banner.png" height="108" />
    <div class="titulo-box">
      <div class="doc-title">Solicitação de Compras / Serviços</div>
    </div>

    <table class="top-table">
      <tr>
        <th style="width: 75%;">CURSO / CONVÊNIO OU SETOR SOLICITANTE</th>
        <th class="center">DATA</th>
      </tr>
      <tr>
        <td>${projeto}</td>
        <td>${dataDoc}</td>
      </tr>
      <tr><td colspan="2"><span class="bold">RUBRICA:</span> ${rubrica}</td></tr>
      <tr><td colspan="2"><span class="bold">ETAPA:</span> ${etapa}</td></tr>
      <tr><td colspan="2"><span class="bold">META:</span> ${meta}</td></tr>
      <tr>
        <td colspan="2"><span class="bold">Banco/ Agência:</span> ${agencia} &nbsp;&nbsp;&nbsp; <span class="bold">Conta Corrente:</span> ${conta}</td>
      </tr>
    </table>

    <div class="fundacao-box">
      <span class="titulo-fundacao">A Fundação de Amparo à Pesquisa, Inovação, Ensino e Extensão do Instituto Federal de Educação, Ciência e Tecnologia do Piauí - FAIFPI</span><br><br>
      Solicitamos a aquisição do material de consumo abaixo especificado, cuja despesa correrá à conta do programa/projeto supracitado.
    </div>

    <div class="material-box">
      <div class="titulo-material">Especificar o tipo de Material</div>
      <div class="checkline">
        <div>( ) Material de Expediente</div>
        <div>( ) Material Pedagógico</div>
        <div>( ) Material Didático</div>
        <div>( X ) Outros Materiais</div>
      </div>
    </div>

    <div class="local-box">
      <div>
        <div class="bold">Local e prazo de entrega:</div>
        <p>${localEntrega.replaceAll('\n', '<br>')}</p>
        <p>Entregar em ${localCurso || '_______'}, durante o(s) período(s) de ${prazoTexto || '_______'}.</p>
      </div>
      <div>
        <div class="bold">Responsável pelo recebimento:</div>
        <p>${responsavel}</p>
      </div>
    </div>

    <div class="justificativa-box">
      <p style="margin:0; text-align:justify"><span class="bold">JUSTIFICATIVA:</span> ${justificativa}</p>
    </div>

    <table class="item-table">
      <thead>
        <tr>
          <th style="width: 16%;">ITEM</th>
          <th style="width: 10%;">QUANT.</th>
          <th style="width: 12%;">UNID.</th>
          <th>DESCRIÇÃO</th>
        </tr>
      </thead>
      <tbody>
        ${htmlLinhas}
      </tbody>
    </table>

    <div class="assinaturas-container">
      <div class="solicitante-box"><div class="bold">SOLICITANTE</div></div>
      <div class="solicitante-box">
        <br><br>_____________________________________
        <div class="bold">ASSINATURA DO COORDENADOR</div>
      </div>
    </div>
    
    <div class="controle">
      <span class="bold">Controle FAIFPI</span><br>
      Recebi em: ________/________/________ &nbsp;&nbsp;&nbsp;&nbsp;
    </div>
  `;
}