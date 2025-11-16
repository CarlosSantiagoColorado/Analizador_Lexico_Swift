// server.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const { analyzeCode } = require('./src/lexer');

http.createServer((req, res) => {
  if (req.url === '/' && req.method === 'GET') {
    const htmlPath = path.join(__dirname, 'index.html');
    const html = fs.readFileSync(htmlPath);
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(html);
  } 
  
  else if (req.url === '/analizar' && req.method === 'POST') {
    let cuerpo = '';
    req.on('data', chunk => cuerpo += chunk);
    req.on('end', () => {
      const { code } = JSON.parse(cuerpo); 
      
      // el nuevo analizador devuelve { tokens, errores }
      const { tokens, errores } = analyzeCode(code);
      
      // devolvemos ambos al cliente
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ tokens, errores }));
    });
  } 
  
  else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Ruta no encontrada');
  }
}).listen(3000);

console.log("Servidor en http://localhost:3000");

