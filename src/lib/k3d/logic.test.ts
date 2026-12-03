import { describe, expect, it } from 'vitest';
import { closeTiming, dayLabel, planTiming, sortItems } from './logic';

describe('3K hằng ngày', () => {
  it('lập trước mốc là đúng hạn, sau mốc là muộn', () => {
    const due = '2026-12-04T01:30:00Z'; // 08:30 VN
    expect(planTiming(null, due)).toBe('none');
    expect(planTiming('2026-12-03T14:00:00Z', due)).toBe('on_time');
    expect(planTiming('2026-12-04T01:30:00Z', due)).toBe('on_time');
    expect(planTiming('2026-12-04T01:31:00Z', due)).toBe('late');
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
