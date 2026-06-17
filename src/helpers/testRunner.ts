import { test, expect } from '../../tests/fixtures/apiFixture';
import { readSheet } from './excelReader';
import { buildRequest, getResponseAssertions } from './requestBuilder';
import { get as lodashGet } from 'lodash';

export function createApiTestSuite(sheetName: string): void {
  const rows = readSheet(sheetName);

  for (const row of rows) {
    test(
      `${row.testId} | ${row.description}`,
      {
        tag: row.tags
          ? row.tags.toString().split(',').map((t: string) => `@${t.trim()}`)
          : [],
      },
      async ({ request, token }) => {
        const req = buildRequest(row, token);
        const method = row.method.toLowerCase() as 'get' | 'post' | 'put' | 'patch' | 'delete';

        const res = await request[method](req.url, {
          headers: req.headers,
          data: req.data,
        });

        expect(res.status(), `[${row.testId}] Expected status ${row.expectedStatus}`).toBe(
          Number(row.expectedStatus)
        );

        const assertions = getResponseAssertions(row);
        if (assertions.length > 0) {
          const body = await res.json();
          for (const { path, expected } of assertions) {
            const actual = lodashGet(body, path);
            expect(
              actual,
              `[${row.testId}] $.response.${path} expected "${expected}" got "${actual}"`
            ).toBe(expected);
          }
        }
      }
    );
  }
}
