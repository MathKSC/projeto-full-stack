-- database/init.sql
-- Roda sozinho na PRIMEIRA vez que o container sobe (volume vazio).
-- Mudou este arquivo? docker compose down -v e suba de novo.

CREATE DATABASE IF NOT EXISTS fullstack_db;
USE fullstack_db;

CREATE TABLE IF NOT EXISTS usuarios (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nome       VARCHAR(120) NOT NULL,
  email      VARCHAR(160) NOT NULL UNIQUE,
  senha_hash CHAR(60)     NOT NULL,
  cpf        CHAR(11)     NOT NULL UNIQUE,
  criado_em  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- A API NÃO usa o root: princípio do menor privilégio.
-- Troque a senha abaixo (e a DB_PASSWORD do backend/.env) antes de qualquer uso fora do seu computador.
CREATE USER IF NOT EXISTS 'app'@'%' IDENTIFIED BY 'app_senha_dev_123';
GRANT SELECT, INSERT, UPDATE, DELETE ON fullstack_db.* TO 'app'@'%';
