export function PainelMarca({ titulo }: { titulo: string }) {
  return (
    <aside className="painel-marca" aria-hidden="true">
      <h2>{titulo}</h2>
      <p className="marca">UniAcesso</p>
    </aside>
  );
}
