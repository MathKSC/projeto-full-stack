import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Botao } from "../components/Botao";
import { listarUsuarios, sair } from "../services/api";
import type { Usuario } from "../types";
import { mascaraCpf } from "../utils/validacoes";

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const controle = new AbortController();

    listarUsuarios(controle.signal)
      .then(setUsuarios)
      .catch((e) => {
        if (e.name !== "AbortError") setErro(e.message);
      })
      .finally(() => {
        // se o efeito foi cancelado (desmontou / StrictMode), não mexe no estado
        if (!controle.signal.aborted) setCarregando(false);
      });

    return () => controle.abort(); // limpeza
  }, []);

  function handleSair() {
    sair(); // remove o token
    navigate("/login", { replace: true });
  }

  return (
    <main className="pagina-usuarios">
      <header className="topo">
        <h1>Usuários</h1>
        <Botao type="button" variante="secundario" onClick={handleSair}>
          Sair
        </Botao>
      </header>

      {carregando && <p>Carregando…</p>}
      {!carregando && erro && (
        <p className="msg-erro" role="alert">
          {erro}
        </p>
      )}

      {!carregando && !erro && usuarios.length === 0 && <p>Nenhum usuário cadastrado.</p>}

      {!carregando && !erro && usuarios.length > 0 && (
        <div className="tabela-wrap">
          <table>
            <caption className="so-leitor">Lista de usuários cadastrados</caption>
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">E-mail</th>
                <th scope="col">CPF</th>
                <th scope="col">Cadastro</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>{u.nome}</td>
                  <td>{u.email}</td>
                  <td>{mascaraCpf(u.cpf)}</td>
                  <td>
                    {u.criadoEm ? new Date(u.criadoEm).toLocaleString("pt-BR") : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
