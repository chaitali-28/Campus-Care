const validateComplaint = (req , res , next)=>{
    const { title, category, location, description } = req.body;
    const allowedCategories = [
        "Electrical",
        "Water",
        "Wi-Fi",
        "Cleanliness",
        "Furniture",
        "Other"
    ];

      // Check required fields
      if(!title || !category || !location || !description)
      {
        return res.status(400).json({
            success : true,
            message : "All complaint fiels are required"
        });
      }


    // Check whether fields contain only whitespace
    if(!title.trim() || !location.trim() || !description.trim())
    {
        return res.status(400).json({
            success : true,
            message : "Fiels cannot contain only empty spaces"
        });
    }

    // Validate category
    if(!allowedCategories.includes(category)) //whether the provided category exists in the array
    {
        return res.status(400).json({
            success : true,
            message : "Invalid complaint category"
        });
    }

    // All validation checks passed
    next();

};

module.exports = validateComplaint;