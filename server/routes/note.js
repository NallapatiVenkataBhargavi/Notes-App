// backend/routes/note.js
import express from 'express';
import middleware from '../middleware/middleware.js';
import Note from '../models/note.js'; // Make sure this imports your updated note.js schema

const router = express.Router();

// Add a new note
router.post('/add', middleware, async (req, res) => {
    try {
        // Extract new fields: dueDate and completed
        const { title, description, date, dueDate, completed } = req.body;
        if (!title || !description || !date) {
            return res.status(400).json({ success: false, message: "Please provide title, description, and date." });
        }

        const newNote = new Note({
            title,
            description,
            date,
            dueDate: dueDate || null, // Set to null if dueDate is not provided
            completed: completed || false, // Default to false if completed status is not provided
            user: req.user.id, // User ID from authentication middleware
        });
        await newNote.save();
        res.status(201).json({ success: true, message: "Note added successfully", note: newNote });
    } catch (error) {
        console.error("Error adding note:", error);
        res.status(500).json({ success: false, message: "Failed to add note" });
    }
});

// Get all notes for a user
router.get('/', middleware, async (req, res) => {
    try {
        // Fetch notes for the authenticated user, sorted by date
        const notes = await Note.find({ user: req.user.id }).sort({ date: 1 });
        res.status(200).json({ success: true, notes });
    } catch (error) {
        console.error("Error fetching notes:", error);
        res.status(500).json({ success: false, message: "Failed to fetch notes" });
    }
});

// Update a note by ID
router.put('/:id', middleware, async (req, res) => {
    try {
        const { id } = req.params;
        // Extract all updatable fields, including dueDate and completed
        const { title, description, date, dueDate, completed } = req.body;

        // Find the note by its ID and the authenticated user's ID to ensure ownership
        const updatedNote = await Note.findOneAndUpdate(
            { _id: id, user: req.user.id },
            { title, description, date, dueDate, completed }, // Update all these fields
            { new: true } // Return the updated document
        );

        if (!updatedNote) {
            return res.status(404).json({ success: false, message: "Note not found or unauthorized to update." });
        }
        res.status(200).json({ success: true, message: "Note updated successfully", note: updatedNote });
    } catch (error) {
        console.error("Error updating note:", error);
        res.status(500).json({ success: false, message: "Failed to update note" });
    }
});

// Delete a note by ID
router.delete('/:id', middleware, async (req, res) => {
    try {
        const { id } = req.params;

        // Find and delete the note by its ID and the authenticated user's ID
        const deletedNote = await Note.findOneAndDelete({ _id: id, user: req.user.id });

        if (!deletedNote) {
            return res.status(404).json({ success: false, message: "Note not found or unauthorized to delete." });
        }
        res.status(200).json({ success: true, message: "Note deleted successfully" });
    } catch (error) {
        console.error("Error deleting note:", error);
        res.status(500).json({ success: false, message: "Failed to delete note" });
    }
});

export default router;