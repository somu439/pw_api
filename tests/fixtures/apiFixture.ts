import { test as base } from '@playwright/test';
import { getBearerToken } from '../../src/auth/tokenManager';

type ApiFixtures = {
  token: string;
};

export const test = base.extend<ApiFixtures>({
  token: async ({ request }, use) => {
    const token = await getBearerToken(request);
    await use(token);
  },
});

export { expect } from '@playwright/test';
