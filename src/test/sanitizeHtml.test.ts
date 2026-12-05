import { describe, expect, it } from 'vitest';
import { stripHtml } from '../utils/sanitizeHtml';

describe('stripHtml', () => {
  it('removes HTML tags and normalizes whitespace', () => {
    const raw = '<p><b>Severance</b> follows <i>Mark</i> &amp; his team&#39;s work&nbsp;life.</p>';
    expect(stripHtml(raw)).toBe("Severance follows Mark & his team's work life.");
  });

  it('returns an empty string for null or undefined input', () => {
    expect(stripHtml(null)).toBe('');
    expect(stripHtml(undefined)).toBe('');
    expect(stripHtml('')).toBe('');
  });
});
