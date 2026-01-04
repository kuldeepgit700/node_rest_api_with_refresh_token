import Joi from "joi";
import { RefreshToken, User } from "../../models/index.js";
import CustomErrorHandler from "../../services/CustomErrorHandler.js";
import JwtService from "../../services/JwtService.js";
import { REFRESH_SECRET } from "../../config/index.js";

const refresh = async (req, res, next) => {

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
        
        let refreshToken = await RefreshToken.findOne({ token: refresh_token });

        if (!refreshToken) {
            return next(CustomErrorHandler.unAuthorized("Invalid refresh token"));
        }

        const { _id } = await JwtService.verify(refreshToken.token, REFRESH_SECRET);
       
        let userId = _id;

        const user = await User.findOne({ _id: userId });

        if (!user) {
            return next(CustomErrorHandler.notFound("User not found"));
        }

        let payload = {
            _id: user._id,
            role: user.role
        };

        let token = JwtService.sign(payload);
        refreshToken = JwtService.sign(payload, '1y', REFRESH_SECRET);

        await RefreshToken.create({ token: refreshToken });

        res.status(200).json({ token, refreshToken });


    } catch (err) {
        return next(new Error('Something went wrong ' + err.message));
    }
}


export { refresh };