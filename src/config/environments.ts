import { EnvConfig } from '../types';

const authType = (process.env.AUTH_TYPE ?? 'bearer') as 'bearer' | 'cookie';
const tokenField = process.env.TOKEN_FIELD ?? 'access_token';

const configs: Record<string, EnvConfig> = {
  dev: {
    baseUrl: process.env.BASE_URL_DEV ?? '',
    authUrl: process.env.AUTH_URL_DEV ?? '',
    username: process.env.USERNAME_DEV ?? '',
    password: process.env.PASSWORD_DEV ?? '',
    authType,
    tokenField,
  },
  staging: {
    baseUrl: process.env.BASE_URL_STAGING ?? '',
    authUrl: process.env.AUTH_URL_STAGING ?? '',
    username: process.env.USERNAME_STAGING ?? '',
    password: process.env.PASSWORD_STAGING ?? '',
    authType,
    tokenField,
  },
  prod: {
    baseUrl: process.env.BASE_URL_PROD ?? '',
    authUrl: process.env.AUTH_URL_PROD ?? '',
    username: process.env.USERNAME_PROD ?? '',
    password: process.env.PASSWORD_PROD ?? '',
    authType,
    tokenField,
  },
};

export const getConfig = (): EnvConfig => {
  const env = process.env.ENV ?? 'dev';
  const config = configs[env];
  if (!config) throw new Error(`Unknown environment: "${env}". Valid values: ${Object.keys(configs).join(', ')}`);
  return config;
};
