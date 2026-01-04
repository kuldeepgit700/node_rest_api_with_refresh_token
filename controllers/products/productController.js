import { Product } from '../../models/index.js';
import Joi from 'joi';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import CustomErrorHandler from '../../services/CustomErrorHandler.js';
import { productSchema } from '../../validator/productValidator.js';

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
        cb(null, uniqueSuffix);
    }
});


const handleMultipartData = multer({ storage, limits: { fileSize: 1024 * 1024 * 5 } }).single('image');

const store = async (req, res, next) => {
    
    handleMultipartData(req, res, async function (err) {
        if (err) {
            return next(CustomErrorHandler.serverError(err.message));
        }

        if (!req.file) {
            return next(CustomErrorHandler.serverError('Image file is required'));
        }

        const filePath = req.file.path;

        const { error } = productSchema.validate(req.body);

        if (error) {
            fs.unlink(filePath, (err) => {
                if (err) {
                    return next(CustomErrorHandler.serverError(err.message));
                }
            });

            return next(error);
        }

        const { name, price, size } = req.body;

        try {
            const document = await Product.create({
                name,
                price,
                size,
                image: filePath
            });

            res.status(201).json({ document });
        } catch (err) {
            return next(err);
        }
    });
};


const update = async (req, res, next) => {

    handleMultipartData(req, res, async function (err) {
        if (err) {
            return next(CustomErrorHandler.serverError(err.message));
        }

        let filePath;
        if (req.file) { 
            filePath = req.file.path;
        }

        const { error } = productSchema.validate(req.body);

        if (error) {
             if (req.file) { 
            fs.unlink(filePath, (err) => {
                if (err) {
                    return next(CustomErrorHandler.serverError(err.message));
                }
            });
        }

            return next(error);
        }

        const { name, price, size } = req.body;

        try {
            const result = await Product.findByIdAndUpdate(req.params.id, {
                name,
                price,
                size,
                ...(req.file && { image: filePath })
            }, {new: true});

            res.status(200).json({ result });
        } catch (err) {
            return next(err);
        }
    });
};


const deleteProduct = async (req, res, next) => {

    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return next(CustomErrorHandler.serverError('Product not found'));
        }

        //delete associated image file
        const imagePath = product._doc.image;

        fs.unlink(`${appRoot}/${imagePath}`, (err) => {
            if (err) {
                return next(new Error('Failed to delete associated image file'));
            }
        });

        res.status(200).json({ message: 'Product deleted successfully', product });

    } catch (err) {
        return next(err);
    }
};

const index = async (req, res, next) => {

    try {
        const products = await Product.find().select('-__v -updatedAt').sort({ _id: -1 });

        if (!products) {
            return next(CustomErrorHandler.serverError('Products not found'));
        }

        res.status(200).json({products});

    } catch (err) {
        return next(err);
    }
};


const getProductById = async (req, res, next) => {

    try {
        const product = await Product.findById(req.params.id).select('-__v -updatedAt');

        if (!product) {
            return next(CustomErrorHandler.serverError('Product not found'));
        }

        res.status(200).json({product});

    } catch (err) {
        return next(err);
    }
};

export { store, update, deleteProduct, index, getProductById };