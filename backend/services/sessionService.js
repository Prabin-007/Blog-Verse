const Session = require("../models/Session");
const { isProduction } = require("../config/env");
const { createRandomToken, hashToken } = require("../utils/randomToken");

const COOKIE_NAME = "session";
const SESSION_LENGTH_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  // "lax" stops other websites from sending requests as the signed-in user
  sameSite: "lax",
  // Local development uses http, where secure cookies do not work in every browser
  secure: isProduction,
};

const startSession = async (res, userId) => {
  const token = createRandomToken();
  await Session.create({
    tokenHash: hashToken(token),
    user: userId,
    expiresAt: new Date(Date.now() + SESSION_LENGTH_MS),
  });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SESSION_LENGTH_MS });
};

const findSessionUser = async (token) => {
  if (typeof token !== "string") return null;

  const session = await Session.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  }).populate("user");

  return session ? session.user : null;
};

const endSession = async (req, res) => {
  const token = req.cookies[COOKIE_NAME];
  if (typeof token === "string") await Session.deleteOne({ tokenHash: hashToken(token) });
  res.clearCookie(COOKIE_NAME, cookieOptions);
};

const endAllSessions = async (userId) => {
  await Session.deleteMany({ user: userId });
};

module.exports = { COOKIE_NAME, startSession, findSessionUser, endSession, endAllSessions };
