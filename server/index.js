import express from 'express';
import cors from 'cors';
import authRouter from './routes/auth.js';
import connectToMongoDB from './db/db.js';
import noteRouter from './routes/note.js' // Ensure correct path and import

const app = express();
app.use(cors());
app.use(express.json()); // For parsing application/json

app.use('/api/auth', authRouter); // Routes for authentication
app.use('/api/note', noteRouter); // Routes for notes

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  connectToMongoDB(); // Connect to MongoDB when the server starts
  console.log(`Server is running on port ${PORT}`);
});