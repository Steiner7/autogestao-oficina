import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function RotaProtegida() {
  const { token } = useAuth();
  return token ? <Outlet /> : <Navigate to="/" replace />;
}
