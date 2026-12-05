export interface Usuario {
  id?: number;
  nome: string;
  email: string;
  cpf: string;
  criadoEm?: string;
}

// O que o formulário de cadastro envia (a senha nunca volta na resposta).
export interface NovoUsuario {
  nome: string;
  email: string;
  senha: string;
  cpf: string;
}

export type Campo = "nome" | "email" | "senha" | "cpf";
