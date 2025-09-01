const express = require("express");
const router = express.Router();
const postController = require("../controllers/post.controller");
const authenticationMiddleware = require("../middleware/auth.middleware");
const upload = require("../middleware/multer.middleware");

router.post("/create-post", authenticationMiddleware.authmiddleware, upload.single("image"), postController.createPost);
router.put("/update-post/:id", authenticationMiddleware.authmiddleware, upload.single("image"), postController.updatePost);
router.delete("/delete-post/:id", authenticationMiddleware.authmiddleware, postController.deletePost);
router.get("/all-post", authenticationMiddleware.authmiddleware, postController.allPost);

module.exports = router;