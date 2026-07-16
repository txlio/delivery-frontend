import { useEffect, useState } from "react";
import api from "./services/api";
import "./App.css";

function App() {
  const [produtos, setProdutos] = useState([]);
  const [carrinho, setCarrinho] = useState([]);
  const [tipoEntrega, setTipoEntrega] = useState("ENTREGA");
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [pedidoAcompanhamento, setPedidoAcompanhamento] = useState(null);

  const [nomeCliente, setNomeCliente] = useState("");
  const [telefoneCliente, setTelefoneCliente] = useState("");
  const [enderecoEntrega, setEnderecoEntrega] = useState("");
  const [formaPagamento, setFormaPagamento] = useState("DINHEIRO");
  const [trocoPara, setTrocoPara] = useState("");
  const [observacaoPedido, setObservacaoPedido] = useState("");
  const [pedidoFinalizado, setPedidoFinalizado] = useState(null);

  const taxaEntrega = 6;

  useEffect(() => {
    buscarProdutos();
  }, []);

  useEffect(() => {
    if (!pedidoAcompanhamento?.id) return;

    const intervalo = setInterval(() => {
      buscarPedido(pedidoAcompanhamento.id);
    }, 5000);

    return () => clearInterval(intervalo);
  }, [pedidoAcompanhamento]);

  async function buscarProdutos() {
    try {
      const resposta = await api.get("/produtos/ativos");
      setProdutos(resposta.data);
    } catch (erro) {
      console.error("Erro ao buscar produtos:", erro);
    }
  }

  function abrirPersonalizacao(produto) {
    setProdutoSelecionado(produto);
  }

  function adicionarAoCarrinho() {
    if (!produtoSelecionado) return;

    const novoItem = {
      idTemporario: Date.now() + Math.random(),
      produto: produtoSelecionado,
      quantidade: 1,
      precoUnitario: Number(produtoSelecionado.preco),
      observacao: "",
    };

    setCarrinho((carrinhoAtual) => [...carrinhoAtual, novoItem]);
    setProdutoSelecionado(null);
  }

  function removerDoCarrinho(idTemporario) {
    setCarrinho((carrinhoAtual) =>
      carrinhoAtual.filter((item) => item.idTemporario !== idTemporario)
    );
  }

  function aumentarQuantidade(idTemporario) {
    setCarrinho((carrinhoAtual) =>
      carrinhoAtual.map((item) =>
        item.idTemporario === idTemporario
          ? { ...item, quantidade: Number(item.quantidade) + 1 }
          : item
      )
    );
  }

  function diminuirQuantidade(idTemporario) {
    setCarrinho((carrinhoAtual) =>
      carrinhoAtual
        .map((item) =>
          item.idTemporario === idTemporario
            ? { ...item, quantidade: Number(item.quantidade) - 1 }
            : item
        )
        .filter((item) => Number(item.quantidade) > 0)
    );
  }

  function atualizarObservacao(idTemporario, observacao) {
    setCarrinho((carrinhoAtual) =>
      carrinhoAtual.map((item) =>
        item.idTemporario === idTemporario
          ? { ...item, observacao }
          : item
      )
    );
  }

  function calcularSubtotalItem(item) {
    const precoProduto = Number(item.precoUnitario || 0);
    const quantidade = Number(item.quantidade || 1);

    return precoProduto * quantidade;
  }

  function calcularTotal() {
    const totalItens = carrinho.reduce(
      (total, item) => total + calcularSubtotalItem(item),
      0
    );

    return tipoEntrega === "ENTREGA" ? totalItens + taxaEntrega : totalItens;
  }

  function enviarPedidoWhatsApp(pedido) {
    let mensagem = "*NOVO PEDIDO - BN BURGUER*%0A%0A";

    mensagem += `*Cliente:* ${pedido.nomeCliente}%0A`;

    if (pedido.telefoneCliente) {
      mensagem += `*Telefone:* ${pedido.telefoneCliente}%0A`;
    }

    mensagem += `%0A*Tipo:* ${pedido.tipoEntrega}%0A`;

    if (pedido.tipoEntrega === "ENTREGA") {
      mensagem += `*Endereco:* ${pedido.enderecoEntrega}%0A`;
    }

    mensagem += `%0A*ITENS DO PEDIDO:*%0A`;

    pedido.itens.forEach((item) => {
      const produtoEncontrado = carrinho.find(
        (carrinhoItem) => carrinhoItem.produto.id === item.produto.id
      );

      mensagem += `%0A${item.quantidade}x ${
        produtoEncontrado?.produto.nome || "Produto"
      }`;

      if (item.observacao) {
        mensagem += `%0AObservacao do item: ${item.observacao}`;
      }

      mensagem += "%0A";
    });

    mensagem += `%0A*Forma de pagamento:* ${pedido.formaPagamento}%0A`;

    if (pedido.trocoPara) {
      mensagem += `*Troco para:* ${pedido.trocoPara}%0A`;
    }

    if (pedido.observacaoPedido) {
      mensagem += `%0A*Observacao geral:* ${pedido.observacaoPedido}%0A`;
    }

    mensagem += `%0A*Taxa de entrega:* R$ ${Number(
      pedido.taxaEntrega
    ).toFixed(2)}`;

    mensagem += `%0A*Total:* R$ ${calcularTotal().toFixed(2)}`;

    const telefoneLanchonete = "5581993380952";
    const url = `https://wa.me/${telefoneLanchonete}?text=${mensagem}`;

    window.location.href = url;
  }

  async function buscarPedido(id) {
    try {
      const resposta = await api.get(`/pedidos/${id}`);
      setPedidoAcompanhamento(resposta.data);
    } catch (erro) {
      console.error("Erro ao buscar pedido:", erro);
    }
  }

  async function finalizarPedido() {
    if (carrinho.length === 0) {
      alert("Seu carrinho está vazio.");
      return;
    }

    if (!nomeCliente.trim()) {
      alert("Informe seu nome.");
      return;
    }

    if (tipoEntrega === "ENTREGA") {
      if (!telefoneCliente.trim()) {
        alert("Informe seu telefone.");
        return;
      }

      if (!enderecoEntrega.trim()) {
        alert("Informe seu endereço.");
        return;
      }
    }

    try {
      const pedido = {
        nomeCliente,
        telefoneCliente: tipoEntrega === "ENTREGA" ? telefoneCliente : "",
        enderecoEntrega: tipoEntrega === "ENTREGA" ? enderecoEntrega : "RETIRADA",
        formaPagamento,
        trocoPara,
        observacaoPedido,
        tipoEntrega,
        taxaEntrega: tipoEntrega === "ENTREGA" ? taxaEntrega : 0,
        itens: carrinho.map((item) => ({
          quantidade: item.quantidade,
          precoUnitario: item.precoUnitario,
          observacao: item.observacao,
          produto: {
            id: item.produto.id,
          },
        })),
      };

      const resposta = await api.post("/pedidos", pedido);

      enviarPedidoWhatsApp(pedido);
      setPedidoFinalizado(resposta.data);
      setPedidoAcompanhamento(resposta.data);
      setCarrinho([]);
      setTipoEntrega("ENTREGA");
      setNomeCliente("");
      setTelefoneCliente("");
      setEnderecoEntrega("");
      setFormaPagamento("DINHEIRO");
      setTrocoPara("");
      setObservacaoPedido("");
    } catch (erro) {
      console.error("Erro ao finalizar pedido:", erro);
      alert("Erro ao finalizar pedido.");
    }
  }

  if (pedidoFinalizado) {
    return (
      <div className="app">
        <div className="sucesso-pedido">
          <div className="sucesso-icone">✅</div>
          <h1>Pedido enviado!</h1>
          <p>Seu pedido foi recebido com sucesso.</p>

          <div className="sucesso-card">
            <p>
              <strong>Número do pedido:</strong> #{pedidoFinalizado.id}
            </p>

            <p>
              <strong>Status:</strong> {pedidoAcompanhamento?.status}
            </p>

            <p>
              <strong>Total:</strong> R${" "}
              {Number(pedidoFinalizado.total).toFixed(2)}
            </p>

            <p>
              <strong>Previsão:</strong> 30 a 45 minutos
            </p>
          </div>

          <button
            className="botao-finalizar"
            onClick={() => setPedidoFinalizado(null)}
          >
            Fazer novo pedido
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="topo">
        {pedidoAcompanhamento && (
          <section className="pedido-acompanhamento">
            <h2>Pedido atual</h2>

            <div className="pedido-status-card">
              <p>
                <strong>Pedido:</strong> #{pedidoAcompanhamento.id}
              </p>

              <p>
                <strong>Status:</strong> {pedidoAcompanhamento.status}
              </p>

              <p>
                <strong>Total:</strong> R${" "}
                {Number(pedidoAcompanhamento.total).toFixed(2)}
              </p>
            </div>
          </section>
        )}

        <div className="topo-badge">Aberto agora • Entrega em 30-45 min</div>
        <h1>BN Burguer</h1>
        <p>Escolha seu lanche</p>
      </header>

      <main className="conteudo">
        <h2>Cardápio</h2>

        <div className="lista-produtos">
          {produtos.map((produto) => (
            <div className="card-produto" key={produto.id}>
              <div>
                <h3>{produto.nome}</h3>
                <p>{produto.descricao}</p>
                <strong>R$ {Number(produto.preco).toFixed(2)}</strong>
              </div>

              <button onClick={() => abrirPersonalizacao(produto)}>
                Adicionar
              </button>
            </div>
          ))}
        </div>
      </main>

      {produtoSelecionado && (
        <section className="modal-fundo">
          <div className="modal">
            <h2>{produtoSelecionado.nome}</h2>
            <p>{produtoSelecionado.descricao}</p>
            <strong>R$ {Number(produtoSelecionado.preco).toFixed(2)}</strong>

            <button className="botao-finalizar" onClick={adicionarAoCarrinho}>
              Adicionar ao carrinho
            </button>

            <button
              className="botao-cancelar"
              onClick={() => setProdutoSelecionado(null)}
            >
              Cancelar
            </button>
          </div>
        </section>
      )}

      <section className="carrinho">
        <h2>Carrinho</h2>

        {carrinho.length === 0 ? (
          <p className="vazio">Nenhum item adicionado</p>
        ) : (
          <>
            {carrinho.map((item) => (
              <div className="item-carrinho" key={item.idTemporario}>
                <div style={{ width: "100%" }}>
                  <strong>{item.produto.nome}</strong>

                  <textarea
                    placeholder="Ex: Sem cebola, bem passado..."
                    value={item.observacao}
                    onChange={(e) =>
                      atualizarObservacao(item.idTemporario, e.target.value)
                    }
                  />

                  <div className="controle-qtd">
                    <button
                      type="button"
                      onClick={() => diminuirQuantidade(item.idTemporario)}
                    >
                      -
                    </button>

                    <span>{item.quantidade}</span>

                    <button
                      type="button"
                      onClick={() => aumentarQuantidade(item.idTemporario)}
                    >
                      +
                    </button>
                  </div>

                  <p>
                    Total do item: R$ {calcularSubtotalItem(item).toFixed(2)}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => removerDoCarrinho(item.idTemporario)}
                  >
                    Remover
                  </button>
                </div>
              </div>
            ))}

            <div className="frete-box">
              <h3>Entrega</h3>

              <label>
                <input
                  type="radio"
                  name="tipoEntrega"
                  value="ENTREGA"
                  checked={tipoEntrega === "ENTREGA"}
                  onChange={() => setTipoEntrega("ENTREGA")}
                />
                Receber em casa
              </label>

              <label>
                <input
                  type="radio"
                  name="tipoEntrega"
                  value="RETIRADA"
                  checked={tipoEntrega === "RETIRADA"}
                  onChange={() => setTipoEntrega("RETIRADA")}
                />
                Retirar no local
              </label>
            </div>

            <div className="checkout-box">
              <h3>Seus dados</h3>

              <input
                type="text"
                placeholder="Seu nome"
                value={nomeCliente}
                onChange={(e) => setNomeCliente(e.target.value)}
              />

              {tipoEntrega === "ENTREGA" && (
                <>
                  <input
                    type="text"
                    placeholder="Telefone"
                    value={telefoneCliente}
                    onChange={(e) => setTelefoneCliente(e.target.value)}
                  />

                  <textarea
                    placeholder="Endereço completo"
                    value={enderecoEntrega}
                    onChange={(e) => setEnderecoEntrega(e.target.value)}
                  />
                </>
              )}

              <select
                value={formaPagamento}
                onChange={(e) => setFormaPagamento(e.target.value)}
              >
                <option value="DINHEIRO">Dinheiro</option>
                <option value="PIX">PIX</option>
                <option value="CARTAO">Cartão</option>
              </select>

              {formaPagamento === "DINHEIRO" && (
                <input
                  type="text"
                  placeholder="Troco para quanto?"
                  value={trocoPara}
                  onChange={(e) => setTrocoPara(e.target.value)}
                />
              )}

              <textarea
                placeholder="Observação do pedido"
                value={observacaoPedido}
                onChange={(e) => setObservacaoPedido(e.target.value)}
              />
            </div>

            <div className="total">
              <p>
                Frete:{" "}
                {tipoEntrega === "ENTREGA"
                  ? `R$ ${taxaEntrega.toFixed(2)}`
                  : "Retirada grátis"}
              </p>

              <h3>Total: R$ {calcularTotal().toFixed(2)}</h3>
            </div>

            <button className="botao-finalizar" onClick={finalizarPedido}>
              Finalizar pedido
            </button>
          </>
        )}
      </section>
    </div>
  );
}

export default App;