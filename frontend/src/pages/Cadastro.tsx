import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { CampoTexto } from "../components/CampoTexto";
import { Aviso } from "../components/Aviso";
import { PainelMarca } from "../components/PainelMarca";
import { cadastrar } from "../services/api";
import type { Campo } from "../types";
import {
  cpfValido,
  mascaraCpf,
  somenteDigitos,
  validarEmail,
  validarNome,
  validarSenhaForte,
} from "../utils/validacoes";

const vazio = { nome: "", email: "", senha: "", cpf: "" };
const nenhumTocado = { nome: false, email: false, senha: false, cpf: false };

const regras: Record<Campo, (v: string) => string> = {
  nome: validarNome,
  email: validarEmail,
  senha: validarSenhaForte,
  cpf: (v) => (cpfValido(v) ? "" : "CPF inválido"),
};

const campos: Campo[] = ["nome", "email", "cpf", "senha"];

export default function Cadastro() {
  const [form, setForm] = useState(vazio);
  const [erros, setErros] = useState<Partial<Record<Campo, string>>>({});
  const [tocado, setTocado] = useState(nenhumTocado);
  const [enviando, setEnviando] = useState(false);
  const [erroGeral, setErroGeral] = useState("");
  const navigate = useNavigate();

  const formValido = campos.every((c) => !regras[c](form[c]));

  // Um handleChange para todos os campos, usando o atributo name do input.
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const name = e.target.name as Campo;
    const value = name === "cpf" ? mascaraCpf(e.target.value) : e.target.value;
    setForm((f) => ({ ...f, [name]: value }));
    setErros((er) => ({ ...er, [name]: regras[name](value) })); // o erro some sozinho ao corrigir
  }

  function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
    const name = e.target.name as Campo;
    setTocado((t) => ({ ...t, [name]: true }));
    setErros((er) => ({ ...er, [name]: regras[name](form[name]) }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const novos: Partial<Record<Campo, string>> = {};
    for (const c of campos) novos[c] = regras[c](form[c]);
    setErros(novos);
    setTocado({ nome: true, email: true, senha: true, cpf: true });
    if (campos.some((c) => novos[c])) return;

    setEnviando(true);
    setErroGeral("");
    try {
      await cadastrar({
        nome: form.nome.trim(),
        email: form.email.trim(),
        senha: form.senha,
        cpf: somenteDigitos(form.cpf), // a máscara é só visual: o back-end recebe só dígitos
      });
      navigate("/login", {
        state: { msg: "Cadastro realizado com sucesso! Entre com seu e-mail e senha." },
      });
    } catch (err) {
      setErroGeral((err as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  const erroDe = (c: Campo) => (tocado[c] ? erros[c] : undefined);

  return (
    <div className="pagina-auth">
      <PainelMarca titulo="Crie sua conta." />
      <main className="conteudo-form">
        <form onSubmit={handleSubmit} noValidate className="cartao cartao-largo" aria-labelledby="titulo">
          <h1 id="titulo">Criar conta</h1>

          {erroGeral && <Aviso tipo="erro" mensagem={erroGeral} />}

          <div className="grade-2">
            <CampoTexto
              label="Nome completo"
              name="nome"
              autoComplete="name"
              value={form.nome}
              onChange={handleChange}
              onBlur={handleBlur}
              erro={erroDe("nome")}
            />
            <CampoTexto
              label="E-mail"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              erro={erroDe("email")}
            />
            <CampoTexto
              label="CPF"
              name="cpf"
              inputMode="numeric"
              maxLength={14}
              value={form.cpf}
              onChange={handleChange}
              onBlur={handleBlur}
              erro={erroDe("cpf")}
            />
            <CampoTexto
              label="Senha"
              name="senha"
              type="password"
              autoComplete="new-password"
              value={form.senha}
              onChange={handleChange}
              onBlur={handleBlur}
              erro={erroDe("senha")}
            />
          </div>

          <button className="botao botao-primario" disabled={!formValido || enviando}>
            {enviando ? "Cadastrando…" : "Cadastrar"}
          </button>

          <p className="rodape-form">
            Já tem conta? <Link to="/login">Entrar</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
