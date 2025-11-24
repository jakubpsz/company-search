import fs from 'fs';
import path from 'path';

/**
 * Cleans up old files in the specified directory.
 * Rules:
 * 1. Delete files older than 10 minutes.
 * 2. Keep at most 5 newest files.
 * @param {string} directory - The directory to clean up.
 */
export const cleanupFiles = (directory) => {
    try {
        if (!fs.existsSync(directory)) {
            return;
        }

        const files = fs.readdirSync(directory);
        const now = Date.now();
        const TEN_MINUTES = 10 * 60 * 1000;

        const fileStats = files.map(file => {
            const filePath = path.join(directory, file);
            const stats = fs.statSync(filePath);
            return { file, filePath, mtime: stats.mtime.getTime() };
        });

        // Sort by modification time (newest first)
        fileStats.sort((a, b) => b.mtime - a.mtime);

        fileStats.forEach((f, index) => {
            const isOld = (now - f.mtime) > TEN_MINUTES;
            const isOverflow = index >= 5;

            if (isOld || isOverflow) {
                fs.unlinkSync(f.filePath);
                console.log(`Deleted file: ${f.file} (Old: ${isOld}, Overflow: ${isOverflow})`);
            }
        });
    } catch (err) {
        console.error('Error cleaning up files:', err);
    }
};
