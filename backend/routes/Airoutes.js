const { Router } = require("express");
const { requireAuth } = require("../middlewares/authenticate");
const { aiLimiter } = require("../middlewares/rateLimiters");
const { validateBody, validateId } = require("../middlewares/validate");
const { grammarSchema } = require("../validation/blogSchemas");
const { summarizeBlog, suggestGrammar } = require("../controllers/aiController");

const router = Router();
router.param("id", validateId);

router.post("/summary/:id", requireAuth, aiLimiter, summarizeBlog);
router.post("/grammar", requireAuth, validateBody(grammarSchema), aiLimiter, suggestGrammar);

module.exports = router;
