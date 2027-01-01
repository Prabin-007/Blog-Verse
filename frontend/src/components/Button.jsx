import { Link } from "react-router-dom";

const BASE_CLASSES =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-5 py-2 text-center text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const VARIANT_CLASSES = {
  primary: "bg-accent text-on-accent underline-offset-4 hover:underline",
  outline: "border border-field text-ink hover:bg-ink/5",
  quiet: "text-ink hover:bg-ink/5",
  danger: "bg-danger text-page underline-offset-4 hover:underline",
};

export default function Button({
  variant = "primary",
  isBusy = false,
  busyText,
  to,
  type = "button",
  disabled = false,
  className = "",
  children,
  ...otherProps
}) {
  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...otherProps}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} disabled={disabled || isBusy} {...otherProps}>
      {isBusy && busyText ? busyText : children}
    </button>
  );
}
