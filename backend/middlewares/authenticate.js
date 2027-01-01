const AppError = require("../utils/AppError");
const { COOKIE_NAME, findSessionUser } = require("../services/sessionService");

// Runs on every request and sets req.user when the visitor is signed in
const attachUser = async (req, res, next) => {
  const token = req.cookies[COOKIE_NAME];
  if (token) req.user = await findSessionUser(token);
  next();
};

// Add this to routes that need a signed-in user
const requireAuth = (req, res, next) => {
  if (!req.user) throw new AppError(401, "Sign in to continue");
  next();
};

module.exports = { attachUser, requireAuth };
