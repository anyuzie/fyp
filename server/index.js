import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import apiRouter from './routes/index.js';
import cookieParser from 'cookie-parser';

const app = express();
const PORT = process.env.PORT || 5001;
const frontendURL =
  process.env.AWS_FRONTEND_URL || process.env.FRONTEND_URL || 'http://localhost:3000';

// Middleware
app.use(
  cors({
    origin: frontendURL,
    credentials: true, // This MUST be true to allow cookies
  }),
);

app.use(cookieParser());
app.use(express.json({ limit: '50mb' }));

app.use((req, res, next) => {
  console.log(`DEBUG: ${req.method} request to ${req.url}`);
  next();
});

// Use the grouped routes
// This makes every route in that file start with /api
app.use('/api', apiRouter);

// Basic Health Check
app.get('/', (req, res) => {
  res.send('Server is running!');
});

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
