// Port utility — check availability, fall back to random.
import { createServer } from "node:net";

/** Returns true if a port is free to bind. */
export function isAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = createServer();
    server.unref();
    server.on("error", () => resolve(false));
    server.on("listening", () => server.close(() => resolve(true)));
    server.listen(port, "127.0.0.1");
  });
}

/** First available port: tries preferred, then random in [base, base+range). */
export async function getAvailablePort(
  preferred: number,
  range = 500
): Promise<number> {
  if (await isAvailable(preferred)) return preferred;
  for (let i = 0; i < 20; i++) {
    const port = preferred + Math.floor(Math.random() * range);
    if (await isAvailable(port)) return port;
  }
  return 0; // OS picks any free port
}
