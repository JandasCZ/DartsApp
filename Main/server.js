const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const DB_FILE = path.join(__dirname, 'data.json');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    // 1) API: Načtení databáze ze souboru data.json
    if (req.url === '/api/db' && req.method === 'GET') {
        if (!fs.existsSync(DB_FILE)) {
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end('null');
            return;
        }
        fs.readFile(DB_FILE, 'utf8', (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end('Chyba při čtení data.json');
                return;
            }
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(data || 'null');
        });
        return;
    }

    // 2) API: Uložení databáze do souboru data.json
    if (req.url === '/api/db' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                // Ověření, že jde o validní JSON + hezké formátování
                const parsed = JSON.parse(body);
                fs.writeFile(DB_FILE, JSON.stringify(parsed, null, 2), 'utf8', (err) => {
                    if (err) {
                        res.writeHead(500);
                        res.end('Chyba při zápisu do data.json');
                        return;
                    }
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ ok: true }));
                });
            } catch (e) {
                res.writeHead(400);
                res.end('Neplatný JSON');
            }
        });
        return;
    }

    // 3) Statické soubory (HTML, CSS, JS...)
    const cleanUrl = (req.url || '/').split('?')[0];

    if (cleanUrl === '/test' || cleanUrl === '/test/') {
        fs.readFile(path.join(__dirname, 'index.html'), (err, content) => {
            if (err) {
                res.writeHead(500);
                res.end('Chyba při načítání testovací stránky');
                return;
            }
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(content);
        });
        return;
    }

    const filePath = path.join(__dirname, cleanUrl === '/' ? 'index.html' : cleanUrl);
    const ext = path.extname(filePath);

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Soubor nenalezen');
            return;
        }
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(content);
    });
});

server.listen(PORT, () => {
    console.log(`Terčovina běží na: http://localhost:${PORT}`);
});