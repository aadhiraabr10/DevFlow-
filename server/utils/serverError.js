const sendServerError = (res, error, context = "Server error") => {
    // Detailed errors are logged on the server only.
    console.error(`${context}:`, error);

    if (error && error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Invalid data provided. Please check your input and try again."
        });
    }

    if (error && error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid identifier provided."
        });
    }

    if (error && error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "A record with the same unique value already exists."
        });
    }

    return res.status(500).json({
        success: false,
        message: "Internal server error. Please try again later."
    });
};

module.exports = sendServerError;
