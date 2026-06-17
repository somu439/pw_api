/**
 * Run once to generate testdata.xlsx with sample booking test cases.
 * Usage: npx ts-node scripts/createTestData.ts
 */
import * as XLSX from 'xlsx';
import path from 'path';

const OUTPUT = path.resolve(__dirname, '../src/data/excel/testdata.xlsx');

// Column headers follow the JSON path convention:
//   $.body.<field>   → request body
//   $.headers.<key>  → extra request headers
//   $.response.<key> → response assertion (expected value)
const bookingHeaders = [
  'testId',
  'description',
  'method',
  'endpoint',
  '$.body.firstname',
  '$.body.lastname',
  '$.body.totalprice',
  '$.body.depositpaid',
  '$.body.bookingdates.checkin',
  '$.body.bookingdates.checkout',
  '$.body.additionalneeds',
  'expectedStatus',
  '$.response.booking.firstname',
  'tags',
];

const bookingRows = [
  {
    testId: 'TC_BK_001',
    description: 'Create booking with all fields',
    method: 'POST',
    endpoint: '/booking',
    '$.body.firstname': 'John',
    '$.body.lastname': 'Smith',
    '$.body.totalprice': 150,
    '$.body.depositpaid': 'true',
    '$.body.bookingdates.checkin': '2025-09-01',
    '$.body.bookingdates.checkout': '2025-09-05',
    '$.body.additionalneeds': 'Breakfast',
    expectedStatus: 200,
    '$.response.booking.firstname': 'John',
    tags: 'smoke,regression',
  },
  {
    testId: 'TC_BK_002',
    description: 'Create booking without additional needs',
    method: 'POST',
    endpoint: '/booking',
    '$.body.firstname': 'Jane',
    '$.body.lastname': 'Doe',
    '$.body.totalprice': 200,
    '$.body.depositpaid': 'false',
    '$.body.bookingdates.checkin': '2025-10-10',
    '$.body.bookingdates.checkout': '2025-10-15',
    '$.body.additionalneeds': '',
    expectedStatus: 200,
    '$.response.booking.firstname': 'Jane',
    tags: 'regression',
  },
  {
    testId: 'TC_BK_003',
    description: 'Get all bookings',
    method: 'GET',
    endpoint: '/booking',
    '$.body.firstname': '',
    '$.body.lastname': '',
    '$.body.totalprice': '',
    '$.body.depositpaid': '',
    '$.body.bookingdates.checkin': '',
    '$.body.bookingdates.checkout': '',
    '$.body.additionalneeds': '',
    expectedStatus: 200,
    '$.response.booking.firstname': '',
    tags: 'smoke',
  },
];

// Build worksheet from headers + rows
const wsData = [
  bookingHeaders,
  ...bookingRows.map(row => bookingHeaders.map(h => (row as Record<string, unknown>)[h] ?? '')),
];

const wb = XLSX.utils.book_new();
const ws = XLSX.utils.aoa_to_sheet(wsData);

// Auto column widths
ws['!cols'] = bookingHeaders.map(h => ({ wch: Math.max(h.length + 2, 18) }));

XLSX.utils.book_append_sheet(wb, ws, 'bookings');
XLSX.writeFile(wb, OUTPUT);

console.log(`✓ testdata.xlsx written to ${OUTPUT}`);
console.log(`  Sheets: bookings (${bookingRows.length} test rows)`);
