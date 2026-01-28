const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end('<h1>Foundry Mock Server</h1><p>If you see this, the proxy is working!</p>');
});

server.listen(30001, () => {
  console.log('Mock Foundry listening on 30001');
});
