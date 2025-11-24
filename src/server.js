import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import Scraper from './services/Scraper.js';
import ExcelWriter from './services/ExcelWriter.js';
import { cleanupFiles } from './utils/fileUtils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));
app.use(express.json());

// Ensure downloads directory exists
const downloadsDir = path.join(__dirname, '../public/downloads');
if (!fs.existsSync(downloadsDir)) {
    fs.mkdirSync(downloadsDir, { recursive: true });
}

// Endpoint to trigger scraping with SSE
app.get('/api/scrape', async (req, res) => {
    const { query, location, radius } = req.query;

    if (!query) {
        return res.status(400).json({ error: 'Search query is required' });
    }

    // Set headers for SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const sendEvent = (event, data) => {
        res.write(`event: ${event}\n`);
        res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    try {
        const scraper = new Scraper();

        const companies = await scraper.scrape(query, location, radius, (progress) => {
            sendEvent('progress', progress);
        });

        cleanupFiles(downloadsDir);

        const excelWriter = new ExcelWriter(downloadsDir);
        const filename = await excelWriter.write(companies, `results_${query}`);

        sendEvent('complete', {
            message: 'Scraping completed successfully',
            count: companies.length,
            downloadUrl: `/downloads/${filename}`
        });
        res.end();

    } catch (error) {
        console.error(error);
        sendEvent('error', { message: 'Scraping failed. Check server logs.' });
        res.end();
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
