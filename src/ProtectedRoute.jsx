import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  const adminLogado = localStorage.getItem("adminLogado");

  if (!adminLogado) {
    return <Navigate to="/admin/login" />;
  }

  return children;
}

export default ProtectedRoute;