import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './config/db.config.js';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
app.use(express.json());

// Import routes
import authRoutes from './routes/auth.route.js';
import complaintRoutes from './routes/complaint.route.js';


// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);


app.listen(PORT , async() => {
    await connectDB();
    console.log(`Server is running on port ${PORT}`);
})