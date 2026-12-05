interface CampoTextoProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  erro?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  maxLength?: number;
  inputRef?: React.Ref<HTMLInputElement>;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
}

// Rótulo + input + mensagem de erro, juntos: serve para todos os campos das duas telas.
export function CampoTexto({
  label,
  name,
  type = "text",
  value,
  erro,
  inputMode,
  autoComplete,
  maxLength,
  inputRef,
  onChange,
  onBlur,
}: CampoTextoProps) {
  return (
    <div className="campo">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        inputMode={inputMode}
        autoComplete={autoComplete}
        maxLength={maxLength}
        ref={inputRef}
        onChange={onChange}
        onBlur={onBlur}
        className={erro ? "input input-erro" : "input"}
        aria-invalid={!!erro}
        aria-describedby={`${name}-erro`}
      />
      {erro && (
        <p id={`${name}-erro`} className="msg-erro">
          {erro}
        </p>
      )}
    </div>
  );
}
