const express = require('express');
const router = express.Router();

const db = require('../config/db');
const bcrypt = require('bcrypt');

// POST: Student Registration
router.post('/register',async (req, res)=>{
    try{
        //1.Get data from request body
        const{name, email, password} = req.body;

        //2. Check whether all fields are provided
        if(!name || !email || !password)
        {
            return res.status(400).json({
                success : false,
                message : 'All fields are required'
            });
        }
        // 3. Check email format
        const emailPattern =  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if(!emailPattern.test(email))
        {
            return res.status(400).json({
                success : false,
                message : 'Please enter a valid email'
            });
        }

        // 4. Check password lengt
        if(password.length<8)
        {
            return res.status(400).json({
                success : false,
                message : 'Password must contain at least 8 characters'
            });
        }

        // 5. Check whether email already exists
        const [existingUsers] = await db.execute(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if(existingUsers.length>0)
        {
            return res.status(409).json({
                success : false,
                message : 'Email already registered'
            });
        }

        // 6. Hash the password

        const hashedPassword = await bcrypt.hash(password,10);

         // 7. Insert user into database
        const [result] = await db.execute(
            `Insert Into users(name, email, password) 
             VALUES (?, ?, ?)`,
             [name, email, hashedPassword]
        );

        //8. Send success response
        return res.status(201).json({
            success : true,
            message : 'Student registered successfully',
            user : {
                id : result.insertId,
                name : name,
                email : email,
                role : 'student'
            }
        });

    } catch (error) {

        console.error('Registration Error:', error);

        // Handle duplicate email if another request
        // registered it at the same time.
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }

});

module.exports = router;