import express from 'express';
import dotenv from 'dotenv';
import { fail } from './src/utils/errorHandler.js';

const app = express();
const port = process.env.PORT || 3001;

// Import routes
import AuthRoute from './src/components/auth/auth.routes.js';
import EntityRoute from './src/components/entity/entity.routes.js';
import ActivityRoute from './src/components/activity/activity.routes.js';

dotenv.config();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route middlewares
app.use('/api/auth', AuthRoute);
app.use('/api/entities', EntityRoute);
app.use('/api/activities', ActivityRoute)
app.use('/api', (req, res) => fail(res, 404, 'Endpoint tidak ditemukan.'));
app.use((err, req, res, next) => fail(res, err.status === 400 ? 400 : 500, err.status === 400 ? 'Body JSON tidak valid.' : 'Terjadi kesalahan pada server.'));

// Sys ping api
app.get('/sys/ping', (req, res) => {
  req.starTime = process.hrtime();
  res.send('ok');
});

const handleListenError = (err) => {
  console.log(`Server failed to listen on port ${port}: Error message: ${err?.message}, Stack: ${err?.stack}`);
  process.exit(1);
};

const server = app.listen(port, (err) => {
  if (err) {
    handleListenError(err);
    return;
  }
  console.log(`Server started on port ${port}`);
});

server.on('error', handleListenError);

export { app }