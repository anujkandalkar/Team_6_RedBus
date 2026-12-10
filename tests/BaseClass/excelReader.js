const XLSX = require('xlsx');

/**
 * Reads a worksheet from an Excel (.xlsx) file and converts its rows
 * into an array of plain JavaScript objects keyed by the header row.
 *
 * @param {string} filePath - Absolute path to the .xlsx file
 * @param {string} sheetName - Name of the worksheet tab to read
 * @returns {Array<Record<string, any>>}
 */
function readExcelSheet(filePath, sheetName) {
  const workbook = XLSX.readFile(filePath);
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) {
    throw new Error(`Sheet "${sheetName}" not found in Excel file: ${filePath}`);
  }

  // raw: false preserves formatted text values (e.g., "01/01/2020" stays a string)
  const rows = XLSX.utils.sheet_to_json(worksheet, { defval: '', raw: false });

  return rows.map((row) => {
    const normalized = {};
    for (const [key, value] of Object.entries(row)) {
      const trimmed = typeof value === 'string' ? value.trim() : value;
      if (trimmed === 'true' || trimmed === 'TRUE') {
        normalized[key] = true;
      } else if (trimmed === 'false' || trimmed === 'FALSE') {
        normalized[key] = false;
      } else {
        normalized[key] = trimmed;
      }
    }
    return normalized;
  });
}

module.exports = { readExcelSheet };
