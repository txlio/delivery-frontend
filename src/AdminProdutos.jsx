import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./services/api";

function AdminProdutos() {
  const [produtos, setProdutos] = useState([]);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [produtoEditando, setProdutoEditando] = useState(null);

  const navigate = useNavigate();

  function sair() {
    localStorage.removeItem("adminLogado");
    navigate("/admin/login");
  }

  useEffect(() => {
    buscarProdutos();
  }, []);

  async function buscarProdutos() {
    try {
      const resposta = await api.get("/produtos");
      setProdutos(resposta.data);
    } catch (erro) {
      console.error("Erro ao buscar produtos:", erro);
    }
  }

  async function salvarProduto(e) {
    e.preventDefault();

    const produto = {
      nome,
      descricao,
      preco: Number(preco),
      ativo: produtoEditando ? produtoEditando.ativo : true,
      categoria: {
        id: 1,
      },
    };

    try {
      if (produtoEditando) {
        await api.put(`/produtos/${produtoEditando.id}`, produto);
        alert("Produto atualizado com sucesso!");
      } else {
        await api.post("/produtos", produto);
        alert("Produto cadastrado com sucesso!");
      }

      limparFormulario();
      buscarProdutos();
    } catch (erro) {
      console.error("Erro ao salvar produto:", erro);
      alert("Erro ao salvar produto.");
    }
  }

  async function alternarStatusProduto(produto) {
    const produtoAtualizado = {
      nome: produto.nome,
      descricao: produto.descricao,
      preco: produto.preco,
      ativo: !produto.ativo,
      categoria: {
        id: produto.categoria?.id || 1,
      },
    };

    try {
      await api.put(`/produtos/${produto.id}`, produtoAtualizado);
      buscarProdutos();
    } catch (erro) {
      console.error("Erro ao alterar status do produto:", erro);
      alert("Erro ao alterar status do produto.");
    }
  }

  function editarProduto(produto) {
    setProdutoEditando(produto);
    setNome(produto.nome);
    setDescricao(produto.descricao);
    setPreco(produto.preco);
  }

  function limparFormulario() {
    setProdutoEditando(null);
    setNome("");
    setDescricao("");
    setPreco("");
  }

  return (
    <div style={{ padding: 16, background: "#f4f4f5", minHeight: "100vh" }}>
      <h1>Gerenciar Cardápio</h1>

      <button onClick={sair} style={botaoSair}>
        Sair
      </button>

      <button
        onClick={() => navigate("/admin")}
        style={botaoVoltar}
      >
        Voltar para pedidos
      </button>

      <form
        onSubmit={salvarProduto}
        style={{
          background: "#fff",
          padding: 16,
          borderRadius: 16,
          marginBottom: 24,
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        }}
      >
        <h2>{produtoEditando ? "Editar produto" : "Novo produto"}</h2>

        <input
          type="text"
          placeholder="Nome do produto"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
          style={inputStyle}
        />

        <textarea
          placeholder="Descrição"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          required
          style={inputStyle}
        />

        <input
          type="number"
          step="0.01"
          placeholder="Preço"
          value={preco}
          onChange={(e) => setPreco(e.target.value)}
          required
          style={inputStyle}
        />

        <button type="submit" style={botaoSalvar}>
          {produtoEditando ? "Salvar alterações" : "Cadastrar produto"}
        </button>

        {produtoEditando && (
          <button
            type="button"
            onClick={limparFormulario}
            style={botaoCancelar}
          >
            Cancelar edição
          </button>
        )}
      </form>

      <h2>Produtos cadastrados</h2>

      {produtos.map((produto) => (
        <div
          key={produto.id}
          style={{
            background: "#fff",
            padding: 16,
            borderRadius: 16,
            marginBottom: 12,
            boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          }}
        >
          <h3>{produto.nome}</h3>

          <p>{produto.descricao}</p>

          <strong>
            R$ {Number(produto.preco).toFixed(2)}
          </strong>

          <p>
            Status: {produto.ativo ? "Ativo" : "Inativo"}
          </p>

          <div
            style={{
              display: "flex",
              gap: 8,
              marginTop: 12,
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={() => editarProduto(produto)}
              style={botaoEditar}
            >
              Editar
            </button>

            <button
              onClick={() => alternarStatusProduto(produto)}
              style={
                produto.ativo
                  ? botaoDesativar
                  : botaoAtivar
              }
            >
              {produto.ativo ? "Desativar" : "Ativar"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: 12,
  marginBottom: 10,
  borderRadius: 10,
  border: "1px solid #ddd",
  fontSize: 15,
};

const botaoSalvar = {
  width: "100%",
  background: "#16a34a",
  color: "#fff",
  border: "none",
  padding: 14,
  borderRadius: 12,
  fontWeight: "bold",
};

const botaoCancelar = {
  width: "100%",
  background: "#e4e4e7",
  color: "#18181b",
  border: "none",
  padding: 14,
  borderRadius: 12,
  fontWeight: "bold",
  marginTop: 8,
};

const botaoEditar = {
  background: "#2563eb",
  color: "#fff",
  border: "none",
  padding: 10,
  borderRadius: 10,
  fontWeight: "bold",
};

const botaoDesativar = {
  background: "#dc2626",
  color: "#fff",
  border: "none",
  padding: 10,
  borderRadius: 10,
  fontWeight: "bold",
};

const botaoAtivar = {
  background: "#16a34a",
  color: "#fff",
  border: "none",
  padding: 10,
  borderRadius: 10,
  fontWeight: "bold",
};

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

const botaoVoltar = {
  width: "100%",
  background: "#2563eb",
  color: "#fff",
  border: "none",
  padding: 12,
  borderRadius: 12,
  fontWeight: "bold",
  marginBottom: 16,
};

export default AdminProdutos;