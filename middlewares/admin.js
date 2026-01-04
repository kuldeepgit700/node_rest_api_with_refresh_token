import User from '../models/User.js';
import CustomErrorHandler from '../services/CustomErrorHandler.js';


const admin = async (req, res, next) => {

    try {
        const userId = req.user._id;

        const user = await User.findById(userId); 

        if (user && user.role === 'admin') {
            next();
        } else {
            return next(CustomErrorHandler.unAuthorized('Access denied: Admins only'));
        }   

        } catch (err) {
            return next(CustomErrorHandler.serverError(err.message));
        }
    };


    export default admin;

        