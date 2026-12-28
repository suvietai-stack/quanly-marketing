import { expect, it, vi } from 'vitest';
import { detailSource, readDetailSource, searchSignalDetails } from './paged';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({supabase:{rpc}}));

it('reuses a ranked snapshot across keywords and facets, even with stale counts', async () => {
  const data = Array.from({length: 161}, (_,i) => ({
    id: String(i), need_detail: i < 150 ? 'ly' : 'Ấm chén in logo',
    need_groups: [i === 150 ? 'B' : 'A'], status: i === 151 ? 'won' : 'waiting',
  }));
  rpc.mockImplementation((_, { _offset, _limit }) => ({
    abortSignal: async () => ({ data:{rows:data.slice(_offset,_offset+_limit)}, error:null }),
  }));
  const filter = detailSource({quick:'waiting',work:'all',time:'',needGroup:'A',
    detail:{mode:'any',text:'ly'},from:undefined,to:undefined});
  expect(filter).toEqual({quick:'all',work:'all',time:'',from:undefined,to:undefined});
  const {rows} = await readDetailSource(filter,'work',new AbortController().signal,125);
  expect(rows.map(r=>r.id)).toEqual(data.map(r=>r.id));
  const hits = searchSignalDetails(rows,{mode:'all',text:'am chen,logo'},'waiting','A');
  expect(hits.facets.total).toBe(9);
  expect(hits.facets.needs.all).toBe(10);
  expect(hits.facets.status.all).toBe(10);
  expect(searchSignalDetails(rows,{mode:'any',text:'ly'},'all').rows).toHaveLength(150);
  expect(rpc).toHaveBeenCalledTimes(4);
});
