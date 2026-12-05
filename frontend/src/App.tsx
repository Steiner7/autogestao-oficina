import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/login/Login";
import Dashboard from "./pages/dashboard/Dashboard";
import Clientes from "./pages/clientes/Clientes";
import Veiculos from "./pages/veiculos/Veiculos";
import OrdensServico from "./pages/ordensServico/OrdensServico";
import Layout from "./components/Layout";
import RotaProtegida from "./components/RotaProtegida";
import { AuthProvider } from "./contexts/AuthContext";
import { AvisosProvider } from "./contexts/AvisosContext";
import { ClientesProvider } from "./contexts/ClientesContext";
import { VeiculosProvider } from "./contexts/VeiculosContext";
import { OrdensServicoProvider } from "./contexts/OrdensServicoContext";
import "./App.css";

export default function App() {
  return (
    <AvisosProvider>
      <AuthProvider>
        <ClientesProvider>
          <VeiculosProvider>
            <OrdensServicoProvider>
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Login />} />
                  <Route element={<RotaProtegida />}>
                    <Route element={<Layout />}>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/clientes" element={<Clientes />} />
                      <Route path="/veiculos" element={<Veiculos />} />
                      <Route path="/ordens-servico" element={<OrdensServico />} />
                    </Route>
                  </Route>
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </BrowserRouter>
            </OrdensServicoProvider>
          </VeiculosProvider>
        </ClientesProvider>
      </AuthProvider>
    </AvisosProvider>
  );
}
