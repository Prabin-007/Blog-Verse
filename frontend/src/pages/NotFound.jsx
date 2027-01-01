import Button from "../components/Button";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function NotFound() {
  useDocumentTitle("Page not found");

  return (
    <section className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-3 mb-6 text-muted">
        The address may be wrong, or the page may have been removed.
      </p>
      <Button to="/">Go to the home page</Button>
    </section>
  );
}
