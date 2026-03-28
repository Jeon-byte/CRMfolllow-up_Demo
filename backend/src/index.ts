import dotenv from "dotenv";

import { createApp } from "./app";

dotenv.config();

const app = createApp();
const port = Number.parseInt(process.env.PORT ?? "4000", 10);

app.listen(port, () => {
  console.log(`CRM follow-up backend listening on http://localhost:${port}`);
});

