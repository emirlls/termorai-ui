import { describe, expect, it } from 'vitest';
import { downloadConfig, TENANT_HEADER } from './http';

describe('downloadConfig', () => {
  it('asks for the file itself, not its description as JSON', () => {
    const config = downloadConfig({ tenantId: 'workspace-1' });

    expect(config.responseType).toBe('blob');
    expect(config.headers).toMatchObject({ Accept: '*/*', [TENANT_HEADER]: 'workspace-1' });
  });

  it('still accepts any media type without a workspace', () => {
    expect(downloadConfig().headers).toEqual({ Accept: '*/*' });
  });
});
