import bcrypt from "bcrypt";
import repo from "../repositories/usuario.repository.js";

// ---------- validação de entrada (o controller valida; o repository só fala SQL) ----------

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SENHA_FORTE = /^(?=.*[A-Z])(?=.*\d).{8,72}$/; // 72 = limite de bytes do bcrypt

function cpfValido(cpf) {
  const d = cpf.replace(/\D/g, "");
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const digito = (qtd) => {
    let soma = 0;
    for (let i = 0; i < qtd; i++) soma += Number(d[i]) * (qtd + 1 - i);
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  return digito(9) === Number(d[9]) && digito(10) === Number(d[10]);
}

// Devolve a mensagem de erro de um campo, ou "" se estiver ok.
const regras = {
  nome: (v) =>
    typeof v === "string" && v.trim().length >= 2 && v.trim().length <= 120
      ? ""
      : "Nome deve ser texto com 2 a 120 caracteres",
  email: (v) =>
    typeof v === "string" && v.trim().length <= 160 && FORMATO_EMAIL.test(v.trim())
      ? ""
      : "E-mail inválido",
  senha: (v) =>
    typeof v === "string" && SENHA_FORTE.test(v)
      ? ""
      : "Senha deve ter 8+ caracteres, 1 maiúscula e 1 número",
  cpf: (v) =>
    typeof v === "string" && cpfValido(v) ? "" : "CPF inválido",
};

function primeiroErro(dados) {
  for (const [campo, valor] of Object.entries(dados)) {
    const msg = regras[campo](valor);
    if (msg) return msg;
  }
  return "";
}

// ER_DUP_ENTRY: duas requisições simultâneas furam a checagem prévia; o UNIQUE do banco é a garantia final.
function erroDeDuplicidade(err) {
  if (err?.code !== "ER_DUP_ENTRY") return null;
  const chave = /for key '([^']+)'/.exec(err.sqlMessage ?? "")?.[1] ?? "";
  return chave.includes("cpf") ? "CPF já cadastrado" : "E-mail já cadastrado";
}

function idValido(valor) {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// ---------- CRUD ----------

export async function listar(req, res) {
  const usuarios = await repo.listar();
  return res.status(200).json(usuarios);
}

export async function buscarPorId(req, res) {
  const id = idValido(req.params.id);
  if (!id) return res.status(400).json({ erro: "ID inválido" });

  const usuario = await repo.buscarPorId(id);
  if (!usuario) {
    return res.status(404).json({ erro: "Não encontrado" });
  }
  return res.json(usuario);
}

export async function criar(req, res) {
  // Mass assignment: só desestruturamos o que esperamos (um "id" ou "admin" no body é ignorado).
  const { nome, email, senha, cpf } = req.body ?? {};
  if (!nome || !email || !senha || !cpf) {
    return res.status(400).json({ erro: "Campos obrigatórios" });
  }
  const problema = primeiroErro({ nome, email, senha, cpf });
  if (problema) return res.status(400).json({ erro: problema });

  const emailLimpo = email.trim();
  if (await repo.buscarPorEmail(emailLimpo)) {
    return res.status(409).json({ erro: "E-mail já cadastrado" });
  }

  try {
    const senhaHash = await bcrypt.hash(senha, 10);
    const usuario = await repo.criar({
      nome: nome.trim(),
      email: emailLimpo,
      senhaHash,
      cpf: cpf.replace(/\D/g, ""),
    });
    return res.status(201).json(usuario);
  } catch (err) {
    const msg = erroDeDuplicidade(err);
    if (msg) return res.status(409).json({ erro: msg });
    throw err; // o handler global responde 500 genérico e loga
  }
}

export async function atualizar(req, res) {
  const id = idValido(req.params.id);
  if (!id) return res.status(400).json({ erro: "ID inválido" });

  // Atualização parcial: só campos enviados são validados e alterados.
  const { nome, email, senha, cpf } = req.body ?? {};
  const enviados = Object.fromEntries(
    Object.entries({ nome, email, senha, cpf }).filter(([, v]) => v !== undefined)
  );
  if (Object.keys(enviados).length === 0) {
    return res.status(400).json({ erro: "Envie ao menos um campo para atualizar" });
  }
  const problema = primeiroErro(enviados);
  if (problema) return res.status(400).json({ erro: problema });

  const dados = {};
  if (enviados.nome !== undefined) dados.nome = enviados.nome.trim();
  if (enviados.email !== undefined) dados.email = enviados.email.trim();
  if (enviados.cpf !== undefined) dados.cpf = enviados.cpf.replace(/\D/g, "");
  if (enviados.senha !== undefined) {
    dados.senhaHash = await bcrypt.hash(enviados.senha, 10);
  }

  try {
    const usuarioAtualizado = await repo.atualizar(id, dados);
    if (!usuarioAtualizado) {
      return res.status(404).json({ erro: "Não encontrado" });
    }
    return res.json(usuarioAtualizado);
  } catch (err) {
    const msg = erroDeDuplicidade(err);
    if (msg) return res.status(409).json({ erro: msg });
    throw err;
  }
}

export async function remover(req, res) {
  const id = idValido(req.params.id);
  if (!id) return res.status(400).json({ erro: "ID inválido" });

  const removido = await repo.remover(id);
  if (!removido) {
    return res.status(404).json({ erro: "Não encontrado" });
  }
  return res.status(204).send();
}
