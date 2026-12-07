import { Fragment, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { SHEET } from './sheet';

const KEY = (uid: string) => `k3d-guide-seen-v2:${uid}`;

/** Tự mở hướng dẫn lần đầu người dùng vào 3K (lưu theo trình duyệt, lỗi storage thì bỏ qua). */
export function useGuideOnce(uid: string) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!uid) return;
    try { if (!localStorage.getItem(KEY(uid))) { setOpen(true); localStorage.setItem(KEY(uid), '1'); } } catch { /* storage unavailable */ }
  }, [uid]);
  return [open, setOpen] as const;
}

const K = [
  { k: 'KG', name: 'Mục tiêu lớn', text: 'Cái đích có thời hạn riêng (2 tuần, 1 tháng, cả quý…). Đặt ở Mục tiêu KG, chia thành các KF (KF có thể đặt hạn) — khi lập việc 3K chọn KF để kết quả tự cộng dồn; KF sắp đến hạn tự hiện lên 3K.', ex: 'Có 200 đại lý mới trước 31/12', cls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200' },
  { k: 'KF', name: 'Việc làm hôm nay', text: 'Mỗi dòng trong 3K là một KF — hành động cụ thể bạn làm trong ngày để tiến tới KG.', ex: 'Gọi điện cho đại lý mới', cls: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200' },
  { k: 'KPI', name: 'Con số đo KF', text: 'Cách đo xem KF đạt hay chưa: Xong/Chưa, Checklist, Số lượng, Tiền, Tỷ lệ %, Không vượt quá, Giảm xuống.', ex: '30 cuộc gọi', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' },
];
const STEPS = [
  ['Trước 8h30', 'Lập kế hoạch: liệt kê các việc (KF) hôm nay, mỗi việc có KPI. Chọn 1–3 việc ⭐ Trọng tâm (mũi khoan). Bắt buộc.'],
  ['Trong ngày', 'Có việc mới thì thêm — hệ thống tự gắn nhãn Phát sinh.'],
  ['Cuối ngày', 'Bấm từng việc, nhập kết quả thực tế (con số thật, không ước lượng). Hệ thống tự tính % — vượt chỉ tiêu được ghi nhận.'],
  ['Trước 24h', 'Cập nhật kết quả từng việc. Hệ thống tự chốt đúng 24h và lấy kết quả mới nhất. Việc chưa cập nhật ghi nhận 0/chưa cập nhật tùy cách đo.'],
];
const NAMING = [
  ['Gọi data', 'Gọi 30 data mới'],
  ['Xuất hoá đơn', 'Xuất hoá đơn ngày 23/08'],
  ['Thu bill', 'Thu 5 bill quá hạn'],
  ['Quay video', 'Quay 2 video sản phẩm mới'],
  ['Làm báo cáo', 'Nộp báo cáo doanh thu tuần cho trưởng phòng'],
];
const TERMS = [
  ['Đúng hạn', 'Có ít nhất 1 việc lập trước 8h30.'],
  ['Lập muộn', 'Việc đầu tiên lập sau 8h30 — có kế hoạch nhưng không tính điểm đúng hạn.'],
  ['Quá hạn chưa lập', 'Đã qua 8h30, trong ngày vẫn chưa có việc nào.'],
  ['Không lập', 'Hết ngày vẫn không có việc nào.'],
  ['Phát sinh', 'Việc thêm sau 8h30.'],
  ['Đã tự chốt', 'Hệ thống lưu kết quả ngày lúc 24h. Không cần bấm chốt.'],
  ['Tổng kết muộn', 'Chốt sổ sau hạn.'],
  ['Chưa cập nhật', 'Việc chưa có kết quả tại thời điểm tự chốt được ghi nhận chưa cập nhật.'],
  ['Ngày nghỉ', 'Chủ nhật (hoặc theo lịch phòng) và ngày nghỉ phép đã duyệt — không tính.'],
  ['Điểm kỷ luật', 'Tỷ lệ ngày lập kế hoạch và tổng kết đúng hạn trong tháng.'],
];

export function K3Guide({ onClose }: { onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={SHEET}>
        <DialogHeader>
          <DialogTitle>3K là gì?</DialogTitle>
          <DialogDescription>Mỗi ngày trả lời rõ: làm gì, đo bằng gì, đạt bao nhiêu. 3K không phải để ghi cho có — mà để làm việc rõ mục tiêu, rõ cách làm, rõ kết quả.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="space-y-2">
            {K.map((x) => (
              <div key={x.k} className="flex gap-3 rounded-xl border p-3">
                <span className={`flex h-9 w-12 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${x.cls}`}>{x.k}</span>
                <div className="min-w-0"><p className="font-semibold">{x.name}</p><p className="text-xs text-muted-foreground">{x.text}</p>
                  <p className="mt-1 text-xs">Ví dụ: <i>{x.ex}</i></p></div>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <p className="font-semibold">Một ngày làm 3K</p>
            <ol className="space-y-2">
              {STEPS.map(([t, d], i) => (
                <li key={t} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{i + 1}</span>
                  <p><b>{t}:</b> <span className="text-muted-foreground">{d}</span></p></li>
              ))}
            </ol>
          </div>
          <div className="space-y-1.5">
            <p className="font-semibold">Hai trục phân loại</p>
            <p className="text-muted-foreground"><b>Mức độ quan trọng:</b> ⭐ Trọng tâm (tối đa 3 việc/ngày) hoặc Bình thường.</p><p className="text-muted-foreground"><b>Mức độ khẩn cấp:</b> Khẩn cấp · Cần sớm · Linh hoạt. Chọn độc lập với mức quan trọng. Mở Biểu đồ Oxy để xem 6 nhóm việc.</p>
          </div>
          <div className="space-y-1.5">
            <p className="font-semibold">Đặt tên việc đúng</p>
            <ul className="space-y-1 text-xs">
              {NAMING.map(([bad, good]) => <li key={bad}><span className="text-red-600">✗ {bad}</span> → <span className="text-emerald-700 dark:text-emerald-400">✓ {good}</span></li>)}
            </ul>
          </div>
          <div className="space-y-1.5">
            <p className="font-semibold">Quy ước</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
              {TERMS.map(([t, d]) => <Fragment key={t}><dt className="font-medium">{t}</dt><dd className="text-muted-foreground">{d}</dd></Fragment>)}
            </dl>
          </div>
        </div>
        <DialogFooter><Button className="h-11 w-full sm:w-auto" onClick={onClose}>Đã hiểu</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
