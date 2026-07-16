import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./services/api";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const navigate = useNavigate();

  async function fazerLogin(e) {
    e.preventDefault();

    try {
      const resposta = await api.post("/admin/login", {
        email,
        senha,
      });

      if (resposta.data.autenticado) {
        localStorage.setItem("adminLogado", "true");
        navigate("/admin");
      } else {
        alert("E-mail ou senha incorretos.");
      }
    } catch (erro) {
      console.error("Erro ao fazer login:", erro);
      alert("Erro ao fazer login.");
    }
  }

  return (
    <div style={pagina}>
      <form onSubmit={fazerLogin} style={card}>
        <h1>Login Admin</h1>

        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={input}
        />

        <input
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
          style={input}
        />

        <button type="submit" style={botao}>
          Entrar
        </button>
      </form>
    </div>
  );
}

const pagina = {
  minHeight: "100vh",
  background: "#f4f4f5",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 16,
};

const card = {
  background: "#fff",
  width: "100%",
  maxWidth: 420,
  padding: 24,
  borderRadius: 20,
  boxShadow: "0 4px 14px rgba(0,0,0,0.1)",
};

const input = {
  width: "100%",
  padding: 14,
  marginBottom: 12,
  borderRadius: 12,
  border: "1px solid #ddd",
  fontSize: 15,
};

const botao = {
  width: "100%",
  background: "#ff3b30",
  color: "#fff",
  border: "none",
  padding: 14,
  borderRadius: 12,
  fontWeight: "bold",
};

export default AdminLogin;