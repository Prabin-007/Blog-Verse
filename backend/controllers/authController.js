const User = require("../models/User");
const AppError = require("../utils/AppError");
const { createRandomToken, hashToken } = require("../utils/randomToken");
const { hashPassword, isPasswordCorrect } = require("../services/passwordService");
const { startSession, endSession, endAllSessions } = require("../services/sessionService");
const googleService = require("../services/googleService");
const emailService = require("../services/emailService");

const RESET_LINK_LENGTH_MS = 30 * 60 * 1000;

// The only user fields the browser receives about the signed-in user
const toAccount = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  bio: user.bio,
  avatar: user.avatar,
  role: user.role,
});

const signup = async (req, res) => {
  const { fullName, email, password } = req.body;

  const emailIsTaken = await User.exists({ email });
  if (emailIsTaken) throw new AppError(409, "An account with this email already exists. Sign in instead");

  const user = await User.create({ fullName, email, passwordHash: await hashPassword(password) });
  await startSession(res, user._id);
  res.status(201).json({ user: toAccount(user) });
};

const signin = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+passwordHash");

  const passwordIsCorrect = await isPasswordCorrect(password, user?.passwordHash);
  // One message for both cases, so nobody can find out which emails have accounts
  if (!passwordIsCorrect) throw new AppError(401, "Email or password is incorrect");

  await startSession(res, user._id);
  res.json({ user: toAccount(user) });
};

const linkGoogleToExistingAccount = async (user, googleId) => {
  // Someone else may have signed up with this email before its real owner did.
  // Removing the old password and sessions makes sure only the owner gets in.
  const mayBelongToSomeoneElse = !user.emailVerified;
  if (mayBelongToSomeoneElse) user.passwordHash = undefined;

  user.googleId = googleId;
  user.emailVerified = true;
  await user.save();

  // Last, so the old password cannot start a new session in between
  if (mayBelongToSomeoneElse) await endAllSessions(user._id);
};

const signinWithGoogle = async (req, res) => {
  const { googleId, email, fullName } = await googleService.verifyGoogleCredential(req.body.credential);

  let user = await User.findOne({ googleId });
  if (!user) {
    user = await User.findOne({ email }).select("+passwordHash +emailVerified +googleId");
    if (user) {
      await linkGoogleToExistingAccount(user, googleId);
    } else {
      user = await User.create({ fullName, email, googleId, emailVerified: true });
    }
  }

  await startSession(res, user._id);
  res.json({ user: toAccount(user) });
};

const logout = async (req, res) => {
  await endSession(req, res);
  res.json({ message: "Signed out" });
};

// Signed-out visitors get `user: null`, because being signed out is not an error
const me = (req, res) => {
  res.json({ user: req.user ? toAccount(req.user) : null });
};

const createResetLink = (token) => {
  // FRONTEND_URL works with or without a slash at the end
  const frontendUrl = process.env.FRONTEND_URL.replace(/\/$/, "");
  return `${frontendUrl}/reset-password?token=${token}`;
};

const forgotPassword = async (req, res) => {
  // Checked before looking for the account, so the answer is the same for every email
  if (!emailService.isSetUp()) throw new AppError(503, "Password reset emails are not set up yet");

  const token = createRandomToken();
  const user = await User.findOneAndUpdate(
    { email: req.body.email },
    { resetTokenHash: hashToken(token), resetTokenExpiresAt: new Date(Date.now() + RESET_LINK_LENGTH_MS) }
  );

  if (user) {
    // Not awaited: waiting only for real accounts would reveal which emails are registered
    emailService
      .sendPasswordResetEmail(user.email, createResetLink(token))
      .catch((error) => console.error("Reset email was not sent:", error.message));
  }

  res.json({ message: "If that email has an account, a reset link is on its way" });
};

const resetPassword = async (req, res) => {
  const { token, password } = req.body;
  const passwordHash = await hashPassword(password);

  // Finding and clearing the token in one step means a link can never be used twice
  const user = await User.findOneAndUpdate(
    { resetTokenHash: hashToken(token), resetTokenExpiresAt: { $gt: new Date() } },
    {
      // Opening the link proves that the user owns this email address
      $set: { passwordHash, emailVerified: true },
      $unset: { resetTokenHash: 1, resetTokenExpiresAt: 1 },
    }
  );
  if (!user) throw new AppError(400, "This reset link has expired or was already used. Ask for a new one");

  await endAllSessions(user._id);
  res.json({ message: "Password changed. Sign in with your new password" });
};

module.exports = { signup, signin, signinWithGoogle, logout, me, forgotPassword, resetPassword };
