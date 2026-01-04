import mongoose from "mongoose";
import { APP_URL } from "../config/index.js";

const productSchema = new mongoose.Schema({

    name: { type: String, required: true },
    price: { type: Number, required: true },
    size: { type: String, required: true },
    image: { type: String, required: true, get: (imagePath) => {
            return `${process.env.APP_URL}/${imagePath}`;
        }}, 
}, {
    timestamps: true, toJSON: { getters: true }, id: false
});


const Product = mongoose.models.Product || mongoose.model("Product", productSchema, "products");

export default Product;