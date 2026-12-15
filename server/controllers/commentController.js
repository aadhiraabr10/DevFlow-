const sendServerError = require("../utils/serverError");
const Comment = require("../models/Comment");
const logActivity = require("../utils/logActivity");
const Issue = require("../models/Issue");
const Project = require("../models/Project");

// Add Comment
const addComment = async (req, res) => {
    try {
        const { content } = req.body;
        const { issueId } = req.params;

        if (!content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment cannot be empty"
            });
        }

        const issue = await Issue.findById(issueId);

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: "Issue not found"
            });
        }

        const project = await Project.findOne({
            _id: issue.project,
            $or: [
                { owner: req.user._id },
                { members: req.user._id }
            ]
        });

        if (!project) {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const comment = await Comment.create({
            content: content.trim(),
            issue: issueId,
            author: req.user._id
        });

        await logActivity({
            action: "commented on",
            description: `commented on issue "${issue.title}"`,
            user: req.user,
            project: issue.project,
            issue: issue._id
        });

        const populatedComment = await Comment.findById(comment._id)
            .populate("author", "name email");

        res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comment: populatedComment
        });

    } catch (error) {
        return sendServerError(res, error, "Comment server error");
    }
};

// Get Comments
const getComments = async (req, res) => {
    try {
        const { issueId } = req.params;

        const issue = await Issue.findById(issueId);

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: "Issue not found"
            });
        }

        const project = await Project.findOne({
            _id: issue.project,
            $or: [
                { owner: req.user._id },
                { members: req.user._id }
            ]
        });

        if (!project) {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const comments = await Comment.find({ issue: issueId })
            .populate("author", "name email")
            .sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            count: comments.length,
            comments
        });

    } catch (error) {
        return sendServerError(res, error, "Comment server error");
    }
};

module.exports = {
    addComment,
    getComments
};