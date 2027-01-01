const { OAuth2Client } = require("google-auth-library");
const AppError = require("../utils/AppError");

// The same limit as in the sign-up form
const MAX_NAME_LENGTH = 60;

const googleClient = new OAuth2Client();

// Checks that Google really issued this credential, and for this app
const verifyGoogleCredential = async (credential) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new AppError(503, "Google sign-in is not set up. Use your email and password");
  }

  let profile;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    profile = ticket.getPayload();
  } catch (error) {
    console.warn("Google sign-in was refused:", error.message);
    throw new AppError(401, "Google sign-in did not work. Try again");
  }

  if (!profile.email_verified) {
    throw new AppError(401, "Verify your email address with Google first");
  }

  const fullName = profile.name || profile.email.split("@")[0];
  return {
    googleId: profile.sub,
    email: profile.email.toLowerCase(),
    fullName: fullName.slice(0, MAX_NAME_LENGTH),
  };
};

module.exports = { verifyGoogleCredential };
