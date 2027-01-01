const { Router } = require("express");
const { requireAuth } = require("../middlewares/authenticate");
const readImageForm = require("../middlewares/upload");
const { validateBody, validateId, validateQuery } = require("../middlewares/validate");
const { pageSchema } = require("../validation/blogSchemas");
const { profileSchema } = require("../validation/userSchemas");
const controller = require("../controllers/userController");

const router = Router();
router.param("id", validateId);

router.get("/me/blogs", requireAuth, controller.getMyBlogs);
router.get("/me/comments", requireAuth, controller.getMyComments);
router.get("/me/liked", requireAuth, controller.getLikedBlogs);
router.get("/me/saved", requireAuth, controller.getSavedBlogs);
router.patch("/me", requireAuth, readImageForm("avatar"), validateBody(profileSchema), controller.updateMyProfile);

router.get("/:id", validateQuery(pageSchema), controller.getAuthor);

module.exports = router;
