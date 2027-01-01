const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

const isSetUp = () => Boolean(process.env.BREVO_API_KEY && process.env.EMAIL_FROM);

// Uses Brevo's web API because Render's free plan blocks the usual email ports
const sendPasswordResetEmail = async (email, resetLink) => {
  const response = await fetch(BREVO_URL, {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      sender: { name: "Blog Verse", email: process.env.EMAIL_FROM },
      to: [{ email }],
      subject: "Reset your Blog Verse password",
      textContent: [
        "Someone asked to reset the password for your Blog Verse account.",
        `Choose a new password here: ${resetLink}`,
        "The link works once and expires in 30 minutes.",
        "If this was not you, ignore this email. Your password stays the same.",
      ].join("\n\n"),
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) throw new Error(`Brevo answered with status ${response.status}`);
};

module.exports = { isSetUp, sendPasswordResetEmail };
