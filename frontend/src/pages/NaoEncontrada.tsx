import { Link } from "react-router";

export default function NaoEncontrada() {
  return (
    <main className="pagina-centro">
      <h1>404</h1>
      <p>Página não encontrada.</p>
      <Link to="/login">Voltar para o login</Link>
    </main>
  );
}
