import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';

const PORT = process.env.PORT ?? 8004;

app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`)
})