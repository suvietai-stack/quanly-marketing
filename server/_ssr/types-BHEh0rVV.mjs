const VALUE_KIND_LABELS = {
  money: "Tiền tệ (VNĐ)",
  count: "Số lượng"
};
const AGGREGATION_LABELS = {
  sum: "Cộng dồn",
  avg: "Bình quân",
  ratio: "Tỷ lệ"
};
const DIRECTION_LABELS = {
  higher: "Càng cao càng tốt",
  lower: "Càng thấp càng tốt"
};
const LATE_STATUS_LABELS = { pending: "Chờ duyệt", approved: "Được duyệt nộp bù", rejected: "Bị từ chối", used: "Đã nộp bù", expired: "Hết hiệu lực" };
export {
  AGGREGATION_LABELS as A,
  DIRECTION_LABELS as D,
  LATE_STATUS_LABELS as L,
  VALUE_KIND_LABELS as V
};
