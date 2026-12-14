


    // Step 2: Extract complaint fields
    function validateComplaint(req, res, next)
    {
    const { title, category, location, description } = req.body || {};

    // Step 3: Check whether all fields are strings
    if (
        typeof title !== "string" ||
        typeof category !== "string" ||
        typeof location !== "string" ||
        typeof description !== "string"
    ) 
    {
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
    //check maximum lengths
    if(title.trim().length>150 ||
       category.trim().length>50 ||
       location.trim().length>150
    )
    {
        return res.status(400).json({
            success : false,
            message : "One or more fields execced the allowed length"
        });
        
    }  
    
    //all validation checks passed
    next();

}

module.exports = validateComplaint;
