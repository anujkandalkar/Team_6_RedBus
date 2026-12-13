const fs = require('node:fs');

/**
 * Reads a CSV file with a header row and returns an array of plain objects.
 * @param {string} filePath
 * @returns {Array<Record<string, string>>}
 */
function readCsvFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').trim();
  if (!raw) return [];

  const lines = raw.split(/\r?\n/).filter((line) => line.trim().length > 0);
  const headers = lines[0].split(',').map((h) => h.trim());

  return lines.slice(1).map((line) => {
    const values = line.split(',').map((v) => v.trim());
    const row = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx] ?? '';
    });
    return row;
  });
}

module.exports = { readCsvFile };
