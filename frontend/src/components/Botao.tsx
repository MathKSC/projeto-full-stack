interface BotaoProps {
  texto?: string;
  desabilitado?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  children?: React.ReactNode;
  variante?: "primario" | "secundario";
}

// props: o pai envia; o filho só lê. O que fica entre as tags chega em `children`.
export function Botao({
  texto,
  desabilitado = false,
  type = "submit",
  onClick,
  children,
  variante = "primario",
}: BotaoProps) {
  return (
    <button
      type={type}
      className={`botao botao-${variante}`}
      disabled={desabilitado}
      onClick={onClick}
    >
      {children ?? texto}
    </button>
  );
}
