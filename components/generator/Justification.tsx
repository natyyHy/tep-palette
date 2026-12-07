// "Por quê?" do bloco (RF11): junta a justificativa de cada item, como no print.
// showLabels=false esconde o nome do item (ex.: termos de busca de imagem, que estão em inglês).
export function Justification({
  items,
  showLabels = true,
}: {
  items: Array<{ label: string; text: string }>;
  showLabels?: boolean;
}) {
  if (!items.length) return null;
  return (
    <p className="mt-25 text-15 text-neutral">
      <strong className="font-bold">Por quê?:</strong>{" "}
      {items.map((item, i) => (
        <span key={i}>
          {showLabels && items.length > 1 && (
            <span className="font-medium text-white">{item.label}: </span>
          )}
          {item.text}{" "}
        </span>
      ))}
    </p>
  );
}
