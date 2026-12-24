// Gives an existing account the owner's side of the shop: npm run owner -- someone@example.com
import 'dotenv/config';
import { query } from './db.js';

const [row] = await query("UPDATE users SET role = 'owner' WHERE email = $1 RETURNING name", [String(process.argv[2]).toLowerCase()]);
console.log(row ? `${row.name} is an owner now.` : 'No account has that email. Sign up on the site first.');
process.exit();
