import { Navigate } from "react-router";

// Guarda-costas do front: só evita mostrar a tela.
// A proteção de verdade está no back-end (middleware autenticar).
export function RotaProtegida({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}
