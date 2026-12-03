import { describe, expect, it } from 'vitest';
import { closeTiming, dayLabel, planState, sortItems } from './logic';

describe('3K hằng ngày', () => {
  it('trước 8h30 phải có việc, qua mốc chưa có là không lập kế hoạch', () => {
    const due = '2026-12-04T01:30:00Z'; // 08:30 VN
    const before = Date.parse('2026-12-04T01:00:00Z'), after = Date.parse('2026-12-04T03:00:00Z');
    expect(planState(null, due, before)).toBe('pending');
    expect(planState(null, due, after)).toBe('missed');
    expect(planState('2026-12-03T14:00:00Z', due, after)).toBe('planned');
    expect(planState('2026-12-04T01:30:00Z', due, after)).toBe('planned');
    expect(planState('2026-12-04T01:31:00Z', due, after)).toBe('missed');
  });
  it('chốt sau 24h là chốt muộn', () => {
    const due = '2026-12-04T17:00:00Z'; // 24:00 VN ngày 04/12
    expect(closeTiming('2026-12-04T16:59:00Z', due)).toBe('on_time');
    expect(closeTiming('2026-12-04T17:05:00Z', due)).toBe('late');
  });
  it('xếp Trọng tâm > Cao > Vừa > Thấp, cùng mức theo giờ tạo', () => {
    const r = sortItems([
      { id: 'a', priority: 'low' as const, created_at: '1' }, { id: 'b', priority: 'high' as const, created_at: '2' },
      { id: 'c', priority: 'focus' as const, created_at: '3' }, { id: 'd', priority: 'high' as const, created_at: '1' },
    ]);
    expect(r.map((x) => x.id)).toEqual(['c', 'd', 'b', 'a']);
  });
  it('nhãn ngày', () => {
    expect(dayLabel('2026-12-03', '2026-12-03')).toBe('Hôm nay · 03/12/2026');
    expect(dayLabel('2026-12-02', '2026-12-03')).toBe('Hôm qua · 02/12/2026');
    expect(dayLabel('2026-12-04', '2026-12-03')).toBe('Ngày mai · 04/12/2026');
  });
});

import { resultText, targetText } from './logic';
describe('hiển thị đo lường', () => {
  it('đủ các kiểu', () => {
    expect(resultText({ kind: 'checklist', current: 2, target: 4, unit: null })).toBe('2/4 bước');
    expect(resultText({ kind: 'max', current: 0, target: 2, unit: 'lỗi', result_at: null })).toBe('≤ 2 lỗi');
    expect(resultText({ kind: 'increase', current: 2, target: 3, unit: 'bài' })).toBe('2/3 bài');
    expect(targetText({ kind: 'decrease', start_value: 120, target: 100, unit: 'sp' })).toBe('120 sp → 100 sp');
    expect(targetText({ kind: 'max', start_value: 0, target: 30, unit: 'phút' })).toBe('Không vượt quá 30 phút');
  });
});
