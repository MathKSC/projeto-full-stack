import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import repo from "../repositories/usuario.repository.js";

// Hash descartável: quando o e-mail não existe, comparamos com ele mesmo assim,
// para a resposta demorar o mesmo tempo (evita descobrir e-mails pelo tempo de resposta).
const HASH_FALSO = bcrypt.hashSync("senha-descartavel", 10);

export async function login(req, res) {
  const { email, senha } = req.body ?? {};

  // 1. faltou email ou senha? → 400
  if (!email || !senha || typeof email !== "string" || typeof senha !== "string") {
    return res.status(400).json({ erro: "email e senha são obrigatórios" });
  }

  // 2. busque o usuário pelo email
  const usuario = await repo.buscarPorEmail(email.trim());

  // 3. compare: await bcrypt.compare(senha, senhaHash)
  const senhaCorreta = await bcrypt.compare(senha, usuario?.senhaHash ?? HASH_FALSO);

  // 4. falhou? → 401 { erro: "Credenciais inválidas" }
  // E-mail inexistente e senha errada dão exatamente a mesma resposta (sem enumeração de usuários).
  if (!usuario || !senhaCorreta) {
    return res.status(401).json({ erro: "Credenciais inválidas" });
  }

  const token = jwt.sign(
    { sub: usuario.id, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  return res.json({ token });
}
