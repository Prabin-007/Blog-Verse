const { Router } = require("express");
const { validateBody } = require("../middlewares/validate");
const schemas = require("../validation/authSchemas");
const limiters = require("../middlewares/rateLimiters");
const controller = require("../controllers/authController");

const router = Router();

// The form is checked first, so typing mistakes do not use up the sign-up limit
router.post("/signup", validateBody(schemas.signupSchema), limiters.signupLimiter, controller.signup);
router.post(
  "/signin",
  limiters.signinLimiterByIp,
  validateBody(schemas.signinSchema),
  limiters.signinLimiterByEmail,
  controller.signin
);
router.post("/google", limiters.signinLimiterByIp, validateBody(schemas.googleSchema), controller.signinWithGoogle);
router.post("/logout", controller.logout);
router.get("/me", controller.me);
router.post(
  "/forgot-password",
  limiters.passwordResetLimiterByIp,
  validateBody(schemas.forgotPasswordSchema),
  limiters.passwordResetLimiter,
  controller.forgotPassword
);
router.post(
  "/reset-password",
  limiters.signinLimiterByIp,
  validateBody(schemas.resetPasswordSchema),
  controller.resetPassword
);

module.exports = router;
