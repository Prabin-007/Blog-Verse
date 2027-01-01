// The shared frame of the sign-in, sign-up and password pages
export default function AuthPanel({ title, children }) {
  return (
    <section className="mx-auto max-w-md rounded-[14px] border border-line bg-surface p-5 sm:my-8 sm:p-8">
      <h1 className="mb-6 text-2xl font-bold">{title}</h1>
      {children}
    </section>
  );
}
