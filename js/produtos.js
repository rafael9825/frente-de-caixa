let produtos = getProdutos();

const CATEGORIAS = ["Picolés", "Bebidas", "Guloseimas"];

function capitalizarNome(texto) {
  return texto
    .toLowerCase()
    .split(" ")
    .map((palavra) => palavra.charAt(0).toUpperCase() + palavra.slice(1))
    .join(" ");
}

function criarTag(texto, classe) {
  const tag = document.createElement("span");
  tag.classList.add("tag", classe);
  tag.textContent = texto;
  return tag;
}

function renderizarProdutos() {
  const lista = document.getElementById("lista-produtos-cadastrados");
  const termo = document.getElementById("busca-produto").value.toLowerCase();
  lista.innerHTML = "";

  produtos
    .filter((produto) => produto.nome.toLowerCase().includes(termo))
    .forEach((produto) => {
      const item = document.createElement("li");
      item.classList.add("item-produto");

      const info = document.createElement("div");
      info.classList.add("info-produto");

      const nome = document.createElement("span");
      nome.classList.add("nome-produto");
      nome.textContent = produto.nome;
      info.appendChild(nome);

      const tags = document.createElement("div");
      tags.classList.add("tags-produto");

      if (produto.categoria) {
        tags.appendChild(criarTag(produto.categoria, "tag-categoria"));
      } else {
        tags.appendChild(criarTag("Sem categoria", "tag-sem"));
      }

      if (produto.fornecedor) {
        tags.appendChild(criarTag(`Forn: ${produto.fornecedor}`, "tag-fornecedor"));
      }

      const estoque = criarTag(`${produto.quantidade} em estoque`, "tag-estoque");
      if (produto.quantidade < 10) {
        estoque.classList.add("estoque-baixo");
        estoque.textContent = `⚠ ${produto.quantidade} em estoque - baixo!`;
      }
      tags.appendChild(estoque);
      info.appendChild(tags);

      const preco = document.createElement("span");
      preco.classList.add("preco-produto");
      preco.textContent = `R$ ${produto.preco.toFixed(2)}`;

      const acoes = document.createElement("div");
      acoes.classList.add("acoes-produto");

      const btnEditar = document.createElement("button");
      btnEditar.classList.add("btn-secundario");
      btnEditar.textContent = "Editar";
      btnEditar.addEventListener("click", () => editarProduto(produto.id));

      const btnRemover = document.createElement("button");
      btnRemover.classList.add("btn-perigo");
      btnRemover.textContent = "Remover";
      btnRemover.addEventListener("click", () => removerProduto(produto.id));

      acoes.appendChild(btnEditar);
      acoes.appendChild(btnRemover);

      item.appendChild(info);
      item.appendChild(preco);
      item.appendChild(acoes);
      lista.appendChild(item);
    });
}

document.getElementById("busca-produto").addEventListener("input", renderizarProdutos);

function editarProduto(id) {
  const produto = produtos.find((p) => p.id === id);

  const novoNome = prompt("Nome do produto:", produto.nome);
  if (novoNome === null) return;

  const novoPreco = prompt("Preço unitário:", produto.preco);
  if (novoPreco === null) return;

  const novaQuantidade = prompt("Quantidade em estoque:", produto.quantidade);
  if (novaQuantidade === null) return;

  const numeroAtual = CATEGORIAS.indexOf(produto.categoria) + 1;
  const respostaCategoria = prompt(
    "Categoria (1 = Picolés, 2 = Bebidas, 3 = Guloseimas):",
    numeroAtual > 0 ? numeroAtual : produto.categoria || ""
  );
  if (respostaCategoria === null) return;

  let novaCategoria = respostaCategoria.trim();
  if (/^\d+$/.test(novaCategoria)) {
    const escolhida = CATEGORIAS[parseInt(novaCategoria) - 1];
    if (!escolhida) {
      alert("Categoria inválida! Use 1, 2 ou 3.");
      return;
    }
    novaCategoria = escolhida;
  }

  const novoFornecedor = prompt("Fornecedor:", produto.fornecedor || "");
  if (novoFornecedor === null) return;

  produto.nome = capitalizarNome(novoNome);
  produto.preco = parseFloat(novoPreco);
  produto.quantidade = parseInt(novaQuantidade);
  produto.categoria = novaCategoria;
  produto.fornecedor = novoFornecedor;

  salvarProdutos(produtos);
  renderizarProdutos();
}

function removerProduto(id) {
  const produto = produtos.find((p) => p.id === id);
  const confirmar = confirm(`Remover "${produto.nome}"?`);
  if (!confirmar) return;

  produtos = produtos.filter((p) => p.id !== id);
  salvarProdutos(produtos);
  renderizarProdutos();
}

document.getElementById("form-produto").addEventListener("submit", (e) => {
  e.preventDefault();

  const nome = capitalizarNome(document.getElementById("nome-produto").value.trim());
  const preco = parseFloat(document.getElementById("preco-produto").value);
  const quantidade = parseInt(document.getElementById("qtd-produto").value);
  const categoria = document.getElementById("categoria-produto").value.trim();
  const fornecedor = document.getElementById("fornecedor-produto").value.trim();

  if (nome === "") {
    alert("Digite o nome do produto!");
    return;
  }

  if (isNaN(preco) || preco <= 0) {
    alert("Preço inválido!");
    return;
  }

  if (isNaN(quantidade) || quantidade < 0) {
    alert("Quantidade inválida!");
    return;
  }

  if (categoria === "") {
    alert("Escolha a categoria!");
    return;
  }

  const novoId = produtos.length > 0 ? produtos[produtos.length - 1].id + 1 : 1;

  produtos.push({ id: novoId, nome, preco, quantidade, categoria, fornecedor });
  salvarProdutos(produtos);

  renderizarProdutos();
  e.target.reset();
});

renderizarProdutos();