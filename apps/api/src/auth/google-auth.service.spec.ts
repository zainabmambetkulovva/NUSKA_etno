import { cleanEnvValue } from './google-auth.service';

describe('cleanEnvValue', () => {
  it('keeps a clean value', () => {
    expect(cleanEnvValue('GOCSPX-abc123')).toBe('GOCSPX-abc123');
  });

  it('removes spaces and line breaks around a pasted value', () => {
    expect(cleanEnvValue('  GOCSPX-abc123\n')).toBe('GOCSPX-abc123');
  });

  it('removes one pair of surrounding quotes', () => {
    expect(cleanEnvValue('"GOCSPX-abc123"')).toBe('GOCSPX-abc123');
    expect(cleanEnvValue(" 'GOCSPX-abc123' ")).toBe('GOCSPX-abc123');
  });

  it('turns empty or missing values into undefined', () => {
    expect(cleanEnvValue('')).toBeUndefined();
    expect(cleanEnvValue('   ')).toBeUndefined();
    expect(cleanEnvValue('""')).toBeUndefined();
    expect(cleanEnvValue(undefined)).toBeUndefined();
  });
});
