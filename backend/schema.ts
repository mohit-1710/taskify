import mongoose from "mongoose";

type UserType = {
  name: string;
  email: string;
  passwordHash: string;
  createdAt?: Date;
};

type TaskType = {
  userId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  category: string;
  isDone?: boolean;
  createdAt?: Date;
}

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const TaskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  description: { type: String },
  category: { type: String, required: true },
  isDone: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
})

const UserModel = mongoose.model("User", UserSchema);
const TaskModel = mongoose.model("Task", TaskSchema);


export type { UserType, TaskType };
export { UserModel, TaskModel };


