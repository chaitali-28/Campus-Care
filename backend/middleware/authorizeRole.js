const auhtorizeRole = (...allowedRoles)=>{
    return (req, res, next)=>{
        //Get the role of logged in user
        const userRole = req.user.role;

        //Check whether the user's role is allowed
        if(!allowedRoles.includes(userRole))
        {
            return res.status(403).json({
                success : false,
                message : 'Access forbidden. You do not have permission.'
            });
        }
        //Allow access
        next();
    };
};

module.exports = auhtorizeRole;