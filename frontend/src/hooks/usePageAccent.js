import { useEffect } from "react";
import { useTheme } from "../context/useTheme";
import { getReadableAccent } from "../utils/colour";

export function usePageAccent(hexColour) {
  const { theme } = useTheme();

  useEffect(() => {
    if (!hexColour) return;

    const { accent, onAccent } = getReadableAccent(hexColour, theme);
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--color-accent", accent);
    rootStyle.setProperty("--color-on-accent", onAccent);

    return () => {
      rootStyle.removeProperty("--color-accent");
      rootStyle.removeProperty("--color-on-accent");
    };
  }, [hexColour, theme]);
}
