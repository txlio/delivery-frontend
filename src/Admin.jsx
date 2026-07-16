import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./services/api";

function CardPedido({ pedido, atualizarStatus, ultimoPedidoId }) {
  const itens = pedido.itens || [];

  const pedidoNovo =
    pedido.id === ultimoPedidoId &&
    pedido.status === "RECEBIDO";

  return (
    <div
      style={{
        background: pedidoNovo ? "#fff7ed" : "#fff",
        border: pedidoNovo ? "2px solid #ff3b30" : "none",
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
      }}
    >
      <h3>Pedido #{pedido.id}</h3>

      {pedidoNovo && (
        <p
          style={{
            color: "#ff3b30",
            fontWeight: "bold",
          }}
        >
          NOVO PEDIDO
        </p>
      )}

      <p>
        <strong>Cliente:</strong> {pedido.nomeCliente}
      </p>

      <p>
        <strong>Telefone:</strong>{" "}
        {pedido.telefoneCliente || "Retirada"}
      </p>

      <p>
        <strong>Endereço:</strong>{" "}
        {pedido.enderecoEntrega}
      </p>

      <p>
        <strong>Status:</strong> {pedido.status}
      </p>

      <p>
        <strong>Total:</strong> R${" "}
        {Number(pedido.total || 0).toFixed(2)}
      </p>

      <strong>Itens:</strong>

      {itens.map((item) => (
        <div key={item.id}>
          <p>
            {item.quantidade}x{" "}
            {item.produto?.nome || "Produto"}
          </p>

          {item.observacao && (
            <p
              style={{
                fontSize: 13,
                color: "#666",
              }}
            >
              Observação: {item.observacao}
            </p>
          )}
        </div>
      ))}

      <div
        style={{
          marginTop: 12,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
        }}
      >
        <button
          onClick={() =>
            atualizarStatus(
              pedido.id,
              "EM_PREPARO"
            )
          }
        >
          Em preparo
        </button>

        <button
          onClick={() =>
            atualizarStatus(
              pedido.id,
              "PRONTO"
            )
          }
        >
          Pronto
        </button>

        <button
          onClick={() =>
            atualizarStatus(
              pedido.id,
              "SAIU_PARA_ENTREGA"
            )
          }
        >
          Enviar
        </button>

        <button
          onClick={() =>
            atualizarStatus(
              pedido.id,
              "ENTREGUE"
            )
          }
        >
          Finalizar
        </button>
      </div>
    </div>
  );
}

function SecaoPedidos({
  titulo,
  lista,
  atualizarStatus,
  ultimoPedidoId,
}) {
  return (
    <section style={{ marginBottom: 24 }}>
      <h2>{titulo}</h2>

      {lista.length === 0 ? (
        <p style={{ color: "#777" }}>
          Nenhum pedido aqui.
        </p>
      ) : (
        lista.map((pedido) => (
          <CardPedido
            key={pedido.id}
            pedido={pedido}
            atualizarStatus={atualizarStatus}
            ultimoPedidoId={ultimoPedidoId}
          />
        ))
      )}
    </section>
  );
}

function Admin() {
  const [pedidos, setPedidos] = useState([]);
  const [ultimoPedidoId, setUltimoPedidoId] =
    useState(null);

  const navigate = useNavigate();

  function sair() {
    localStorage.removeItem("adminLogado");
    navigate("/admin/login");
  }

  useEffect(() => {
    buscarPedidos();

    const intervalo = setInterval(() => {
      buscarPedidos();
    }, 5000);

    return () => clearInterval(intervalo);
  }, []);

  async function buscarPedidos() {
    try {
      const resposta = await api.get("/pedidos");

      const pedidosApi = resposta.data || [];

      const pedidosOrdenados = [
        ...pedidosApi,
      ].sort((a, b) => b.id - a.id);

      if (pedidosOrdenados.length > 0) {
        setUltimoPedidoId((idAnterior) => {
          if (idAnterior === null) {
            return pedidosOrdenados[0].id;
          }

          if (
            pedidosOrdenados[0].id !==
            idAnterior
          ) {
            return pedidosOrdenados[0].id;
          }

          return idAnterior;
        });
      }

      setPedidos(pedidosOrdenados);
    } catch (erro) {
      console.error(
        "Erro ao buscar pedidos:",
        erro
      );
    }
  }

  async function atualizarStatus(id, status) {
    try {
      await api.put(
        `/pedidos/${id}/status?status=${status}`
      );

      buscarPedidos();
    } catch (erro) {
      console.error(
        "Erro ao atualizar status:",
        erro
      );
    }
  }

  const pedidosRecebidos = pedidos.filter(
    (pedido) =>
      pedido.status === "RECEBIDO"
  );

  const pedidosPreparo = pedidos.filter(
    (pedido) =>
      pedido.status === "EM_PREPARO"
  );

  const pedidosProntos = pedidos.filter(
    (pedido) => pedido.status === "PRONTO"
  );

  const pedidosEntrega = pedidos.filter(
    (pedido) =>
      pedido.status ===
      "SAIU_PARA_ENTREGA"
  );

  const dashboardCard = {
    background: "#fff",
    borderRadius: 16,
    padding: 16,
    boxShadow:
      "0 4px 12px rgba(0,0,0,0.08)",
    display: "flex",
    flexDirection: "column",
    gap: 4,
  };

  const dashboardNumero = {
    fontSize: 26,
    color: "#ff3b30",
    fontWeight: "bold",
  };

  const dashboardTexto = {
    fontSize: 13,
    color: "#52525b",
  };

  return (
    <div
      style={{
        padding: 16,
        background: "#f4f4f5",
        minHeight: "100vh",
      }}
    >
      <h1 style={{ marginBottom: 20 }}>
        Painel de Pedidos
      </h1>

      <button
        onClick={sair}
        style={botaoSair}
      >
        Sair
      </button>

      <button
        onClick={() =>
          navigate("/admin/produtos")
        }
        style={botaoProdutos}
      >
        Gerenciar cardápio
      </button>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          marginBottom: 24,
        }}
      >
        <div style={dashboardCard}>
          <strong style={dashboardNumero}>
            {pedidosRecebidos.length}
          </strong>

          <span style={dashboardTexto}>
            Recebidos
          </span>
        </div>

        <div style={dashboardCard}>
          <strong style={dashboardNumero}>
            {pedidosPreparo.length}
          </strong>

          <span style={dashboardTexto}>
            Em preparo
          </span>
        </div>

        <div style={dashboardCard}>
          <strong style={dashboardNumero}>
            {pedidosProntos.length}
          </strong>

          <span style={dashboardTexto}>
            Prontos
          </span>
        </div>

        <div style={dashboardCard}>
          <strong style={dashboardNumero}>
            {pedidosEntrega.length}
          </strong>

          <span style={dashboardTexto}>
            Em entrega
          </span>
        </div>
      </div>

      <SecaoPedidos
        titulo="Recebidos"
        lista={pedidosRecebidos}
        atualizarStatus={atualizarStatus}
        ultimoPedidoId={ultimoPedidoId}
      />

      <SecaoPedidos
        titulo="Em preparo"
        lista={pedidosPreparo}
        atualizarStatus={atualizarStatus}
        ultimoPedidoId={ultimoPedidoId}
      />

      <SecaoPedidos
        titulo="Prontos"
        lista={pedidosProntos}
        atualizarStatus={atualizarStatus}
        ultimoPedidoId={ultimoPedidoId}
      />

      <SecaoPedidos
        titulo="Saiu para entrega"
        lista={pedidosEntrega}
        atualizarStatus={atualizarStatus}
        ultimoPedidoId={ultimoPedidoId}
      />
    </div>
  );
}

const botaoSair = {
  width: "100%",
  background: "#18181b",
  color: "#fff",
  border: "none",
  padding: 12,
  borderRadius: 12,
  fontWeight: "bold",
  marginBottom: 16,
};

const botaoProdutos = {
  width: "100%",
  background: "#2563eb",
  color: "#fff",
  border: "none",
  padding: 12,
  borderRadius: 12,
  fontWeight: "bold",
  marginBottom: 16,
};

export default Admin;