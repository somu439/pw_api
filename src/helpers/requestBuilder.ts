import { TestRow, RequestOptions } from '../types';
import { buildObjectFromPaths } from './jsonPathMapper';
import { loadTemplate } from './templateLoader';
import { getConfig } from '../config/environments';

export function buildRequest(row: TestRow, token: string): RequestOptions {
  const { baseUrl, authType } = getConfig();
  const extraHeaders = buildObjectFromPaths(row, '$.headers') as Record<string, string>;
  const baseBody = row.templateFile ? loadTemplate(row.templateFile) : {};
  const body = buildObjectFromPaths(row, '$.body', baseBody);
  const hasBody = Object.keys(body).length > 0;

  const authHeader: Record<string, string> =
    authType === 'bearer'
      ? { Authorization: `Bearer ${token}` }
      : { Cookie: `token=${token}` };

  return {
    url: `${baseUrl}${row.endpoint}`,
    method: row.method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...authHeader,
      ...extraHeaders,
    },
    data: hasBody ? body : undefined,
  };
}

export function getResponseAssertions(
  row: TestRow
): Array<{ path: string; expected: string | number }> {
  return Object.entries(row)
    .filter(([key, val]) => key.startsWith('$.response.') && val !== '')
    .map(([key, val]) => ({
      path: key.slice('$.response.'.length),
      expected: val as string | number,
    }));
}
