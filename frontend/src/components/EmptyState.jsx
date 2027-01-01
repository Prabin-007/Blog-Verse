export default function EmptyState({ title, children }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[14px] border border-line px-6 py-14 text-center">
      <h2 className="max-w-full text-lg font-semibold break-words">{title}</h2>
      {children}
    </div>
  );
}
