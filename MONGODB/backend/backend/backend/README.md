# Upload API

1. Copy `.env.example` to `.env` and set your MongoDB and Cloudinary values.
2. From this directory, run `npm install` once, then `npm start`.
3. Keep the frontend running at `http://localhost:5173`. The API listens on port
   `5001` by default, with a health check at `http://localhost:5001/health`.

The upload endpoint is `POST /api/users/:id/upload`. Send a multipart form with
the file field named `file`. Files are limited to 10 MB.
