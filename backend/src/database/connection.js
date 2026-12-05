import mysql from "mysql2/promise";

// Um pool para a API toda: reaproveita conexões abertas em vez de abrir uma por requisição.
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
  // O MySQL recente usa caching_sha2_password; no 1º login por TCP sem TLS o driver recusa buscar a chave
  // pública do servidor. Em DESENVOLVIMENTO (banco no seu PC/Docker) liberamos via .env; em produção use TLS.
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY === "true",
});

export default pool;
