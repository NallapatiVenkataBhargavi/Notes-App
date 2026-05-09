// backend/models/note.js
import mongoose from "mongoose";

const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  date: { // This is the 'created date'
    type: String, // Storing as 'YYYY-MM-DD' string
    required: true,
  },
  dueDate: { // NEW FIELD: For due date
    type: String, // Format: 'YYYY-MM-DD'
    required: false, // Optional, as notes might not always have a due date
  },
  completed: { // NEW FIELD: For completion status
    type: Boolean,
    default: false, // Default to not completed when a note is created
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
}, { timestamps: true }); // timestamps adds createdAt and updatedAt fields automatically

export default mongoose.model("Note", noteSchema);