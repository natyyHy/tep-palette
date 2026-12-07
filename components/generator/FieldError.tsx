export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-6 text-12 text-error">
      {message}
    </p>
  );
}
