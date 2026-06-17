import { APIRequestContext } from '@playwright/test';
import { getConfig } from '../config/environments';

let cachedToken: string | null = null;
let tokenExpiry = 0;
const TOKEN_TTL_MS = 10 * 60 * 1000;

export async function getBearerToken(request: APIRequestContext): Promise<string> {
  if (cachedToken && Date.now() < tokenExpiry) return cachedToken;

  const { authUrl, username, password, tokenField } = getConfig();

  const res = await request.post(authUrl, {
    data: { username, password },
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok()) {
    throw new Error(`Auth failed: ${res.status()} ${await res.text()}`);
  }

  const body = await res.json();
  const token: string = body[tokenField];
  if (!token) throw new Error(`Token field "${tokenField}" not found in auth response: ${JSON.stringify(body)}`);

  cachedToken = token;
  tokenExpiry = Date.now() + TOKEN_TTL_MS;
  return cachedToken;
}

export function clearTokenCache(): void {
  cachedToken = null;
  tokenExpiry = 0;
}
