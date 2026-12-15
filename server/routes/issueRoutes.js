const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createIssue,
    getIssues,
    updateIssue,
    deleteIssue
} = require("../controllers/issueController");

router.route("/")
    .post(protect, createIssue)
    .get(protect, getIssues);

router.route("/:id")
    .put(protect, updateIssue)
    .delete(protect, deleteIssue);

module.exports = router;