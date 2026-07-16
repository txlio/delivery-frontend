import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import App from "./App.jsx";
import Admin from "./Admin.jsx";
import AdminProdutos from "./AdminProdutos.jsx";
import Home from "./Home.jsx";
import AdminLogin from "./AdminLogin.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/cliente" element={<App />} />
      <Route path="/admin/login" element={<AdminLogin />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <Admin />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/produtos"
        element={
          <ProtectedRoute>
            <AdminProdutos />
          </ProtectedRoute>
        }
      />
    </Routes>
  </BrowserRouter>
);