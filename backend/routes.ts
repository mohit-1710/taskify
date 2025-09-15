import express, { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { UserModel, TaskModel, UserType, TaskType } from './user';


const app = express();
app.use(express.json());

app.post("/register", async (req: Request, res: Response) => {
  const { name, email, password } = req.body as {
    name: string;
    email: string;
    password: string;
  };

});

