import Joi from 'joi';

const productSchema = Joi.object({
    name: Joi.string().required(),
    price: Joi.number().required(),
    size: Joi.string().valid('S', 'M', 'L', 'XL').required(),
    image: Joi.string()
});

export { productSchema };