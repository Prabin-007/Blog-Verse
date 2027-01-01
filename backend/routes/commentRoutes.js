const { Router } = require("express");
const { requireAuth } = require("../middlewares/authenticate");
const { validateBody, validateId } = require("../middlewares/validate");
const { commentSchema } = require("../validation/blogSchemas");
const { addComment, deleteComment } = require("../controllers/commentController");

const router = Router();
router.param("id", validateId);
router.param("blogId", validateId);

router.post("/:blogId", requireAuth, validateBody(commentSchema), addComment);
router.delete("/:id", requireAuth, deleteComment);

module.exports = router;
