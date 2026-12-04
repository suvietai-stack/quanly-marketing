import { describe, expect, it } from 'vitest';
import { krProgress, fmtKrValue, checkinWeeks, isLate, monthElapsedPct, monthLabel, progressPct, vnToday, weekDeadline, weekStart, weekState, weeksOfMonth,
  cycleElapsedPct, cycleLabel, daysUntil, dueInfo, kgCheckinWeeks, overlaps, cyclePresets } from './logic';

describe('Marketing OKR date rules (Vietnam time)', () => {
  it('uses Vietnam date around UTC midnight', () => {
    expect(vnToday(new Date('2026-12-06T16:59:00Z'))).toBe('2026-12-06');
    expect(vnToday(new Date('2026-12-06T17:00:00Z'))).toBe('2026-12-07');
  });

  it('weeks start on Monday', () => {
    expect(weekStart('2026-12-03')).toBe('2026-11-30'); // Thursday
    expect(weekStart('2026-12-06')).toBe('2026-11-30'); // Sunday
    expect(weekStart('2026-12-07')).toBe('2026-12-07'); // Monday
  });

  it('deadline is 20:00 Sunday Vietnam time', () => {
    expect(weekDeadline('2026-11-30').toISOString()).toBe('2026-12-06T13:00:00.000Z');
    expect(isLate('2026-11-30', new Date('2026-12-06T12:59:59Z'))).toBe(false);
    expect(isLate('2026-11-30', new Date('2026-12-06T13:00:01Z'))).toBe(true);
  });

  it('lists every check-in week overlapping the month', () => {
    expect(weeksOfMonth('2026-12-01')).toEqual(['2026-11-30', '2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28']);
    expect(monthLabel('2026-12-01')).toBe('Tháng 12/2026');
  });

  it('allows this week and last week, only inside the month', () => {
    expect(checkinWeeks('2026-12-01', '2026-12-08')).toEqual(['2026-12-07', '2026-11-30']);
    expect(checkinWeeks('2026-12-01', '2026-12-02')).toEqual(['2026-11-30']);
    expect(checkinWeeks('2026-11-01', '2026-12-08')).toEqual(['2026-11-30']); // week overlaps both months
    expect(checkinWeeks('2026-10-01', '2026-12-08')).toEqual([]);
  });

  it('caps progress at 100 and measures elapsed month', () => {
    expect(progressPct(40, 120)).toBe(33.3);
    expect(progressPct(150, 100)).toBe(100);
    expect(monthElapsedPct('2026-12-01', '2026-12-31')).toBe(100);
    expect(monthElapsedPct('2026-12-01', '2026-11-20')).toBe(0);
  });

  it('derives weekly check-in state from all KRs', () => {
    const krs = ['a', 'b'];
    const ci = [{ kr_id: 'a', week_start: '2026-11-30', is_late: false }];
    expect(weekState('2026-11-30', krs, ci, new Date('2026-12-05T00:00:00Z'))).toBe('upcoming');
    expect(weekState('2026-11-30', krs, ci, new Date('2026-12-07T00:00:00Z'))).toBe('missing');
    expect(weekState('2026-11-30', krs, [...ci, { kr_id: 'b', week_start: '2026-11-30', is_late: true }])).toBe('late');
    expect(weekState('2026-11-30', krs, [...ci, { kr_id: 'b', week_start: '2026-11-30', is_late: false }])).toBe('done');
  });

  it('computes progress per measurement kind', () => {
    expect(krProgress('increase', 0, 100, 35)).toBe(35);
    expect(krProgress('money', 0, 200_000_000, 250_000_000)).toBe(100);
    expect(krProgress('decrease', 50_000, 30_000, 40_000)).toBe(50);
    expect(krProgress('decrease', 50_000, 30_000, 60_000)).toBe(0);
    expect(krProgress('percent', 10, 15, 12.5)).toBe(50);
    expect(krProgress('done', 0, 1, 0)).toBe(0);
    expect(krProgress('budget', 0, 30_000_000, 12_000_000)).toBe(100);
    expect(krProgress('budget', 0, 30_000_000, 40_000_000)).toBe(75);
    expect(krProgress('max', 0, 50_000, 0)).toBe(0);
    expect(krProgress('max', 0, 50_000, 62_500)).toBe(80);
    expect(krProgress('ratio', 0, 4, 3)).toBe(75);
    expect(krProgress('checklist', 0, 4, 2)).toBe(50);
    expect(krProgress('done', 0, 1, 1)).toBe(100);
    expect(fmtKrValue('done', 1)).toBe('Đã xong');
    expect(fmtKrValue('percent', 12.5)).toBe('12,5%');
  });
});

describe('KG theo chu kỳ', () => {
  it('nhãn khoảng ngày và số ngày còn lại', () => {
    expect(cycleLabel('2026-12-15', '2027-01-20', '2026-12-04')).toBe('15/12 → 20/1/2027');
    expect(daysUntil('2026-12-07', '2026-12-04')).toBe(3);
  });
  it('thời gian đã trôi qua tính cả hôm nay', () => {
    expect(cycleElapsedPct('2026-12-01', '2026-12-10', '2026-12-05')).toBe(50);
    expect(cycleElapsedPct('2026-12-10', '2026-12-20', '2026-12-05')).toBe(0);
    expect(cycleElapsedPct('2026-11-01', '2026-11-30', '2026-12-05')).toBe(100);
  });
  it('KG vắt tháng vẫn hiện ở cả hai tháng', () => {
    expect(overlaps('2026-12-15', '2027-01-20', '2026-12-01', '2026-12-31')).toBe(true);
    expect(overlaps('2026-12-15', '2027-01-20', '2027-01-01', '2027-01-31')).toBe(true);
    expect(overlaps('2026-12-15', '2027-01-20', '2027-02-01', '2027-02-28')).toBe(false);
  });
  it('nhãn hạn KF', () => {
    expect(dueInfo('2026-12-02', 40, '2026-12-04')).toMatchObject({ label: 'Quá hạn 2 ngày', tone: 'overdue' });
    expect(dueInfo('2026-12-04', 40, '2026-12-04')).toMatchObject({ label: 'Hạn hôm nay', tone: 'soon' });
    expect(dueInfo('2026-12-07', 40, '2026-12-04')).toMatchObject({ label: 'Còn 3 ngày', tone: 'soon' });
    expect(dueInfo('2026-12-20', 40, '2026-12-04')).toMatchObject({ label: 'Hạn 20/12', tone: 'later' });
    expect(dueInfo('2026-12-02', 100, '2026-12-04').tone).toBe('done');
  });
  it('tuần tự đánh giá nằm trong thời gian KG', () => {
    expect(kgCheckinWeeks('2026-12-01', '2026-12-31', '2026-12-08')).toEqual(['2026-12-07', '2026-11-30']);
    expect(kgCheckinWeeks('2026-12-08', '2026-12-31', '2026-12-08')).toEqual(['2026-12-07']);
  });
  it('gợi ý khoảng thời gian', () => {
    const p = cyclePresets('2026-12-01', '2026-12-04');
    expect(p.find((x) => x.key === 'month')).toMatchObject({ start: '2026-12-01', end: '2026-12-31' });
    expect(p.find((x) => x.key === '2w')).toMatchObject({ start: '2026-12-04', end: '2026-12-17' });
    expect(p.find((x) => x.key === 'quarter')).toMatchObject({ start: '2026-10-01', end: '2026-12-31' });
  });
});
