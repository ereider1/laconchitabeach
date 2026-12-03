import mongoose, { Schema, models, model } from "mongoose";

export interface IAnnouncement {
  title: string;
  body: string;
  category: "general" | "safety" | "maintenance" | "event";
  authorName: string;
  authorClerkId: string;
  pinned: boolean;
  status: "live" | "archived";
  imageDocumentId?: string;
  imageDocumentIds?: string[];
  pdfDocumentId?: string | null;
  pdfDocumentName?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const AnnouncementSchema = new Schema<IAnnouncement>(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    category: {
      type: String,
      enum: ["general", "safety", "maintenance", "event"],
      default: "general",
    },
    authorName: { type: String, required: true },
    authorClerkId: { type: String, required: true },
    pinned: { type: Boolean, default: false },
    status: { type: String, enum: ["live", "archived"], default: "live" },
    imageDocumentId: { type: String },
    imageDocumentIds: { type: [String], default: undefined },
    pdfDocumentId: { type: String },
    pdfDocumentName: { type: String },
  },
  { timestamps: true }
);

export default (models.Announcement as mongoose.Model<IAnnouncement>) ||
  model<IAnnouncement>("Announcement", AnnouncementSchema);
