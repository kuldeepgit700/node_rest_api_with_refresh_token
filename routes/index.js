import express from 'express';
import { register, login, me, refresh, logout, store, update, deleteProduct, index, getProductById} from '../controllers/index.js';
import auth from '../middlewares/auth.js';
import admin from '../middlewares/admin.js';

const router = express.Router();

router.post('/register', register);

router.post('/login', login);

router.get('/me', auth, me);

router.post('/refresh', refresh);

router.post('/logout', auth, logout);

router.post('/products', [auth, admin], store);

router.put('/products/:id', [auth, admin], update);  

router.get('/products', index);

router.delete('/products/:id', [auth, admin], deleteProduct);

router.get('/products/:id', getProductById);

export default router;