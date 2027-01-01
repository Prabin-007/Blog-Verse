const REQUIRED_SETTINGS = ["MONGO_URI", "FRONTEND_URL"];

// Each feature below switches itself off (with a clear message) when its settings are missing
const OPTIONAL_SETTINGS = {
  REDIS_URL: "caching",
  GEMINI_API_KEY: "AI summaries and grammar suggestions",
  GOOGLE_CLIENT_ID: "Google sign-in",
  BREVO_API_KEY: "password reset emails",
  EMAIL_FROM: "password reset emails",
  CLOUDINARY_CLOUD_NAME: "image uploads",
  CLOUDINARY_API_KEY: "image uploads",
  CLOUDINARY_API_SECRET: "image uploads",
};

const isProduction = process.env.NODE_ENV === "production";

const checkSettings = () => {
  const missingRequired = REQUIRED_SETTINGS.filter((name) => !process.env[name]);
  if (missingRequired.length > 0) {
    throw new Error(`Missing settings in .env: ${missingRequired.join(", ")}`);
  }

  for (const [name, feature] of Object.entries(OPTIONAL_SETTINGS)) {
    if (!process.env[name]) console.warn(`${name} is not set, so ${feature} will not work`);
  }

  if (isProduction && !process.env.TRUSTED_PROXY_COUNT) {
    console.warn("TRUSTED_PROXY_COUNT is not set, so all visitors share the same rate limits");
  }
};

module.exports = { OPTIONAL_SETTINGS, checkSettings, isProduction };
