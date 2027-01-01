import Button from "./Button";

export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null;

  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-danger">
      <p className="min-w-0 break-words">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
