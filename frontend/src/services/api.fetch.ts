// Forma 1: fetch, nativo do navegador. Nada para instalar.
// A pegadinha: fetch só rejeita a Promise em erro de rede. Um 401 ou 409 chega como
// "sucesso"! Por isso o wrapper abaixo SEMPRE confere res.ok.
import type { NovoUsuario, Usuario } from "../types";

const API = import.meta.env.VITE_API_URL;
const ERRO_REDE = "Não foi possível conectar ao servidor. Tente novamente em instantes.";

interface Opcoes {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  signal?: AbortSignal; // cancelamento (ex.: componente saiu da tela)
  autenticado?: boolean; // manda o Bearer token
}

export function sair() {
  localStorage.removeItem("token");
}

async function requisitar<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  const { method = "GET", body, signal, autenticado = false } = opcoes;

  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = localStorage.getItem("token");
  if (autenticado && token) headers.Authorization = `Bearer ${token}`;

  const timeout = AbortSignal.timeout(8000);
  let res: Response;
  try {
    res = await fetch(`${API}${caminho}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch (err) {
    if (signal?.aborted) throw err; // cancelado de propósito: mantém o AbortError
    throw new Error(ERRO_REDE); // servidor desligado, sem internet ou timeout
  }

  const dados = await res.json().catch(() => null); // 204 e 401 podem vir sem JSON

  if (!res.ok) {
    if (res.status === 401 && autenticado) {
      // token expirado ou inválido: faz o mesmo que o botão Sair
      sair();
      window.location.assign("/login");
      throw new Error("Sessão expirada. Entre novamente.");
    }
    throw new Error(dados?.erro ?? "Algo deu errado. Tente novamente.");
  }
  return dados as T;
}

export function login(email: string, senha: string) {
  return requisitar<{ token: string }>("/auth/login", {
    method: "POST",
    body: { email, senha },
  });
}

export function cadastrar(dados: NovoUsuario) {
  return requisitar<Usuario>("/usuarios", { method: "POST", body: dados });
}

export function listarUsuarios(signal?: AbortSignal) {
  return requisitar<Usuario[]>("/usuarios", { signal, autenticado: true });
}
