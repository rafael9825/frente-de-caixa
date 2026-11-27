let periodoAtual = "dia";
let filtroDataInicio = null;
let filtroDataFim = null;

document.querySelectorAll("#filtro-periodo button").forEach((btn) => {
  btn.addEventListener("click", () => {
    periodoAtual = btn.dataset.periodo;
    filtroDataInicio = null;
    filtroDataFim = null;
    document.getElementById("data-inicio").value = "";
    document.getElementById("data-fim").value = "";
    renderizarRelatorio();
  });
});

document.getElementById("aplicar-filtro-datas").addEventListener("click", () => {
  const inicio = document.getElementById("data-inicio").value;
  const fim = document.getElementById("data-fim").value;

  if (!inicio || !fim) {
    alert("Escolha as duas datas!");
    return;
  }

  filtroDataInicio = new Date(inicio + "T00:00:00");
  filtroDataFim = new Date(fim + "T23:59:59");
  periodoAtual = "personalizado";

  renderizarRelatorio();
});

function estaNoPeriodo(dataVenda, periodo) {
  const data = new Date(dataVenda);

  if (periodo === "personalizado") {
    return data >= filtroDataInicio && data <= filtroDataFim;
  }

  const agora = new Date();

  if (periodo === "dia") {
    return data.toDateString() === agora.toDateString();
  }

  if (periodo === "semana") {
    const seteDiasAtras = new Date();
    seteDiasAtras.setDate(agora.getDate() - 7);
    return data >= seteDiasAtras;
  }

  if (periodo === "mes") {
    return data.getMonth() === agora.getMonth() && data.getFullYear() === agora.getFullYear();
  }

  return false;
}

function formaDaVenda(venda) {
  const forma = venda.formaPagamento;
  if (forma === "pix" || forma === "cartao" || forma === "fiado") return forma;
  return "dinheiro";
}

function grupoDoItem(item, produtosCadastrados) {
  let categoria = item.categoria;

  if (!categoria) {
    const produto = produtosCadastrados.find((p) => p.id === item.id);
    categoria = produto ? produto.categoria : "";
  }

  const texto = (categoria || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (texto.includes("bebida") || texto.includes("refri")) return "bebidas";
  if (texto.includes("picol")) return "picoles";

  const palavrasGuloseimas = ["guloseima", "doce", "salgad", "pipoca", "confeito", "bala", "chiclete", "chocolate", "pirulito"];
  if (palavrasGuloseimas.some((palavra) => texto.includes(palavra))) return "guloseimas";

  return "outros";
}

function dataLocalISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function renderizarFechamento() {
  const campo = document.getElementById("data-fechamento");
  if (!campo.value) {
    campo.value = dataLocalISO(new Date());
  }
  const dia = campo.value;

  const totais = { dinheiro: 0, pix: 0, cartao: 0, fiado: 0 };
  getVendas()
    .filter((venda) => dataLocalISO(new Date(venda.data)) === dia)
    .forEach((venda) => {
      totais[formaDaVenda(venda)] += venda.total;
    });

  const fiadoRecebido = getPagamentos()
    .filter((pagamento) => dataLocalISO(new Date(pagamento.data)) === dia)
    .reduce((soma, pagamento) => soma + pagamento.valor, 0);

  const entrou = totais.dinheiro + totais.pix + totais.cartao + fiadoRecebido;
  const totalVendido = totais.dinheiro + totais.pix + totais.cartao + totais.fiado;

  document.getElementById("fech-dinheiro").textContent = `R$ ${totais.dinheiro.toFixed(2)}`;
  document.getElementById("fech-pix").textContent = `R$ ${totais.pix.toFixed(2)}`;
  document.getElementById("fech-cartao").textContent = `R$ ${totais.cartao.toFixed(2)}`;
  document.getElementById("fech-recebido").textContent = `R$ ${fiadoRecebido.toFixed(2)}`;
  document.getElementById("fech-entrou").textContent = `R$ ${entrou.toFixed(2)}`;
  document.getElementById("fech-fiado").textContent = `R$ ${totais.fiado.toFixed(2)}`;
  document.getElementById("fech-total").textContent = `R$ ${totalVendido.toFixed(2)}`;
}

document.getElementById("data-fechamento").addEventListener("change", renderizarFechamento);

function renderizarRelatorio() {
  document.querySelectorAll("#filtro-periodo button").forEach((btn) => {
    btn.classList.toggle("ativo", btn.dataset.periodo === periodoAtual);
  });

  const vendas = getVendas();
  const produtosCadastrados = getProdutos();
  const vendasFiltradas = vendas.filter((v) => estaNoPeriodo(v.data, periodoAtual));

  let totalGeral = 0;
  let totalAVista = 0;
  let totalFiado = 0;
  const produtosVendidos = {};
  const formas = { dinheiro: 0, pix: 0, cartao: 0, fiado: 0 };
  const grupos = {
    bebidas: { qtd: 0, total: 0 },
    picoles: { qtd: 0, total: 0 },
    guloseimas: { qtd: 0, total: 0 },
    outros: { qtd: 0, total: 0 },
  };

  vendasFiltradas.forEach((venda) => {
    totalGeral += venda.total;
    formas[formaDaVenda(venda)] += venda.total;

    if (venda.formaPagamento === "fiado") {
      totalFiado += venda.total;
    } else {
      totalAVista += venda.total;
    }

    venda.itens.forEach((item) => {
      if (!produtosVendidos[item.nome]) {
        produtosVendidos[item.nome] = { qtd: 0, total: 0 };
      }
      produtosVendidos[item.nome].qtd += item.qtd;
      produtosVendidos[item.nome].total += item.preco * item.qtd;

      const grupo = grupoDoItem(item, produtosCadastrados);
      grupos[grupo].qtd += item.qtd;
      grupos[grupo].total += item.preco * item.qtd;
    });
  });

  document.getElementById("total-periodo").textContent = `R$ ${totalGeral.toFixed(2)}`;
  document.getElementById("qtd-vendas").textContent = vendasFiltradas.length;

  document.getElementById("total-avista").textContent = `R$ ${totalAVista.toFixed(2)}`;
  document.getElementById("total-fiado").textContent = `R$ ${totalFiado.toFixed(2)}`;
  document.getElementById("total-geral").textContent = `R$ ${totalGeral.toFixed(2)}`;

  document.getElementById("total-dinheiro").textContent = `R$ ${formas.dinheiro.toFixed(2)}`;
  document.getElementById("total-pix").textContent = `R$ ${formas.pix.toFixed(2)}`;
  document.getElementById("total-cartao").textContent = `R$ ${formas.cartao.toFixed(2)}`;
  document.getElementById("total-forma-fiado").textContent = `R$ ${formas.fiado.toFixed(2)}`;

  document.getElementById("qtd-bebidas").textContent = grupos.bebidas.qtd;
  document.getElementById("total-bebidas").textContent = `R$ ${grupos.bebidas.total.toFixed(2)}`;
  document.getElementById("qtd-picoles").textContent = grupos.picoles.qtd;
  document.getElementById("total-picoles").textContent = `R$ ${grupos.picoles.total.toFixed(2)}`;
  document.getElementById("qtd-guloseimas").textContent = grupos.guloseimas.qtd;
  document.getElementById("total-guloseimas").textContent = `R$ ${grupos.guloseimas.total.toFixed(2)}`;
  document.getElementById("linha-outros").hidden = grupos.outros.qtd === 0;
  document.getElementById("qtd-outros").textContent = grupos.outros.qtd;
  document.getElementById("total-outros").textContent = `R$ ${grupos.outros.total.toFixed(2)}`;

  const lista = document.getElementById("lista-produtos-vendidos");
  lista.innerHTML = "";

  Object.keys(produtosVendidos).forEach((nome) => {
    const dados = produtosVendidos[nome];
    const li = document.createElement("li");
    li.textContent = `${nome} - ${dados.qtd} unidades - R$ ${dados.total.toFixed(2)}`;
    lista.appendChild(li);
  });

  if (Object.keys(produtosVendidos).length === 0) {
    const li = document.createElement("li");
    li.textContent = "Nenhuma venda nesse período.";
    lista.appendChild(li);
  }
}

document.getElementById("exportar-pdf").addEventListener("click", () => {
  const vendas = getVendas();
  const vendasFiltradas = vendas.filter((v) => estaNoPeriodo(v.data, periodoAtual));

  if (vendasFiltradas.length === 0) {
    alert("Nenhuma venda para exportar nesse período!");
    return;
  }

  let totalGeral = 0;
  let linhas = "";

  vendasFiltradas.forEach((venda) => {
    totalGeral += venda.total;
    const data = new Date(venda.data).toLocaleString("pt-BR");
    venda.itens.forEach((item) => {
      const subtotal = (item.preco * item.qtd).toFixed(2);
      linhas += `<tr>
        <td>${data}</td>
        <td>${item.nome}</td>
        <td>${item.qtd}</td>
        <td>R$ ${item.preco.toFixed(2)}</td>
        <td>R$ ${subtotal}</td>
      </tr>`;
    });
  });

  const nomesPeriodo = { dia: "Hoje", semana: "Semana", mes: "Mês", personalizado: "Período Personalizado" };

  const janela = window.open("", "_blank");
  janela.document.write(`
    <html>
    <head>
      <title>Relatório de Vendas</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; }
        h1 { color: #2563eb; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
        th { background: #2563eb; color: #fff; }
        .total { margin-top: 16px; font-size: 18px; font-weight: bold; }
      </style>
    </head>
    <body>
      <h1>Relatório de Vendas - ${nomesPeriodo[periodoAtual]}</h1>
      <p>Gerado em: ${new Date().toLocaleString("pt-BR")}</p>
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Produto</th>
            <th>Quantidade</th>
            <th>Preço Unitário</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>${linhas}</tbody>
      </table>
      <p class="total">Total: R$ ${totalGeral.toFixed(2)}</p>
    </body>
    </html>
  `);
  janela.document.close();
  janela.print();
});

renderizarRelatorio();
renderizarFechamento();