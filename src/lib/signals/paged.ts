import { supabase } from '@/integrations/supabase/client';
import { compileDetail, type DetailSearch, timeBounds, type ListFilter } from './report';
import { needGroupsOf, todayKey, type Signal, type LastNote } from './catalog';
import type { SignalSort, WorkQuick } from './potential';
import { signalRead } from './readRequest';

export interface ListRow extends Signal { note_count: number; last_note: LastNote | null }
export interface ListCounts { total: number; status: Record<string,number>; needs: Record<string,number>; sales: string[]; creators: string[]; mine: {waiting:number;active:number;quoted:number;won:number} }
export const listParams = (f: ListFilter, work: WorkQuick) => {
  const [from,to] = timeBounds(f,todayKey());
  return {...f,from,to,work};
};
export async function signalPage(filter: Record<string,unknown>, sort: SignalSort, offset: number, limit: number, signal?: AbortSignal): Promise<{rows:ListRow[]}> {
  const request = supabase.rpc('signal_list_page',{_filter:filter as never,_sort:sort,_offset:offset,_limit:limit});
  const {data,error}=await signalRead(s=>request.abortSignal(s),signal);
  if(error)throw error;
  if(!data||!Array.isArray((data as unknown as {rows:unknown}).rows))throw new Error('Không nhận được danh sách Tín hiệu. Vui lòng thử tải lại.');
  return data as unknown as {rows:ListRow[]};
}
export async function signalCounts(filter: Record<string,unknown>,signal?:AbortSignal): Promise<ListCounts> {
  const {data,error}=await signalRead(s=>supabase.rpc('signal_list_counts',{_filter:filter as never}).abortSignal(s),signal);
  if(error)throw error;
  if(!data||typeof (data as unknown as ListCounts).total!=='number')throw new Error('Không nhận được số liệu Tín hiệu. Vui lòng thử tải lại.');
  return data as unknown as ListCounts;
}
export async function signalById(id:string): Promise<Signal|null> {
  const [{data,error},{data:links,error:linkError}]=await Promise.all([
    supabase.from('opportunity_signals').select('*').eq('id',id).maybeSingle(),
    supabase.from('signal_label_links').select('label_id').eq('signal_id',id),
  ]);
  if(error)throw error;if(linkError)throw linkError;
  return data?{...data,label_ids:(links??[]).map(l=>l.label_id)} as Signal:null;
}
export async function saveNote(id:string,requestId:string,note:string) {
  const {data,error}=await supabase.rpc('signal_note_save',{_id:id,_request_id:requestId,_note:note});
  if(error)throw error;return data;
}
export async function changeToken(signal?:AbortSignal) {
  const {data,error}=await signalRead(s=>supabase.rpc('signal_change_token').abortSignal(s),signal);if(error)throw error;return data;
}

// Each entry is scoped to the user, the server filters and the requested sort.
// Keywords, status and group are local facets of the same ordered snapshot.
export function detailSource(params: ReturnType<typeof listParams>) {
  const {detail, quick, needGroup, ...rest} = params;
  return {...rest, quick:'all'};
}

export async function readDetailSource(base: Record<string, unknown>, sort: SignalSort, signal: AbortSignal, estimate?: number) {
  const rows: ListRow[] = [];
  const seen = new Set<string>();
  const size = 50;
  for (let offset = 0; ; ) {
    // Counts are a scheduling hint only. Stop on an actual short page.
    const width = estimate == null ? 3 : Math.max(1, Math.min(3, Math.ceil((estimate-offset)/size)));
    const batch = await Promise.all(Array.from({length:width}, (_, i) =>
      signalPage(base, sort, offset+i*size, size, signal)));
    for (const page of batch) {
      for (const row of page.rows) {
        if (!seen.has(row.id)) {
          seen.add(row.id);
          rows.push(row);
        }
      }
      if (page.rows.length < size) return {rows};
      offset += size;
    }
  }
}

export function searchSignalDetails(source: ListRow[], detail: DetailSearch, quick: ListFilter['quick'], needGroup?: string) {
  const matches = compileDetail(detail);
  const rows: ListRow[] = [];
  const status: Record<string,number> = Object.create(null);
  const needs: Record<string,number> = Object.create(null);
  status.all = needs.all = 0;
  for (const row of source) {
    if (!matches(row.need_detail ?? null)) continue;
    const groups = new Set(needGroupsOf(row));
    const inGroup = !needGroup || groups.has(needGroup);
    const key = row.status ?? 'unassigned';
    const inStatus = quick === 'all' || (quick === 'unassigned' ? !row.assigned_to && !row.status : quick === row.status);
    if (inGroup) {
      status.all++;
      status[key] = (status[key] ?? 0) + 1;
    }
    if (inStatus) {
      needs.all++;
      for (const group of groups) needs[group] = (needs[group] ?? 0) + 1;
      if (inGroup) rows.push(row);
    }
  }
  return {rows, facets:{total:rows.length, status, needs}};
}
