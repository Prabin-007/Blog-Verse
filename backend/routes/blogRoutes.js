const { Router } = require("express");
const { requireAuth } = require("../middlewares/authenticate");
const readImageForm = require("../middlewares/upload");
const { validateBody, validateId, validateQuery } = require("../middlewares/validate");
const { blogSchema, editBlogSchema, blogListSchema } = require("../validation/blogSchemas");
const controller = require("../controllers/blogController");

const router = Router();
router.param("id", validateId);

const readForm = readImageForm("coverImage");

router.get("/", validateQuery(blogListSchema), controller.getBlogs);
router.get("/tags", controller.getTags);
router.get("/:id", controller.getBlogById);
router.get("/:id/related", controller.getRelated);

router.post("/", requireAuth, readForm, validateBody(blogSchema), controller.createBlog);
router.put("/:id", requireAuth, readForm, validateBody(editBlogSchema), controller.updateBlog);
router.delete("/:id", requireAuth, controller.deleteBlog);

router.put("/:id/like", requireAuth, controller.likeBlog);
router.delete("/:id/like", requireAuth, controller.unlikeBlog);
router.put("/:id/bookmark", requireAuth, controller.saveBlog);
router.delete("/:id/bookmark", requireAuth, controller.unsaveBlog);

module.exports = router;
