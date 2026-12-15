const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addComment,
    getComments
} = require("../controllers/commentController");

router.route("/:issueId")
    .post(protect, addComment)
    .get(protect, getComments);

module.exports = router;