// DEMO MODE: predefined answers. Replace `answer()` with a server-side AI call later.
export const SUGGESTIONS = [
  "EBITDA là gì và khác gì lợi nhuận ròng?",
  "Giải thích công thức WACC từng bước",
  "Vì sao Fed tăng lãi suất thì chứng khoán giảm?",
  "Lạm phát được đo như thế nào?",
  "So sánh P/E và EV/EBITDA",
];
const R: { keys: string[]; text: string; concepts: string[] }[] = [
  { keys: ["ebitda"], concepts: ["ebitda", "gia-tri-doanh-nghiep"], text: "EBITDA (lợi nhuận trước lãi vay, thuế và khấu hao) đo hiệu quả hoạt động cốt lõi.\n\nKhác biệt với lợi nhuận ròng:\n• Lợi nhuận ròng đã trừ lãi vay, thuế, khấu hao.\n• EBITDA bỏ qua các khoản đó nên dễ so sánh giữa doanh nghiệp có cơ cấu vốn khác nhau.\n\nVí dụ: EBIT 80 tỷ + khấu hao 30 tỷ = EBITDA 110 tỷ. Lưu ý: EBITDA không phản ánh nhu cầu đầu tư tài sản cố định." },
  { keys: ["wacc"], concepts: ["wacc", "dcf"], text: "WACC = E/V·Re + D/V·Rd·(1 − T).\n\nBước 1: Xác định tỷ trọng vốn chủ (E/V) và nợ (D/V).\nBước 2: Ước tính chi phí vốn chủ Re (thường bằng CAPM).\nBước 3: Lấy chi phí nợ Rd và nhân (1 − T) vì lãi vay được khấu trừ thuế.\nBước 4: Cộng có trọng số.\n\nVí dụ: 60% × 14% + 40% × 8% × 0,8 = 10,96%." },
  { keys: ["fed", "lãi suất", "lai suat"], concepts: ["lai-suat", "chinh-sach-tien-te", "dcf"], text: "Khi Fed tăng lãi suất:\n1. Tỷ lệ chiết khấu tăng → giá trị hiện tại của lợi nhuận tương lai giảm → định giá cổ phiếu thấp hơn.\n2. Chi phí vay tăng → lợi nhuận doanh nghiệp chịu áp lực.\n3. Trái phiếu và tiền gửi hấp dẫn hơn → một phần dòng tiền rời cổ phiếu.\n\nCổ phiếu tăng trưởng thường nhạy cảm nhất vì giá trị của chúng nằm xa trong tương lai." },
  { keys: ["lạm phát", "lam phat", "cpi"], concepts: ["lam-phat", "chinh-sach-tien-te"], text: "Lạm phát thường được đo bằng chỉ số giá tiêu dùng (CPI): chi phí của một giỏ hàng hóa đại diện so với kỳ gốc.\n\nLạm phát = (CPI kỳ này − CPI kỳ trước) / CPI kỳ trước.\n\nVí dụ: CPI từ 120 lên 124,2 → lạm phát 3,5%. Ngân hàng trung ương còn theo dõi lạm phát cơ bản, loại trừ năng lượng và lương thực." },
  { keys: ["p/e", "pe", "ev/ebitda"], concepts: ["pe", "gia-tri-doanh-nghiep", "ebitda"], text: "P/E = Giá / EPS — định giá phần vốn chủ, chịu ảnh hưởng của đòn bẩy và thuế.\nEV/EBITDA = Giá trị doanh nghiệp / EBITDA — định giá toàn bộ doanh nghiệp, trung lập với cơ cấu vốn.\n\nDùng P/E cho doanh nghiệp ổn định, ít nợ; dùng EV/EBITDA khi so sánh doanh nghiệp có mức nợ khác nhau hoặc trong M&A." },
];
export function answer(q: string) {
  const s = q.toLowerCase();
  const hit = R.find((r) => r.keys.some((k) => s.includes(k)));
  return hit ?? { text: "Trong chế độ demo, trợ lý chỉ có câu trả lời mẫu cho một số chủ đề: EBITDA, WACC, lãi suất & Fed, lạm phát, P/E và EV/EBITDA. Hãy thử một câu hỏi gợi ý, hoặc tra cứu trong Knowledge Hub.", concepts: ["gdp", "npv"] };
}
