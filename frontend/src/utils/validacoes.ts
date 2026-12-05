// Funções puras: recebem o valor e devolvem "" (válido) ou a mensagem de erro.

export function validarEmail(valor: string): string {
  const v = valor.trim(); // espaços nas pontas são aceitos (e removidos antes de enviar)
  if (!v) return "Informe o e-mail";
  const formato = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!formato.test(v)) return "Digite um e-mail válido";
  return "";
}

export function validarSenha(valor: string): string {
  if (!valor) return "Informe a senha";
  if (valor.length < 8) return "Mínimo de 8 caracteres";
  return "";
}

// Cadastro: 8+ caracteres, 1 maiúscula e 1 número.
export function validarSenhaForte(valor: string): string {
  if (!valor) return "Informe a senha";
  if (valor.length < 8 || !/[A-Z]/.test(valor) || !/\d/.test(valor)) {
    return "Use 8+ caracteres, 1 maiúscula e 1 número";
  }
  return "";
}

const LETRAS = "[A-Za-zÀ-ÖØ-öø-ÿ]{2,}";
const nomeOk = new RegExp(`^${LETRAS}(\\s+${LETRAS})+$`);

export function validarNome(v: string): string {
  if (!v.trim()) return "Informe o nome";
  return nomeOk.test(v.trim()) ? "" : "Informe nome e sobrenome";
}

export function cpfValido(cpf: string): boolean {
  const d = cpf.replace(/\D/g, "");
  if (d.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(d)) return false; // 111.111.111-11 passaria na conta, mas não existe

  const digito = (qtd: number) => {
    let soma = 0;
    for (let i = 0; i < qtd; i++) {
      soma += Number(d[i]) * (qtd + 1 - i);
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  return digito(9) === Number(d[9]) && digito(10) === Number(d[10]);
}

export function validarCpf(v: string): string {
  return cpfValido(v) ? "" : "CPF inválido";
}

// Formata enquanto digita: 000.000.000-00
export function mascaraCpf(valor: string): string {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  return d
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export const somenteDigitos = (v: string) => v.replace(/\D/g, "");
