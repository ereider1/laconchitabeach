import mongoose, { Schema, model, models } from "mongoose";

export type AdminTaskStatus = "todo" | "in-progress" | "done";
export type AdminTaskPriority = "low" | "normal" | "high";

export interface IAdminTask {
  title: string;
  description: string;
  dueDate: Date | null;
  priority: AdminTaskPriority;
  status: AdminTaskStatus;
  createdAt: Date;
  updatedAt: Date;
}

const AdminTaskSchema = new Schema<IAdminTask>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, default: "", maxlength: 2000 },
    dueDate: { type: Date, default: null },
    priority: { type: String, enum: ["low", "normal", "high"], default: "normal" },
    status: { type: String, enum: ["todo", "in-progress", "done"], default: "todo" },
  },
  { timestamps: true }
);

export default (models.AdminTask as mongoose.Model<IAdminTask>) ||
  model<IAdminTask>("AdminTask", AdminTaskSchema);
