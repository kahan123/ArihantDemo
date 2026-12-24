import 'dotenv/config';
import app from './app.js';

const port = process.env.PORT || 5001;
app.listen(port, () => console.log(`Arihant's API is on http://localhost:${port}`));
