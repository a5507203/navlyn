import { describe, expect, it, vi } from 'vitest';
import {
  ARC_GCS_DOWNLOAD_PAGE_PATH,
  ARC_GCS_DOWNLOAD_VERSIONS,
  resolveArcGcsDownloadUrl,
  resolveArcGcsDownloadUrls,
} from './arcGcs';

describe('ARC GCS download configuration', () => {
  it('exposes the canonical download route and independent platform versions', () => {
    expect(ARC_GCS_DOWNLOAD_PAGE_PATH).toBe('/downloads/arc-gcs');
    expect(ARC_GCS_DOWNLOAD_VERSIONS).toEqual({
      windows: 'v1.0.6',
      macos: 'v1.0.6',
      android: 'v1.0.18',
    });
  });

  it('returns undefined when a download URL has not been configured', () => {
    expect(resolveArcGcsDownloadUrl(undefined, 'TEST_URL')).toBeUndefined();
    expect(resolveArcGcsDownloadUrl('   ', 'TEST_URL')).toBeUndefined();
  });

  it('accepts and normalizes absolute HTTP and HTTPS URLs', () => {
    expect(resolveArcGcsDownloadUrl(' https://downloads.example.com/arc-gcs ', 'TEST_URL'))
      .toBe('https://downloads.example.com/arc-gcs');
    expect(resolveArcGcsDownloadUrl('http://downloads.example.com/manual.pdf', 'TEST_URL'))
      .toBe('http://downloads.example.com/manual.pdf');
  });

  it('rejects invalid or unsafe download URL protocols with an explicit error', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(resolveArcGcsDownloadUrl('javascript:alert(1)', 'TEST_URL')).toBeUndefined();
    expect(resolveArcGcsDownloadUrl('not a url', 'TEST_URL')).toBeUndefined();
    expect(errorSpy).toHaveBeenCalledTimes(2);
    expect(errorSpy).toHaveBeenCalledWith(
      '[ARC GCS] TEST_URL must be an absolute HTTP(S) URL.',
    );

    errorSpy.mockRestore();
  });

  it('resolves each platform independently', () => {
    expect(
      resolveArcGcsDownloadUrls({
        windows: 'https://downloads.example.com/arc-gcs/windows.exe',
        macos: 'https://downloads.example.com/arc-gcs/macos.dmg',
        android: 'https://downloads.example.com/arc-gcs/android.apk',
      }),
    ).toEqual({
      windows: 'https://downloads.example.com/arc-gcs/windows.exe',
      macos: 'https://downloads.example.com/arc-gcs/macos.dmg',
      android: 'https://downloads.example.com/arc-gcs/android.apk',
    });
  });
});
