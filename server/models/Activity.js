
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
    {
        action: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true
        },

        issue: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Issue"
        }
    },
    {
        timestamps: true
    }
);

const Activity = mongoose.model("Activity", activitySchema);

module.exports = Activity;
