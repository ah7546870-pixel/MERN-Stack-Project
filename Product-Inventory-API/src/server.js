import "dotenv/config";
import app from "./app.js";
import { connectToDatabase } from "./config/database.js";

const port = Number(process.env.PORT) || 3000;

try {
  await connectToDatabase();
  app.listen(port, () => {
    console.log(`API listening at http://localhost:${port}`);
  });
} catch (error) {
  console.error(`Unable to start API: ${error.message}`);
  process.exitCode = 1;
}
