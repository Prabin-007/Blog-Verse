// The smallest contrast that keeps normal text readable (WCAG AA)
const MIN_CONTRAST = 4.5;
const STEP = 0.05;
const DARK_SHADE_AMOUNT = 0.78;

// `background` is the theme's hardest background for accent text: the page in the
// light theme, raised surfaces in the dark one. Keep these the same as in index.css.
const THEMES = {
  light: { ink: "#171717", page: "#F5F5F5", background: "#F5F5F5", mixWith: "#000000" },
  dark: { ink: "#F2F2F2", page: "#121212", background: "#1C1C1C", mixWith: "#FFFFFF" },
};

function isHexColour(value) {
  return /^#[0-9a-f]{6}$/i.test(value ?? "");
}

function hexToRgb(hexColour) {
  return {
    red: parseInt(hexColour.slice(1, 3), 16),
    green: parseInt(hexColour.slice(3, 5), 16),
    blue: parseInt(hexColour.slice(5, 7), 16),
  };
}

function channelToHex(channel) {
  return Math.round(channel).toString(16).padStart(2, "0");
}

// amount 0 gives the first colour, amount 1 gives the second
function mixColours(firstHex, secondHex, amount) {
  const first = hexToRgb(firstHex);
  const second = hexToRgb(secondHex);

  const red = first.red + (second.red - first.red) * amount;
  const green = first.green + (second.green - first.green) * amount;
  const blue = first.blue + (second.blue - first.blue) * amount;

  return `#${channelToHex(red)}${channelToHex(green)}${channelToHex(blue)}`;
}

function getLinearChannel(channel) {
  const value = channel / 255;
  if (value <= 0.04045) return value / 12.92;
  return ((value + 0.055) / 1.055) ** 2.4;
}

// How bright a colour looks to people, from 0 (black) to 1 (white)
function getLuminance(hexColour) {
  const { red, green, blue } = hexToRgb(hexColour);
  return (
    0.2126 * getLinearChannel(red) +
    0.7152 * getLinearChannel(green) +
    0.0722 * getLinearChannel(blue)
  );
}

export function getContrast(firstHex, secondHex) {
  const first = getLuminance(firstHex);
  const second = getLuminance(secondHex);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

// Darkens (light theme) or lightens (dark theme) a photo's colour until it is readable as text.
// Text in the page colour is then readable on top of it too.
export function getReadableAccent(hexColour, theme) {
  const { ink, page, background, mixWith } = THEMES[theme];
  if (!isHexColour(hexColour)) return { accent: ink, onAccent: page };

  let accent = hexColour;
  let amount = 0;
  while (getContrast(accent, background) < MIN_CONTRAST && amount < 1) {
    amount += STEP;
    accent = mixColours(hexColour, mixWith, Math.min(amount, 1));
  }
  return { accent, onAccent: page };
}

// With this much black, even pure white becomes dark enough for light text
export function getDarkShade(hexColour) {
  if (!isHexColour(hexColour)) return "#1F1F1F";
  return mixColours(hexColour, "#000000", DARK_SHADE_AMOUNT);
}
