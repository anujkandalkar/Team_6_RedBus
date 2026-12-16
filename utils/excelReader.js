const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');

function findTrainWorkbook(testCaseId) {
  const trainDataDir = path.resolve(process.cwd(), 'test-data', 'trains');
  const files = fs.readdirSync(trainDataDir).filter((file) => file.endsWith('.xlsx'));
  const preferredNames = [`${testCaseId}.xlsx`, `Parameterized_Data.xlsx`, 'fetched_test_data.xlsx'];

  for (const name of preferredNames) {
    if (files.includes(name)) return path.join(trainDataDir, name);
  }

  for (const file of files) {
    const workbook = XLSX.readFile(path.join(trainDataDir, file));
    if (workbook.SheetNames.some((sheetName) => sheetName.toUpperCase().includes(testCaseId))) {
      return path.join(trainDataDir, file);
    }
  }

  const fallback = files.find((file) => /parameterized/i.test(file));
  return fallback ? path.join(trainDataDir, fallback) : null;
}

function loadParameterizedRows(testCaseId) {
  const workbookPath = findTrainWorkbook(testCaseId);
  if (!workbookPath) return [];

  const workbook = XLSX.readFile(workbookPath);
  const matchingSheet = workbook.SheetNames.find(
    (sheetName) => sheetName.toUpperCase().includes(testCaseId)
  );
  const sheetName = matchingSheet || workbook.SheetNames.find((name) => {
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[name], { defval: '', raw: false });
    return rows.some((row) => String(row.TestCaseId || row.TestCaseID || row.TC_ID || '').toUpperCase() === testCaseId);
  }) || workbook.SheetNames[0];

  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '', raw: false });
  return rows.filter((row) => {
    const runFlag = row.RunFlag ?? row.Enabled ?? row.enabled;
    if (runFlag === undefined || runFlag === null || runFlag === '') return true;
    const normalized = String(runFlag).trim().toLowerCase();
    return normalized === 'yes' || normalized === 'true' || normalized === '1';
  }).filter((row) => {
    const rowTestCaseId = row.TestCaseId || row.TestCaseID || row.TC_ID || testCaseId;
    return String(rowTestCaseId).toUpperCase() === testCaseId;
  });
}

module.exports = { loadParameterizedRows };
