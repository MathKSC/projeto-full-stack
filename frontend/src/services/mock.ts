// Um back-end de mentira: mesma assinatura, mesma demora, mesmos erros da API real.
// Mantido para estudo/testes sem back-end. As páginas usam services/api.ts.
import type { NovoUsuario } from "../types";

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function loginMock(email: string, senha: string) {
  await espera(800);
  if (email === "ana@email.com" && senha === "Segura@123") {
    return { token: "token-falso" };
  }
  throw new Error("Credenciais inválidas");
}

export async function cadastrarMock(dados: NovoUsuario) {
  await espera(800);
  if (dados.email === "teste@teste.com") {
    throw new Error("E-mail já cadastrado");
  }
  return { id: 99, nome: dados.nome, email: dados.email };
}
