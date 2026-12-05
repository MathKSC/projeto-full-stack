import pool from "../database/connection.js";
import Usuario from "../models/usuario.model.js";

// Nunca SELECT * para devolver ao cliente: listamos só as colunas públicas.
const COLUNAS_PUBLICAS = "id, nome, email, cpf, criado_em";

// Colunas que podem ser alteradas (lista fixa => sem SQL Injection por nome de coluna).
const COLUNAS_EDITAVEIS = {
  nome: "nome",
  email: "email",
  senhaHash: "senha_hash",
  cpf: "cpf",
};

export default {
  async listar() {
    const [rows] = await pool.execute(
      `SELECT ${COLUNAS_PUBLICAS} FROM usuarios ORDER BY id`
    );
    return rows.map(Usuario.fromRow);
  },

  async buscarPorId(id) {
    const [rows] = await pool.execute(
      `SELECT ${COLUNAS_PUBLICAS} FROM usuarios WHERE id = ?`,
      [id]
    );
    return rows[0] ? Usuario.fromRow(rows[0]) : null;
  },

  // Aqui precisamos do senha_hash (o login compara com ele).
  async buscarPorEmail(email) {
    const [rows] = await pool.execute(
      "SELECT * FROM usuarios WHERE email = ?",
      [email]
    );
    return rows[0] ? Usuario.fromRow(rows[0]) : null;
  },

  async criar({ nome, email, senhaHash, cpf }) {
    const [r] = await pool.execute(
      `INSERT INTO usuarios (nome, email, senha_hash, cpf)
       VALUES (?, ?, ?, ?)`,
      [nome, email, senhaHash, cpf]
    );
    return this.buscarPorId(r.insertId);
  },

  async atualizar(id, dados) {
    const existente = await this.buscarPorId(id);
    if (!existente) return null;

    const campos = Object.keys(COLUNAS_EDITAVEIS).filter(
      (k) => dados[k] !== undefined
    );
    if (campos.length === 0) return existente;

    const set = campos.map((k) => `${COLUNAS_EDITAVEIS[k]} = ?`).join(", ");
    const valores = campos.map((k) => dados[k]);
    await pool.execute(`UPDATE usuarios SET ${set} WHERE id = ?`, [
      ...valores,
      id,
    ]);
    return this.buscarPorId(id);
  },

  async remover(id) {
    const [r] = await pool.execute("DELETE FROM usuarios WHERE id = ?", [id]);
    return r.affectedRows > 0;
  },
};
