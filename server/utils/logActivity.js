const Activity = require("../models/Activity");

// Guard against duplicate model registration if the model file is
// reloaded in the same process during development.
let ActivityModel = Activity;
try {
    ActivityModel = Activity.modelName === "Activity" ? Activity : require("mongoose").model("Activity");
} catch {
    ActivityModel = Activity;
}

const getUserId = (user) => {
    if (!user) return null;
    return typeof user === "object" ? user._id : user;
};

/**
 * Persist an activity record without ever breaking the main request.
 * Logging failures are reported to the server console only.
 *
 * @param {Object} activityData
 * @param {String} activityData.action - Short action label, e.g. "created"
 * @param {String} activityData.description - Human-readable description
 * @param {Object|String} activityData.user - Authenticated user (req.user) or user ID
 * @param {Object|String} activityData.project - Project document or project ID
 * @param {Object|String} [activityData.issue] - Issue document or issue ID
 * @returns {Promise<Object|null>} Created activity, or null if logging failed
 */
const logActivity = async ({ action, description, user, project, issue }) => {
    try {
        if (!action || !description || !user || !project) {
            return null;
        }

        const activity = await ActivityModel.create({
            action,
            description,
            user: getUserId(user),
            project: getUserId(project),
            issue: issue ? getUserId(issue) : undefined
        });

        return activity;
    } catch (error) {
        console.error("Activity logging failed:", error.message);
        return null;
    }
};

module.exports = logActivity;
