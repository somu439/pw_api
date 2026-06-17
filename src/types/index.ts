export interface TestRow {
  testId: string;
  description: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  endpoint: string;
  expectedStatus: number;
  tags: string;
  templateFile?: string;
  [jsonPath: string]: string | number | undefined;
}

export interface EnvConfig {
  baseUrl: string;
  authUrl: string;
  username: string;
  password: string;
  /** How to send the token: 'bearer' → Authorization: Bearer <token>, 'cookie' → Cookie: token=<token> */
  authType: 'bearer' | 'cookie';
  /** JSON field name in the auth response that contains the token (e.g. "token", "access_token") */
  tokenField: string;
}

export interface TokenResponse {
  token: string;
}

export interface RequestOptions {
  url: string;
  method: string;
  headers: Record<string, string>;
  data?: Record<string, unknown>;
}
