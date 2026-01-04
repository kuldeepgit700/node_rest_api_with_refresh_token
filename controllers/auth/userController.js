import User from '../../models/User.js';

const me = async (req, res, next) => {

    const { _id} = req.user;

   try {


    const user =  await User.findOne({ _id }).select('-password  -__v  -createdAt  -updatedAt');

    if (!user) {
        return next(CustomErrorHandler.notFound("User not found"));
    }

    res.status(200).json({ user });
    
   } catch (error) {
      return next(error);
   }
}

export { me };