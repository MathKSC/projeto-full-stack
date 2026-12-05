import express from "express";
import cors from "cors";
import usuarioRoutes from "./src/routes/usuario.routes.js";
import authRoutes from "./src/routes/auth.routes.js";
import pool from "./src/database/connection.js";

const app = express();
const PORT = process.env.PORT ?? 3000;

// ---------- middlewares (a ordem importa: de cima para baixo) ----------
// CORS: só a origem do front (nada de origin: "*").
app.use(cors({ origin: process.env.FRONTEND_URL ?? "http://localhost:5173" }));
app.use(express.json({ limit: "100kb" }));

// ---------- rotas ----------
app.get("/aluno", (req, res) => {
  res.status(200).json({
    nome: "Math",
    curso: "ADS",
    matricula: "10022024",
  });
});

app.get("/aluno/:matricula", (req, res) => {
  const { matricula } = req.params;
  res.status(200).json({ matricula });
});

app.use("/usuarios", usuarioRoutes);
app.use("/auth", authRoutes);

// ---------- erros ----------
app.use((req, res) => {
  res.status(404).json({ erro: "Rota não encontrada" });
});

// Handler global: loga o detalhe no servidor e responde mensagem genérica (sem stack trace).
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido" });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ erro: "Corpo da requisição grande demais" });
  }
  console.error(err);
  return res.status(500).json({ erro: "Erro interno do servidor" });
});

// Teste rápido: se o SELECT 1 não lançar erro, o banco está conectado.
try {
  await pool.query("SELECT 1");
  console.log("MySQL conectado");
} catch (err) {
  console.error("Não foi possível conectar ao MySQL:", err.message);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
