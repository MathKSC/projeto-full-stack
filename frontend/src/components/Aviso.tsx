interface AvisoProps {
  tipo: "erro" | "sucesso";
  mensagem: string;
}

// A cor muda conforme o tipo; o texto (e o ícone via CSS) garantem que não dependa só da cor.
export function Aviso({ tipo, mensagem }: AvisoProps) {
  return (
    <div
      className={`aviso aviso-${tipo}`}
      role={tipo === "erro" ? "alert" : "status"}
    >
      {mensagem}
    </div>
  );
}
