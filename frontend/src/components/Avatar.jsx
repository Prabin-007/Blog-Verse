import { useState } from "react";

const SIZE_CLASSES = {
  small: "size-7 text-xs",
  large: "size-20 text-3xl",
};

export default function Avatar({ name = "", url, size = "small" }) {
  const [brokenUrl, setBrokenUrl] = useState(null);
  const sizeClasses = SIZE_CLASSES[size];

  // The alt text stays empty because the person's name is always next to the picture
  if (url && url !== brokenUrl) {
    return (
      <img
        src={url}
        alt=""
        onError={() => setBrokenUrl(url)}
        className={`shrink-0 rounded-full object-cover ${sizeClasses}`}
      />
    );
  }

  // Array.from keeps letters such as emoji in one piece
  const firstLetter = Array.from(name.trim())[0] ?? "?";
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-field bg-surface font-semibold text-ink ${sizeClasses}`}
    >
      {firstLetter.toUpperCase()}
    </span>
  );
}
