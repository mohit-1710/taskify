import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import { UserModel, TaskModel } from './schema';
import { hashPassword, verifyPassword, signToken, requireAuth, AuthedRequest } from './auth';

const router = express.Router();

// Auth
router.post('/auth/register', async (req: Request, res: Response) => {
  const { name, email, password } = req.body ?? {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email, and password are required' });
  }
  const exists = await UserModel.findOne({ email }).lean();
  if (exists) return res.status(409).json({ error: 'Email already registered' });

  const passwordHash = hashPassword(password);
  await UserModel.create({ name, email, passwordHash });
  return res.status(201).send();
});

router.post('/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ error: 'email and password are required' });
  const user = await UserModel.findOne({ email });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = verifyPassword(password, user.passwordHash as string);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = signToken(user._id.toString());
  return res.json({ token });
});

// Tasks (protected)
router.get('/tasks', requireAuth, async (req: AuthedRequest, res: Response) => {
  const { category } = req.query as { category?: string };
  const q: any = { userId: new mongoose.Types.ObjectId(req.userId) };
  if (category) q.category = category;
  const tasks = await TaskModel.find(q).sort({ createdAt: -1 }).lean();
  const apiTasks = tasks.map(t => ({
    id: t._id.toString(),
    title: t.title,
    category: t.category,
    isDone: Boolean(t.isDone),
    description: t.description,
  }));
  return res.json(apiTasks);
});

router.post('/tasks', requireAuth, async (req: AuthedRequest, res: Response) => {
  const { title, description, category } = req.body ?? {};
  if (!title || !category) return res.status(400).json({ error: 'title and category are required' });
  const doc = await TaskModel.create({
    userId: new mongoose.Types.ObjectId(req.userId),
    title,
    description,
    category,
  });
  return res.status(201).json({ id: doc._id.toString(), title: doc.title, category: doc.category, isDone: !!doc.isDone, description: doc.description });
});

router.patch('/tasks/:id', requireAuth, async (req: AuthedRequest, res: Response) => {
  const { id } = req.params;
  const updates: any = {};
  if ('isDone' in req.body) updates.isDone = Boolean(req.body.isDone);
  if ('title' in req.body) updates.title = req.body.title;
  if ('description' in req.body) updates.description = req.body.description;
  if ('category' in req.body) updates.category = req.body.category;
  if (Object.keys(updates).length === 0) return res.status(400).json({ error: 'No valid fields to update' });

  const task = await TaskModel.findOneAndUpdate(
    { _id: id, userId: req.userId },
    { $set: updates },
    { new: true }
  );
  if (!task) return res.status(404).json({ error: 'Task not found' });
  return res.json({ id: task._id.toString(), title: task.title, category: task.category, isDone: !!task.isDone, description: task.description });
});

router.delete('/tasks/:id', requireAuth, async (req: AuthedRequest, res: Response) => {
  const { id } = req.params;
  const deleted = await TaskModel.findOneAndDelete({ _id: id, userId: req.userId });
  if (!deleted) return res.status(404).json({ error: 'Task not found' });
  return res.status(204).send();
});

export default router;
