const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.disable('x-powered-by');

app.use((req, res, next) => {
  const blocked = new Set(['/server.js', '/package.json', '/package-lock.json']);
  if (blocked.has(req.path)) {
    return res.status(404).end();
  }
  return next();
});

app.use(express.static(__dirname, {
  etag: true,
  lastModified: true,
  index: 'index.html',
}));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
