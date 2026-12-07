import { describe, expect, it } from 'vitest';
import { closeState, dayCell, dayLabel, itemStatus, planState, sortItems, matrixItems, legacyPriority, urgencyOf } from './logic';

describe('3K hằng ngày', () => {
  it('đúng hạn / lập muộn / quá hạn chưa lập / không lập; ngày nghỉ không tính', () => {
    const due = '2026-12-04T01:30:00Z'; // 08:30 VN
    const before = Date.parse('2026-12-04T01:00:00Z'), after = Date.parse('2026-12-04T03:00:00Z');
    const lastMinute = Date.parse('2026-12-04T16:59:00Z'), nextDay = Date.parse('2026-12-04T17:00:00Z'); // 23:59 / 0h VN
    expect(planState(null, due, true, before)).toBe('pending');
    expect(planState(null, due, true, after)).toBe('overdue');
    expect(planState(null, due, true, lastMinute)).toBe('overdue');
    expect(planState(null, due, true, nextDay)).toBe('missed');
    expect(planState(null, due, false, after)).toBe('off');
    expect(planState('2026-12-03T14:00:00Z', due, true, after)).toBe('planned');
    expect(planState('2026-12-04T01:31:00Z', due, true, after)).toBe('late');
    expect(planState('2026-12-04T01:31:00Z', due, true, nextDay)).toBe('late');
    expect(planState('2026-12-04T01:31:00Z', due, false, after)).toBe('off');
  });
  it('tổng kết: đúng hạn / muộn / không tổng kết', () => {
    const due = '2026-12-04T17:00:00Z';
    expect(closeState('2026-12-04T16:59:00Z', due)).toBe('on_time');
    expect(closeState('2026-12-04T17:05:00Z', due)).toBe('late');
    expect(closeState(null, due, true, Date.parse('2026-12-04T18:00:00Z'))).toBe('missing');
    expect(closeState(null, due, true, Date.parse('2026-12-04T10:00:00Z'))).toBe('pending');
  });
  it('trạng thái việc và ô lịch', () => {
    expect(itemStatus({ kind: 'increase', pct: 120, current: 12, start_value: 0 })).toBe('over');
    expect(itemStatus({ kind: 'increase', pct: 0, current: 0, start_value: 0 })).toBe('todo');
    expect(itemStatus({ kind: 'max', pct: 100, current: 1, start_value: 0, result_at: 'x' })).toBe('pass');
    expect(dayCell('planned', 'on_time')).toContain('emerald-500');
    expect(dayCell('missed', 'missing')).toContain('red-500');
    expect(dayCell('late', 'on_time')).toContain('amber-400');
    expect(dayCell('late', 'pending')).toContain('amber-300');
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

describe('3K hai trục', () => {
  it('maps legacy data without guessing focus urgency', () => {
    expect(urgencyOf({priority:'focus'})).toBe('medium');
    expect(urgencyOf({priority:'high'})).toBe('high');
    expect(urgencyOf({priority:'low'})).toBe('low');
  });
  it('places every task in exactly one of six cells', () => {
    const importance = ['focus','normal'] as const, urgency = ['low','medium','high'] as const;
    const rows = importance.flatMap(i => urgency.map(u => ({id:i+u, priority:legacyPriority(i,u), urgency:u, created_at:'1'})));
    expect(importance.flatMap(i => urgency.flatMap(u => matrixItems(rows,i,u).map(x=>x.id)))).toEqual(rows.map(x=>x.id));
    expect(sortItems(rows).map(x=>x.id)).toEqual(['focushigh','focusmedium','focuslow','normalhigh','normalmedium','normallow']);
  });
});
