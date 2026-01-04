import mongoose from "mongoose";


const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        unique: true,
        required: true
    },
    password: {
        type: String,
        required: true  
    },
    role:{
        type: String,
        default: "user"
    }
},{
    timestamps: true
});


// ✅ Prevent model overwrite
const User = mongoose.models.User || mongoose.model("User", userSchema, "users");

export default User;
