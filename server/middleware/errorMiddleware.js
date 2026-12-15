// Sanitized error responses: details are logged on the server only.
const errorMiddleware = (err, req, res, next) => {
    console.error("Error:", err && err.stack ? err.stack : err);

    if (err && err.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Invalid data provided. Please check your input and try again."
        });
    }

    if (err && err.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid identifier provided."
        });
    }

    if (err && err.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "A record with the same unique value already exists."
        });
    }

    const statusCode =
        res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

    return res.status(statusCode).json({
        success: false,
        message:
            statusCode >= 500
                ? "Internal server error. Please try again later."
                : "Request could not be completed."
    });
};

module.exports = errorMiddleware;
