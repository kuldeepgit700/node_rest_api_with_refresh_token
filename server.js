import express from 'express';
import router from './routes/index.js';
import { APP_PORT,  DB_URL} from './config/index.js';
import errorHandler from './middlewares/errorHandler.js';
import mongoose from 'mongoose';
import path from 'path';

mongoose.connect(DB_URL)
  .then(() => console.log('Database connected'))
  .catch(err => console.error('Database connection error:', err));



const app = express();


global.appRoot = path.resolve(path.dirname(''));

app.use(express.urlencoded({ extended: false }));
app.use(express.json());



app.use('/api/auth', router);
app.use("/uploads", express.static(path.join(appRoot, "uploads")));

app.use(errorHandler);
app.listen(APP_PORT, () => {
  console.log(`Server running on http://localhost:${APP_PORT}`);
});
