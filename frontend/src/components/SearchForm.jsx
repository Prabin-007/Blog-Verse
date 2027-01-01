import { useId, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Icon from "./Icon";

export default function SearchForm({ onSearch }) {
  const navigate = useNavigate();
  const inputId = useId();
  const [searchParams] = useSearchParams();
  const activeSearch = searchParams.get("search") ?? "";

  const [text, setText] = useState(activeSearch);
  const [lastActiveSearch, setLastActiveSearch] = useState(activeSearch);

  // The address can change without this form, for example with the Back button
  if (activeSearch !== lastActiveSearch) {
    setLastActiveSearch(activeSearch);
    setText(activeSearch);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const search = text.trim();
    navigate(search ? `/?search=${encodeURIComponent(search)}` : "/");
    onSearch?.();
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        Search posts
      </label>
      <input
        id={inputId}
        type="search"
        name="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={100}
        placeholder="Search posts"
        className="h-10 w-full min-w-0 rounded-full border border-field bg-page pr-4 pl-11 text-base text-ink placeholder:text-muted md:text-sm"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute top-1 left-1 flex size-8 items-center justify-center rounded-full text-muted hover:text-ink"
      >
        <Icon name="search" className="size-4.5" />
      </button>
    </form>
  );
}
