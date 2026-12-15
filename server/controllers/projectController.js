const sendServerError = require("../utils/serverError");
const Project = require("../models/Project");
const logActivity = require("../utils/logActivity");

// Create Project
const createProject = async (req, res) => {
    try {
        const { name, description, deadline } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project name is required"
            });
        }

        const project = await Project.create({
            name,
            description,
            deadline,
            owner: req.user._id,
            members: [req.user._id]
        });

        await logActivity({
            action: "created",
            description: `created project "${project.name}"`,
            user: req.user,
            project
        });

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            project
        });
    } catch (error) {
        return sendServerError(res, error, "Project server error");
    }
};

// Get All Projects
const getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            $or: [
                { owner: req.user._id },
                { members: req.user._id }
            ]
        })
        .populate("owner", "name email")
        .populate("members", "name email")
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: projects.length,
            projects
        });
    } catch (error) {
        return sendServerError(res, error, "Project server error");
    }
};

// Update Project
const updateProject = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const { name, description, status, deadline } = req.body;

        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Project name cannot be empty"
                });
            }
            project.name = name.trim();
        }

        if (description !== undefined) project.description = description;
        if (status !== undefined) project.status = status;
        if (deadline !== undefined) project.deadline = deadline;

        const updatedProject = await project.save();

        await logActivity({
            action: "updated",
            description: `updated project "${updatedProject.name}"`,
            user: req.user,
            project: updatedProject
        });

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            project: updatedProject
        });
    } catch (error) {
        return sendServerError(res, error, "Project server error");
    }
};

// Delete Project
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findOneAndDelete({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const deletedProjectId = project._id;
        const deletedProjectName = project.name;

        await logActivity({
            action: "deleted",
            description: `deleted project "${deletedProjectName}"`,
            user: req.user,
            project: deletedProjectId
        });

        res.status(200).json({
            success: true,
            message: "Project deleted successfully"
        });
    } catch (error) {
        return sendServerError(res, error, "Project server error");
    }
};

module.exports = {
    createProject,
    getProjects,
    updateProject,
    deleteProject
};