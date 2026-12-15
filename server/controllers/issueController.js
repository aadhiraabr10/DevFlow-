const sendServerError = require("../utils/serverError");
const Issue = require("../models/Issue");
const logActivity = require("../utils/logActivity");
const Project = require("../models/Project");

// Create Issue
const createIssue = async (req, res) => {
    try {
        const {
            title,
            description,
            priority,
            project,
            assignedTo
        } = req.body;

        if (!title || !title.trim() || !project) {
            return res.status(400).json({
                success: false,
                message: "Title and project are required"
            });
        }

        const projectExists = await Project.findOne({
            _id: project,
            $or: [
                { owner: req.user._id },
                { members: req.user._id }
            ]
        });

        if (!projectExists) {
            return res.status(404).json({
                success: false,
                message: "Project not found or access denied"
            });
        }

        const issue = await Issue.create({
            title: title.trim(),
            description,
            priority,
            project,
            assignedTo: assignedTo || undefined,
            createdBy: req.user._id
        });

        await logActivity({
            action: "created",
            description: `created issue "${issue.title}"`,
            user: req.user,
            project: issue.project,
            issue
        });

        res.status(201).json({
            success: true,
            message: "Issue created successfully",
            issue
        });
    } catch (error) {
        return sendServerError(res, error, "Issue server error");
    }
};

// Get All Issues
const getIssues = async (req, res) => {
    try {
        const { status, priority, project } = req.query;

        const projectFilter = {
            $or: [
                { owner: req.user._id },
                { members: req.user._id }
            ]
        };

        const userProjects = await Project.find(projectFilter).select("_id");
        const projectIds = userProjects.map(item => item._id);

        const filter = {
            project: { $in: projectIds }
        };

        if (status) filter.status = status;
        if (priority) filter.priority = priority;
        if (project) {
            filter.project = projectIds.find(
                id => id.toString() === project
            );

            if (!filter.project) {
                return res.status(200).json({
                    success: true,
                    count: 0,
                    issues: []
                });
            }
        }

        const issues = await Issue.find(filter)
            .populate("project", "name")
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: issues.length,
            issues
        });
    } catch (error) {
        return sendServerError(res, error, "Issue server error");
    }
};

// Update Issue
const updateIssue = async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id);

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: "Issue not found"
            });
        }

        const projectExists = await Project.findOne({
            _id: issue.project,
            $or: [
                { owner: req.user._id },
                { members: req.user._id }
            ]
        });

        if (!projectExists) {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const { title, description, status, priority, assignedTo } = req.body;

        if (title !== undefined) {
            if (!title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Issue title cannot be empty"
                });
            }
            issue.title = title.trim();
        }

        const previousStatus = issue.status;

        if (description !== undefined) issue.description = description;
        if (status !== undefined) issue.status = status;
        if (priority !== undefined) issue.priority = priority;
        if (assignedTo !== undefined) {
            issue.assignedTo = assignedTo || null;
        }

        const updatedIssue = await issue.save();

        if (status !== undefined && status !== previousStatus) {
            await logActivity({
                action: "changed status",
                description: `changed issue "${updatedIssue.title}" status from "${previousStatus}" to "${updatedIssue.status}"`,
                user: req.user,
                project: updatedIssue.project,
                issue: updatedIssue
            });
        } else {
            await logActivity({
                action: "updated",
                description: `updated issue "${updatedIssue.title}"`,
                user: req.user,
                project: updatedIssue.project,
                issue: updatedIssue
            });
        }

        res.status(200).json({
            success: true,
            message: "Issue updated successfully",
            issue: updatedIssue
        });
    } catch (error) {
        return sendServerError(res, error, "Issue server error");
    }
};

// Delete Issue
const deleteIssue = async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id);

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: "Issue not found"
            });
        }

        const projectExists = await Project.findOne({
            _id: issue.project,
            $or: [
                { owner: req.user._id },
                { members: req.user._id }
            ]
        });

        if (!projectExists) {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const deletedIssueId = issue._id;
        const deletedIssueTitle = issue.title;
        const deletedIssueProjectId = issue.project;

        await issue.deleteOne();

        await logActivity({
            action: "deleted",
            description: `deleted issue "${deletedIssueTitle}"`,
            user: req.user,
            project: deletedIssueProjectId,
            issue: deletedIssueId
        });

        res.status(200).json({
            success: true,
            message: "Issue deleted successfully"
        });
    } catch (error) {
        return sendServerError(res, error, "Issue server error");
    }
};

module.exports = {
    createIssue,
    getIssues,
    updateIssue,
    deleteIssue
};