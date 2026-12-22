
// ========================================
// 1. VALIDATE REQUIRED FIELDS
// ========================================
const validateRequiredFields = (fields) => {
    return (req, res, next) => {
        // Validate middleware configuration
        if (!Array.isArray(fields) || fields.length === 0) {
            return res.status(500).json({
                success: false,
                message: "Invalid required-fields validator configuration"
            });
        }

        const body = req.body || {};
        const missingFields = [];

        for (const field of fields) {
            const value = body[field];

            if (
                value === undefined ||
                value === null ||
                (typeof value === "string" && value.trim() === "")
            ) {
                missingFields.push(field);
            }
        }

        if (missingFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Required fields are missing",
                missingFields
            });
        }

        next();
    };
};


// ========================================
// 2. VALIDATE EMAIL FORMAT
// ========================================
const validateEmail = (req, res, next) => {
    const body = req.body || {};
    const email = body.email;

    if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid email address"
        });
    }

    // Normalize email before passing it to the controller
    req.body.email = email.trim().toLowerCase();

    next();
};


// ========================================
// 3. VALIDATE PASSWORD LENGTH
// ========================================
const validatePassword = (req, res, next) => {
    const body = req.body || {};
    const password = body.password;

    if (
        typeof password !== "string" ||
        password.length < 6 ||
        password.trim().length === 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Password must contain at least 6 non-whitespace characters"
        });
    }

    next();
};


// ========================================
// EXPORT VALIDATION MIDDLEWARE
// ========================================
module.exports = {
    validateRequiredFields,
    validateEmail,
    validatePassword
};
