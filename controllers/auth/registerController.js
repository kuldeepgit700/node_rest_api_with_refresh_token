
import Joi from "joi";
import CustomErrorHandler from "../../services/CustomErrorHandler.js";
import {User, RefreshToken} from "../../models/index.js";
import bcrypt from "bcrypt";
import JwtService from "../../services/JwtService.js";
import { REFRESH_SECRET } from "../../config/index.js";

const register = async (req, res, next) => {
    /* check list
    1. validate user request body
    2. authorised the user request
    3. check if user already exists in database
    4. prepare model
    5. store in database
    6. Generate JWT token
    7. send response
    */

    const registerSchema = Joi.object({
        name: Joi.string().min(3).max(30).required(),
        email: Joi.string().email().required(),
        password: Joi.string().pattern(new RegExp('^[a-zA-Z0-9]{3,30}$')).required(),
        repeatPassword: Joi.ref('password')
    });

    const { error } = registerSchema.validate(req.body);

    if (error) {
         return next(error);
    }

    try{

    const emailExists = await User.exists({email: req.body.email}); //pseudo code

    if (emailExists) {
        return next(CustomErrorHandler.alreadyExists('This email is already registered'));
    }

     const {name, email, password} = req.body;
     
     const salt = await bcrypt.genSalt(10);

    const hashedPassword = await bcrypt.hash(password, salt);
   
    const userDetails = {
        name, 
        email, 
        password: hashedPassword
    };

    const newUser = new User(userDetails);
    const result = await newUser.save();

    let token;
    let refreshToken;
    const payload = {
        _id: result._id,
        role: result.role
    };
     token = JwtService.sign(payload);
     refreshToken = JwtService.sign(payload, '1y', REFRESH_SECRET);

     await RefreshToken.create({token: refreshToken});

     //database white listing of refresh token

     res.status(201).json({token, refreshToken});

    }catch(err){
        return next(err);
    }
    res.send('User registered successfully');
}

export { register };



