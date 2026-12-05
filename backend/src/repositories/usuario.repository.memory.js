// Versão 1 do repository (módulo 05): array em memória.
// NÃO é usada pela API (o módulo 08 trocou por MySQL). Fica aqui para comparar:
// os métodos têm os mesmos nomes, por isso o controller nunca precisou mudar.
import Usuario from "../models/usuario.model.js";

const tabela = [];
let proximoId = 1;

export default {
  async listar() {
    return tabela;
  },
  async buscarPorId(id) {
    return tabela.find((u) => u.id === id) ?? null;
  },
  async buscarPorEmail(email) {
    return tabela.find((u) => u.email === email) ?? null;
  },
  async criar({ nome, email, senhaHash, cpf }) {
    const u = new Usuario({
      id: proximoId++,
      nome,
      email,
      senhaHash,
      cpf,
      criadoEm: new Date(),
    });
    tabela.push(u);
    return u;
  },
  async atualizar(id, dados) {
    const i = tabela.findIndex((u) => u.id === id);
    if (i === -1) return null;
    Object.assign(tabela[i], dados);
    return tabela[i];
  },
  async remover(id) {
    const i = tabela.findIndex((u) => u.id === id);
    if (i === -1) return false;
    tabela.splice(i, 1);
    return true;
  },
};
