import * as XLSX from 'xlsx';
import path from 'path';
import { TestRow } from '../types';

const DATA_FILE =
  process.env.TEST_DATA_FILE ?? path.resolve(__dirname, '../../src/data/excel/testdata.xlsx');

export function readSheet(sheetName: string): TestRow[] {
  const wb = XLSX.readFile(DATA_FILE);

  if (!wb.SheetNames.includes(sheetName)) {
    throw new Error(
      `Sheet "${sheetName}" not found in ${DATA_FILE}. Available sheets: ${wb.SheetNames.join(', ')}`
    );
  }

  const ws = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<TestRow>(ws, { defval: '' });

  if (rows.length === 0) {
    throw new Error(`Sheet "${sheetName}" has no data rows`);
  }

  return rows;
}

export function listSheets(): string[] {
  const wb = XLSX.readFile(DATA_FILE);
  return wb.SheetNames;
}
