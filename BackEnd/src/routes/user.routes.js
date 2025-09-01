const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const authentocationMiddlware = require("../middleware/auth.middleware");

router.post("/create", userController.createUser);
router.post("/login", userController.login);
router.get("/profile",authentocationMiddlware.authmiddleware,userController.profile);
router.post("/logout",authentocationMiddlware.authmiddleware,userController.logout);
router.post("/refresh-token", userController.refreshToken);

module.exports = router;