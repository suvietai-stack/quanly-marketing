import { expect, it } from 'vitest';
import { matchesDetail } from './report';

it('matches literal Vietnamese phrases in signal need details', () => {
  const any = { text: 'am chen, ly', mode: 'any' } as const;
  expect(matchesDetail('Đặt ẤM  CHÉN', any)).toBe(true);
  expect(matchesDetail(null, any)).toBe(false);
  expect(matchesDetail('Bình hoa', any)).toBe(false);
  expect(matchesDetail('Ly', { ...any, mode: 'all' })).toBe(false);
  expect(matchesDetail('Ly và ấm chén', { ...any, mode: 'all' })).toBe(true);
  expect(matchesDetail('Đĩa', { text: 'dia', mode: 'any' })).toBe(true);
  expect(matchesDetail('Ly', { text: '%', mode: 'any' })).toBe(false);
  expect(matchesDetail(null, { text: ' , ', mode: 'any' })).toBe(true);
});
