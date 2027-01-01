const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const createLimiter = ({ windowMs, limit, message, ...options }) =>
  rateLimit({
    windowMs,
    limit,
    message: { error: message },
    standardHeaders: true,
    legacyHeaders: false,
    ...options,
  });

const getEmailKey = (req) => `email:${req.body.email}`;
const getUserKey = (req) => `user:${req.user._id}`;
const getIpKey = (req) => ipKeyGenerator(req.ip);

const TOO_MANY_ATTEMPTS = "Too many failed attempts. Wait 15 minutes and try again";

const signinLimiterByEmail = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: getEmailKey,
  message: TOO_MANY_ATTEMPTS,
});

// Stops one visitor from trying a common password on many different emails
const signinLimiterByIp = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 50,
  skipSuccessfulRequests: true,
  keyGenerator: getIpKey,
  message: TOO_MANY_ATTEMPTS,
});

const signupLimiter = createLimiter({
  windowMs: HOUR,
  limit: 10,
  keyGenerator: getIpKey,
  message: "Too many accounts created from here. Try again in an hour",
});

const passwordResetLimiter = createLimiter({
  windowMs: HOUR,
  limit: 3,
  keyGenerator: getEmailKey,
  message: "Too many reset requests for this email. Try again in an hour",
});

// Stops one visitor from using up the daily email allowance with many addresses
const passwordResetLimiterByIp = createLimiter({
  windowMs: HOUR,
  limit: 20,
  keyGenerator: getIpKey,
  message: "Too many reset requests from here. Try again in an hour",
});

const aiLimiter = createLimiter({
  windowMs: HOUR,
  limit: 10,
  keyGenerator: getUserKey,
  message: "You have used all 10 AI requests for this hour. Try again later",
});

module.exports = {
  signinLimiterByEmail,
  signinLimiterByIp,
  signupLimiter,
  passwordResetLimiter,
  passwordResetLimiterByIp,
  aiLimiter,
};
