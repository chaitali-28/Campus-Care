
const validateComplaint = (req, res, next) => {

    // Step 1: Check whether the request body exists
    if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide complaint data in JSON format"
        });
    }

    // Step 2: Extract complaint fields
    const { title, category, location, description } = req.body;

    // Step 3: Check whether all fields are strings
    if (
        typeof title !== "string" ||
        typeof category !== "string" ||
        typeof location !== "string" ||
        typeof description !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "All complaint fields must be provided as text"
        });
    }

    // Step 4: Check for empty or whitespace-only fields
    if (
        !title.trim() ||
        !category.trim() ||
        !location.trim() ||
        !description.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Fields cannot be empty"
        });
    }

    // Step 5: Check allowed categories
    const allowedCategories = [
        "Electrical",
        "Water",
        "Wi-Fi",
        "Cleanliness",
        "Furniture",
        "Other"
    ];

    if (!allowedCategories.includes(category.trim())) {
        return res.status(400).json({
            success: false,
            message: "Invalid complaint category"
        });
    }

    // Step 6: Store cleaned values in the request body
    req.body = {
        title: title.trim(),
        category: category.trim(),
        location: location.trim(),
        description: description.trim()
    };

    // Step 7: Continue to the route handler
    next();
};

module.exports = validateComplaint;
