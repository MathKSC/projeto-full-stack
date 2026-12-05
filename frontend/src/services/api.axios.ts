// Forma 2: axios. Mesmas funções e mesmas assinaturas do api.fetch.ts.
// Para usar esta versão, troque o export em services/api.ts.
import axios from "axios";
import type { NovoUsuario, Usuario } from "../types";

const ERRO_REDE = "Não foi possível conectar ao servidor. Tente novamente em instantes.";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 8000,
});

// roda antes de TODA requisição
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function sair() {
  localStorage.removeItem("token");
}

// Traduz os erros do axios (o do back-end fica em err.response.data) para Error com mensagem amigável.
function traduzir(err: unknown): never {
  if (axios.isCancel(err)) throw new DOMException("Cancelado", "AbortError");
  if (axios.isAxiosError(err)) {
    if (!err.response) throw new Error(ERRO_REDE);
    throw new Error(err.response.data?.erro ?? "Algo deu errado. Tente novamente.");
  }
  throw err;
}

export async function login(email: string, senha: string) {
  try {
    const { data } = await api.post("/auth/login", { email, senha });
    return data as { token: string };
  } catch (err) {
    return traduzir(err);
  }
}

export async function cadastrar(dados: NovoUsuario) {
  try {
    const { data } = await api.post("/usuarios", dados);
    return data as Usuario;
  } catch (err) {
    return traduzir(err);
  }
}

export async function listarUsuarios(signal?: AbortSignal) {
  try {
    const { data } = await api.get("/usuarios", { signal });
    return data as Usuario[];
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 401) {
      sair();
      window.location.assign("/login");
      throw new Error("Sessão expirada. Entre novamente.");
    }
    return traduzir(err);
  }
}
