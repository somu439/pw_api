import fs from 'fs';
import path from 'path';

const TEMPLATES_DIR =
  process.env.TEMPLATES_DIR ?? path.resolve(__dirname, '../../src/data/templates');

export function loadTemplate(templateFile: string): Record<string, unknown> {
  const filePath = path.resolve(TEMPLATES_DIR, templateFile);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Template file not found: ${filePath}`);
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw);
}
