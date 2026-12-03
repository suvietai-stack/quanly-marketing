import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type CenterPlanArea = 'b2b' | 'distribution' | 'showroom' | 'marketing';
export type CenterPlanPeriod = 'month' | 'quarter' | 'year';
export type CenterPlanAccess = Record<CenterPlanArea, boolean>;
export type CenterPlanStatus = 'missing' | 'draft' | 'submitted' | 'changes' | 'resubmitted';
export type CenterPlanPhase = 'none' | 'not_open' | 'open' | 'overdue' | 'closed';
export interface CenterPlanResult { rows: CenterPlanRow[]; phase: CenterPlanPhase; server_now: string }

export interface CenterPlanRow {
  id: string | null;
  user_id: string;
  employee_name: string;
  unit_id: string;
  unit_name: string;
  can_review: boolean;
  status: CenterPlanStatus;
  late_status: 'pending' | 'approved' | 'rejected' | 'used' | null;
  late_request_id: string | null;
  late_reason: string | null;
  url: string | null;
  notes: string | null;
  revision: number;
  first_submitted_at: string | null;
  last_submitted_at: string | null;
  review_comment: string | null;
  updated_at: string | null;
}

export const CENTER_PLAN_STATUS: Record<CenterPlanStatus, string> = {
  missing: 'Chưa nộp',
  draft: 'Bản nháp',
  submitted: 'Đã nộp',
  changes: 'Cần chỉnh sửa',
  resubmitted: 'Đã nộp lại',
};

export async function centerPlanAccessRead(): Promise<CenterPlanAccess> {
  const { data, error } = await supabase.rpc('center_plan_access' as never);
  if (error) throw error;
  const result = data as unknown as Partial<CenterPlanAccess> | null;
  return { b2b: result?.b2b === true, distribution: result?.distribution === true, showroom: result?.showroom === true, marketing: result?.marketing === true };
}
export function centerPlanAccessQuery(uid: string) {
  return queryOptions({
    queryKey: ['center-plan-access', uid],
    queryFn: centerPlanAccessRead,
    staleTime: 60_000,
    retry: 1,
    refetchOnWindowFocus: true,
  });
}
export function centerPlanRowsQuery(uid: string, area: CenterPlanArea, kind: CenterPlanPeriod, year: number, period: number) {
  return queryOptions({
    queryKey: ['center-plans', uid, area, kind, year, period],
    queryFn: async (): Promise<CenterPlanResult> => {
      const { data, error } = await supabase.rpc('center_plan_read' as never, {
        _center: area, _period_kind: kind, _year: year, _period: period,
      } as never);
      if (error) throw error;
      const result = data as unknown as CenterPlanResult | null;
      if (!result || !Array.isArray(result.rows)) throw new Error('Dữ liệu kế hoạch không hợp lệ.');
      return result;
    },
    staleTime: 15_000,
    retry: 1,
  });
}
export async function centerPlanSave(args: {
  area: CenterPlanArea; kind: CenterPlanPeriod; year: number; period: number;
  url: string; notes: string; submit: boolean; revision: number;
}) {
  const { data, error } = await supabase.rpc('center_plan_save' as never, {
    _center: args.area, _period_kind: args.kind, _year: args.year,
    _period: args.period, _url: args.url, _notes: args.notes,
    _submit: args.submit, _expected_revision: args.revision,
  } as never);
  if (error) throw error;
  return data;
}
export async function centerPlanRequestRevision(id: string, comment: string, revision: number) {
  const { error } = await supabase.rpc('center_plan_request_revision' as never, {
    _id: id, _comment: comment, _expected_revision: revision,
  } as never);
  if (error) throw error;
}

export async function centerPlanRequestLate(args: {area: CenterPlanArea; kind: CenterPlanPeriod; year: number; period: number; reason: string}) {
  const {error} = await supabase.rpc('center_plan_late_request' as never, {
    _center: args.area, _period_kind: args.kind, _year: args.year,
    _period: args.period, _reason: args.reason,
  } as never);
  if (error) throw error;
}
export async function centerPlanReviewLate(id: string, approve: boolean, comment: string) {
  const {error} = await supabase.rpc('center_plan_late_review' as never, {
    _id: id, _approve: approve, _comment: comment,
  } as never);
  if (error) throw error;
}
