import Joi from 'joi';
import { User, RefreshToken } from '../../models/index.js';
import bcrypt from 'bcrypt';
import JwtService from '../../services/JwtService.js';
import CustomErrorHandler from '../../services/CustomErrorHandler.js';
import { REFRESH_SECRET } from '../../config/index.js';




const login = async (req, res, next) => {

    //Validate request
    const loginSchema = Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().pattern(new RegExp('^[a-zA-Z0-9]{3,30}$')).required()
    });

    const { error } = loginSchema.validate(req.body);

    if (error) {
        return next(error);
    }

    const { email, password } = req.body;

    try {

        const user = await User.findOne({ email: email });

        if (!user) {

            return next(CustomErrorHandler.wrongCredentials("Email not found"));
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return next(CustomErrorHandler.wrongCredentials("Password is incorrect"));
        }

        let payload = {
            _id: user._id,
            role: user.role
        };
        let token = JwtService.sign(payload);
        let refreshToken = JwtService.sign(payload, '1y', REFRESH_SECRET);

        await RefreshToken.create({ token: refreshToken });

        res.status(200).json({ token, refreshToken });

    } catch (err) {
        return next(err);
    }

}


const logout = async (req, res, next) => {

    //Validate request
    const refreshSchema = Joi.object({
        refresh_token: Joi.string().required()
    });

    const { error } = refreshSchema.validate(req.body);

    if (error) {
        return next(error);
    }

    const { refresh_token } = req.body;

    try {

        await RefreshToken.deleteOne({ token: refresh_token });
        res.status(200).json({ message: "Logged out successfully" });

    } catch (error) {
        return next(new Error('Something went wrong in the database ' + error.message));
    }

}

export { login, logout };
