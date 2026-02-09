const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = 3001;
// Path to the sessions directory
const BASE_PATH = path.join(os.homedir(), '.openclaw', 'agents', 'main', 'sessions');

const server = http.createServer((req, res) => {
  // Add CORS headers so Vercel can fetch this
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Basic security: only allow getting files from the base path, no parent directory traversal
  const safePath = path.normalize(req.url).replace(/^(\.\.[\/\\])+/, '');
  const filePath = path.join(BASE_PATH, safePath);

  // Ensure we are still inside the BASE_PATH
  if (!filePath.startsWith(BASE_PATH)) {
    res.writeHead(403);
    res.end('Access Denied');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404);
        res.end('Not Found');
      } else {
        res.writeHead(500);
        res.end('Server Error');
      }
    } else {
      // Determine content type
      let contentType = 'text/plain';
      if (filePath.endsWith('.json')) contentType = 'application/json';
      if (filePath.endsWith('.jsonl')) contentType = 'application/x-jsonlines';
      
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Data bridge server running on port ${PORT}`);
  console.log(`Serving: ${BASE_PATH}`);
});
