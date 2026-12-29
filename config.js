/* ============================================================
   CẤU HÌNH CỬA HÀNG: sửa file này, lưu lại, tải lại trang là xong.
   Lưu ý: chữ đặt trong "ngoặc kép", cuối mỗi dòng có dấu phẩy.
   File này ai xem web cũng đọc được: KHÔNG để mật khẩu ở đây.
   ============================================================ */
window.SHOP = {
  ten: "Heo Thì Mart",

  // Để trống "" thì mục đó tự ẩn trên trang.
  zalo: "",        // số Zalo nhận đơn, ví dụ "09xxxxxxxx"
  dienThoai: "",   // số để khách gọi
  diaChi: "",
  gioMoCua: "",    // ví dụ "7:00 - 20:00 mỗi ngày"

  // Tiền giao hàng (đồng). mienPhiTu: 0 nghĩa là không miễn phí ship.
  phiGiao: 25000,
  mienPhiTu: 300000,

  khungGio: ["Càng sớm càng tốt", "Buổi sáng", "Buổi chiều", "Buổi tối"],
  thanhToan: ["Tiền mặt khi nhận hàng", "Chuyển khoản"],

  // Thứ tự ở đây là thứ tự nút lọc trên trang.
  danhMuc: ["Thịt cá trứng", "Rau củ quả", "Đồ khô"],

  /* SẢN PHẨM: chép nguyên một dòng { ... }, rồi sửa để thêm món mới.
     Bắt buộc: id (không trùng, không dấu), ten, gia, donVi, danhMuc
     Tùy chọn: giaCu (giá gạch ngang), moTa, anh, het: true (hết hàng) */
  sanPham: [
    { id: "ba-roi",   ten: "Ba rọi heo",      gia: 85000,  donVi: "500 g",   danhMuc: "Thịt cá trứng", moTa: "Kho, luộc hay nướng đều hợp.",      anh: "images/ba-roi.svg" },
    { id: "ca-hoi",   ten: "Cá hồi phi lê",   gia: 165000, donVi: "300 g",   danhMuc: "Thịt cá trứng", moTa: "Áp chảo với chút muối tiêu.",       anh: "images/ca-hoi.svg" },
    { id: "trung-ga", ten: "Trứng gà",        gia: 35000,  donVi: "hộp 10",  danhMuc: "Thịt cá trứng", moTa: "Bữa sáng xong trong năm phút.",     anh: "images/trung-ga.svg" },
    { id: "cai",      ten: "Cải bó xôi",      gia: 22000,  donVi: "300 g",   danhMuc: "Rau củ quả",    moTa: "Nấu canh hoặc xào tỏi.",            anh: "images/cai.svg" },
    { id: "ca-rot",   ten: "Cà rốt",          gia: 18000,  donVi: "500 g",   danhMuc: "Rau củ quả",    moTa: "Hầm, ép nước hoặc ăn sống.",        anh: "images/ca-rot.svg" },
    { id: "bo",       ten: "Bơ",              gia: 49000, giaCu: 59000, donVi: "1 kg", danhMuc: "Rau củ quả", moTa: "Dầm sữa hay phết bánh mì.",  anh: "images/bo.svg" },
    { id: "gao-lut",  ten: "Gạo lứt",         gia: 68000,  donVi: "túi 2 kg", danhMuc: "Đồ khô",       moTa: "Ngâm trước khi nấu cho mềm cơm.",   anh: "images/gao-lut.svg" },
    { id: "mat-ong",  ten: "Mật ong",         gia: 120000, donVi: "hũ 500 ml", danhMuc: "Đồ khô",      moTa: "Pha nước ấm, ướp thịt, làm bánh.",  anh: "images/mat-ong.svg", het: true },
  ],
};
