export function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p id={id} className="mt-6 text-12 text-error">
      {messages[0]}
    </p>
  );
}
