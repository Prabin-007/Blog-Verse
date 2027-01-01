const { Router } = require("express");
const { requireAuth, requireAdmin } = require("../middlewares/authenticate");
const { getProxyCount } = require("../controllers/adminController");

const router = Router();

// Every route in this file is for admins only
router.use(requireAuth, requireAdmin);

router.get("/proxy-count", getProxyCount);

module.exports = router;
