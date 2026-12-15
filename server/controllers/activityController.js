const sendServerError = require("../utils/serverError");
const Activity = require("../models/Activity");
const Project = require("../models/Project");

// Get Project Activities
const getActivities = async (req, res) => {
    try {
        const { projectId } = req.params;

        const project = await Project.findOne({
            _id: projectId,
            $or: [
                { owner: req.user._id },
                { members: req.user._id }
            ]
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found or access denied"
            });
        }

        const activities = await Activity.find({
            project: projectId
        })
            .populate("user", "name email")
            .populate("issue", "title")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: activities.length,
            activities
        });

    } catch (error) {
        return sendServerError(res, error, "Activity server error");
    }
};

module.exports = { getActivities };