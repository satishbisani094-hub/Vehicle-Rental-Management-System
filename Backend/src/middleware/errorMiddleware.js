
const errorMiddleware = (err, req, res, next) => {
    // Log detailed error information in the development terminal
    console.error("Application Error:", {
        message: err.message,
        name: err.name,
        path: req.originalUrl,
        method: req.method
    });

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || "Internal Server Error";

    // Invalid MongoDB ObjectId
    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid ID format";
    }

    // Duplicate MongoDB field
    else if (err.code === 11000) {
        statusCode = 409;

        const field = Object.keys(err.keyValue || {})[0];

        message = field
            ? `${field} already exists`
            : "Duplicate value already exists";
    }

    // Mongoose validation error
    else if (err.name === "ValidationError") {
        statusCode = 400;

        message = Object.values(err.errors)
            .map(error => error.message)
            .join(", ");
    }

    // Invalid JWT token
    else if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid authentication token";
    }

    // Expired JWT token
    else if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Authentication token has expired";
    }

    // Invalid JSON request body
    else if (
        err instanceof SyntaxError &&
        err.status === 400 &&
        "body" in err
    ) {
        statusCode = 400;
        message = "Invalid JSON request body";
    }

    // Prevent internal server details from reaching clients
    if (statusCode >= 500) {
        statusCode = 500;
        message = "Internal Server Error";
    }

    return res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorMiddleware;
