// Start Vite dev server programmatically (bypasses CLI --root issue with Vite 6)
import { createServer } from 'vite';

// Parse --port from args (ignore --root)
let port = 5173;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--port' && args[i + 1]) { port = parseInt(args[i + 1]); i++; }
}

const server = await createServer({
  configFile: './vite.config.js',
  server: { port, host: true },
});

await server.listen();
server.printUrls();
