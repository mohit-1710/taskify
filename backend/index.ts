import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import router from './routes';

const app = express();
app.use(cors());
app.use(express.json());

// Mount routes at root to match spec (/auth, /tasks)
app.use(router);

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskify';

async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

start();
