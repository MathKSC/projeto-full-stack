import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { CampoTexto } from "../components/CampoTexto";
import { Aviso } from "../components/Aviso";
import { PainelMarca } from "../components/PainelMarca";
import { login } from "../services/api";
import { validarEmail, validarSenha } from "../utils/validacoes";

type Erros = { email?: string; senha?: string };

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState<Erros>({});
  const [tocado, setTocado] = useState({ email: false, senha: false });
  const [enviando, setEnviando] = useState(false);
  const [erroGeral, setErroGeral] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  // mensagem enviada pelo cadastro: navigate("/login", { state: { msg } })
  const msg = (location.state as { msg?: string } | null)?.msg;

  // campo de e-mail abre já focado
  const emailRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const formValido = !validarEmail(email) && !validarSenha(senha);

  function handleEmail(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    setEmail(v);
    setErros((prev) => ({ ...prev, email: validarEmail(v) })); // valida a cada tecla
  }

  function handleSenha(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    setSenha(v);
    setErros((prev) => ({ ...prev, senha: validarSenha(v) }));
  }

  // 1º erro só depois que a pessoa sai do campo (tocado + ao digitar)
  function marcar(campo: "email" | "senha") {
    setTocado((t) => ({ ...t, [campo]: true }));
    setErros((e) => ({
      ...e,
      [campo]: campo === "email" ? validarEmail(email) : validarSenha(senha),
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const novos = { email: validarEmail(email), senha: validarSenha(senha) };
    setErros(novos);
    setTocado({ email: true, senha: true });
    if (novos.email || novos.senha) return;

    setEnviando(true);
    setErroGeral("");
    try {
      const { token } = await login(email.trim(), senha);
      localStorage.setItem("token", token);
      navigate("/usuarios");
    } catch (err) {
      setErroGeral((err as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="pagina-auth">
      <PainelMarca titulo="Bem-vindo de volta." />
      <main className="conteudo-form">
        <form onSubmit={handleSubmit} noValidate className="cartao" aria-labelledby="titulo">
          <h1 id="titulo">Entrar</h1>

          {msg && <Aviso tipo="sucesso" mensagem={msg} />}
          {erroGeral && <Aviso tipo="erro" mensagem={erroGeral} />}

          <CampoTexto
            label="E-mail"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            inputRef={emailRef}
            onChange={handleEmail}
            onBlur={() => marcar("email")}
            erro={tocado.email ? erros.email : undefined}
          />
          <CampoTexto
            label="Senha"
            name="senha"
            type="password"
            autoComplete="current-password"
            value={senha}
            onChange={handleSenha}
            onBlur={() => marcar("senha")}
            erro={tocado.senha ? erros.senha : undefined}
          />

          <button className="botao botao-primario" disabled={!formValido || enviando}>
            {enviando ? "Entrando…" : "Entrar"}
          </button>

          <p className="rodape-form">
            Não tem conta? <Link to="/cadastro">Cadastre-se</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
