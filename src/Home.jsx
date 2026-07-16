import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home">
      <div className="home-card">
        <div className="home-logo">🍔</div>

        <h1>BN Burguer</h1>
        <p>Peça seu lanche de forma rápida, simples e pelo celular.</p>

        <button className="home-btn cliente" onClick={() => navigate("/cliente")}>
          Fazer pedido
        </button>

        <button className="home-btn admin" onClick={() => navigate("/admin")}>
          Área do dono
        </button>
      </div>
    </div>
  );
}

export default Home;