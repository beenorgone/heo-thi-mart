/* Phần máy chạy: bình thường không cần sửa. Nội dung nằm ở config.js và index.html. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const canhBao = (t) => { $("#canh-bao").textContent = t; $("#canh-bao").hidden = false; };

  const S = window.SHOP;
  if (!S || !Array.isArray(S.sanPham)) {
    canhBao("config.js đang có lỗi cú pháp. Thường là thiếu dấu phẩy hoặc dấu ngoặc kép ở dòng vừa sửa.");
    return;
  }

  // Tạo phần tử bằng textContent, không ghép chuỗi HTML, nên chữ nhập vào không thành mã chạy.
  const tao = (the, thuocTinh = {}, ...con) => {
    const e = Object.assign(document.createElement(the), thuocTinh);
    e.append(...con.filter((c) => c != null));
    return e;
  };
  const tien = (n) => n.toLocaleString("vi-VN") + "đ";
  const khongDau = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
  const soDT = (s) => String(s || "").replace(/[\s.()-]/g, "").replace(/^\+?84(?=\d{9}$)/, "0");

  const hang = new Map();
  const loiCfg = [];
  for (const p of S.sanPham) {
    if (!p || !p.id || !p.ten || !Number.isFinite(p.gia) || p.gia < 0) loiCfg.push(`"${p?.ten || p?.id || "?"}" thiếu id, tên hoặc giá`);
    else if (hang.has(p.id)) loiCfg.push(`id "${p.id}" bị trùng`);
    else hang.set(p.id, p);
  }
  const zalo = soDT(S.zalo).replace(/\D/g, "");
  if (loiCfg.length) canhBao("Kiểm tra config.js: " + loiCfg.join("; ") + ".");
  else if (!zalo) canhBao("Chủ shop: điền số Zalo nhận đơn trong config.js. Dòng nhắc này sẽ tự mất.");

  /* ---------- Giỏ hàng, lưu trên máy khách ---------- */
  const KHOA = "heo-thi-mart-gio";
  const gio = new Map();
  try {
    for (const [id, n] of JSON.parse(localStorage.getItem(KHOA) || "[]"))
      if (hang.has(id) && !hang.get(id).het && Number.isInteger(n) && n > 0) gio.set(id, Math.min(n, 99));
  } catch { /* dữ liệu cũ hỏng thì bắt đầu giỏ mới */ }

  const tinh = () => {
    let mon = 0, hangTien = 0;
    for (const [id, n] of gio) { mon += n; hangTien += hang.get(id).gia * n; }
    const nguong = S.mienPhiTu || 0;
    const ship = !mon || (nguong && hangTien >= nguong) ? 0 : S.phiGiao || 0;
    return { mon, hangTien, ship, tong: hangTien + ship, con: nguong && S.phiGiao ? Math.max(0, nguong - hangTien) : 0 };
  };
  const dat = (id, n) => {
    if (n > 0) gio.set(id, Math.min(n, 99)); else gio.delete(id);
    try { localStorage.setItem(KHOA, JSON.stringify([...gio])); } catch { /* chế độ ẩn danh */ }
    capNhat();
  };

  /* ---------- Hiển thị ---------- */
  const chonSo = (p, choThem) => {
    const n = gio.get(p.id) || 0;
    if (p.het) return tao("button", { className: "nut", type: "button", disabled: true, textContent: "Tạm hết" });
    if (!n && choThem) return tao("button", { className: "nut", type: "button", textContent: "Thêm vào giỏ", onclick: () => dat(p.id, 1) });
    const nut = (chu, moi, nhan) => {
      const b = tao("button", { type: "button", textContent: chu, onclick: () => dat(p.id, moi) });
      b.setAttribute("aria-label", `${nhan} ${p.ten}`);
      return b;
    };
    return tao("div", { className: "so-luong" }, nut("−", n - 1, "Bớt"), String(n), nut("+", n + 1, "Thêm"));
  };

  const oChon = new Map(); // id -> ô chứa nút số lượng, để chỉ vẽ lại phần thay đổi
  const the = (p) => {
    const o = tao("div");
    oChon.set(p.id, o);
    const anh = tao("div", { className: "mon-anh" });
    if (p.anh) anh.append(tao("img", { loading: "lazy", alt: p.ten, width: 300, height: 300, src: p.anh, onerror() { this.remove(); } }));
    return tao("article", { className: "mon" + (p.het ? " het" : "") }, anh,
      tao("h3", { textContent: p.ten }),
      p.moTa ? tao("p", { className: "mon-mo-ta", textContent: p.moTa }) : null,
      tao("p", { className: "mon-gia" }, tao("b", { textContent: tien(p.gia) }), " ",
        p.giaCu > p.gia ? tao("s", { textContent: tien(p.giaCu) }) : null,
        p.donVi ? tao("span", { textContent: " / " + p.donVi }) : null),
      o);
  };

  let nhom = "";
  const veLuoi = () => {
    const tu = khongDau($("#tim").value.trim());
    const ds = [...hang.values()].filter((p) => (!nhom || p.danhMuc === nhom) && khongDau(p.ten + " " + (p.moTa || "")).includes(tu));
    oChon.clear();
    $("#luoi").replaceChildren(...(ds.length ? ds.map(the) : [tao("p", { className: "trong", textContent: "Chưa có món nào khớp. Thử từ khác hoặc chọn Tất cả." })]));
    capNhat();
  };
  const veLoc = () => $("#loc").replaceChildren(...["", ...(S.danhMuc || [])].map((d) => {
    const b = tao("button", { className: "nut", type: "button", textContent: d || "Tất cả", onclick: () => {
      nhom = d;
      $$("#loc .nut").forEach((x) => x.setAttribute("aria-pressed", x === b));
      veLuoi();
    } });
    b.setAttribute("aria-pressed", d === nhom);
    return b;
  }));

  const dongTien = (a, b, lop = "") => tao("div", { className: "dong-tien " + lop }, tao("span", { textContent: a }), tao("span", { textContent: b }));
  const giuTieuDiem = (o, ve) => { // vẽ lại nút mà không làm mất con trỏ bàn phím
    const nhan = o.contains(document.activeElement) ? document.activeElement.getAttribute("aria-label") : undefined;
    ve();
    if (nhan === undefined) return;
    const nut = [...o.querySelectorAll("button")];
    (nut.find((b) => b.getAttribute("aria-label") === nhan) || nut.at(-1))?.focus();
  };

  function capNhat() {
    const t = tinh();
    $$(".dem").forEach((e) => { e.textContent = t.mon; });
    $(".thanh-gio").hidden = !t.mon;
    $("#tong-nhanh").textContent = tien(t.hangTien);
    for (const [id, o] of oChon) giuTieuDiem(o, () => o.replaceChildren(chonSo(hang.get(id), true)));

    const ds = $("#ds-gio");
    giuTieuDiem(ds, () => ds.replaceChildren(...(t.mon ? [...gio].map(([id, n]) => {
      const p = hang.get(id);
      return tao("div", { className: "dong-gio" },
        tao("div", {}, tao("b", { textContent: p.ten }), tao("br"), tao("small", { textContent: `${tien(p.gia * n)} (${p.donVi || "1 phần"} × ${n})` })),
        chonSo(p, false));
    }) : [tao("p", { className: "trong", textContent: "Giỏ đang trống. Đóng khung này rồi chọn vài món nhé." })])));
    $("#tam-tinh").replaceChildren(...(t.mon ? [
      dongTien("Tiền hàng", tien(t.hangTien)),
      dongTien("Phí giao", t.ship ? tien(t.ship) : "Miễn phí"),
      dongTien("Tổng cộng", tien(t.tong), "tong"),
      t.con ? tao("p", { className: "goi-y", textContent: `Thêm ${tien(t.con)} nữa là được miễn phí giao.` }) : "",
    ] : []));
    $("#toi-giao").disabled = !t.mon;
  }

  /* ---------- Các bước đặt hàng ---------- */
  const hop = $("#gio"), form = $("#form");
  const toiBuoc = (k) => {
    $$("[data-buoc]").forEach((e) => { e.hidden = +e.dataset.buoc !== k; });
    $$(".buoc li").forEach((e, i) => {
      e.classList.toggle("qua", i < k);
      if (i === k) e.setAttribute("aria-current", "step"); else e.removeAttribute("aria-current");
    });
    $("#da-chep").textContent = "";
    hop.scrollTop = 0;
  };
  $$(".mo-gio").forEach((b) => { b.onclick = () => { toiBuoc(0); hop.showModal(); }; });
  $("#dong").onclick = () => hop.close();
  hop.onclick = (e) => { if (e.target === hop && e.clientX < hop.getBoundingClientRect().left) hop.close(); };
  $$("[data-ve]").forEach((b) => { b.onclick = () => toiBuoc(+b.dataset.ve); });
  $("#toi-giao").onclick = () => { toiBuoc(1); form.elements.ten.focus(); };

  for (const [ten, ds] of [["gio", S.khungGio], ["tt", S.thanhToan]]) {
    form.elements[ten].append(...(ds || []).map((x) => tao("option", { textContent: x })));
    form.elements[ten].closest("label").hidden = !ds?.length;
  }

  form.onsubmit = (e) => {
    e.preventDefault();
    if (!gio.size) return toiBuoc(0);
    const v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, String(x).replace(/\s+/g, " ").trim()]));
    v.sdt = soDT(v.sdt);
    const loi = !v.ten ? ["ten", "Nhập tên người nhận."]
      : !/^0\d{9}$/.test(v.sdt) ? ["sdt", "Số điện thoại cần 10 số, bắt đầu bằng 0."]
      : !v.diachi ? ["diachi", "Nhập địa chỉ giao hàng."] : null;
    ["ten", "sdt", "diachi"].forEach((k) => form.elements[k].setAttribute("aria-invalid", loi?.[0] === k));
    $("#loi").textContent = loi ? loi[1] : "";
    if (loi) return form.elements[loi[0]].focus();

    const t = tinh();
    $("#noi-dung").value = [
      `ĐƠN HÀNG ${S.ten}`,
      ...[...gio].map(([id, n]) => { const p = hang.get(id); return `- ${p.ten} (${p.donVi || "1 phần"}) x ${n}: ${tien(p.gia * n)}`; }),
      `Phí giao: ${t.ship ? tien(t.ship) : "miễn phí"}`,
      `TỔNG: ${tien(t.tong)}`, "",
      `Người nhận: ${v.ten}`, `SĐT: ${v.sdt}`, `Địa chỉ: ${v.diachi}`,
      v.gio ? `Giờ giao: ${v.gio}` : null, v.tt ? `Thanh toán: ${v.tt}` : null, v.ghichu ? `Ghi chú: ${v.ghichu}` : null,
    ].filter((x) => x != null).join("\n");
    toiBuoc(2);
  };

  const chep = async () => {
    const o = $("#noi-dung");
    o.focus(); o.select();
    let ok = document.execCommand("copy"); // chạy ngay, trước khi tab Zalo mở ra
    if (!ok) ok = await navigator.clipboard?.writeText(o.value).then(() => true, () => false);
    $("#da-chep").textContent = ok ? "Đã sao chép đơn. Dán vào khung chat rồi bấm gửi." : "Máy không cho sao chép tự động. Nhấn giữ nội dung đơn để chép.";
  };
  $("#chep").onclick = chep;
  $("#gui-zalo").onclick = chep;
  $("#gui-zalo").hidden = !zalo;
  if (zalo) $("#gui-zalo").href = "https://zalo.me/" + zalo;
  $("#huong-dan").textContent = zalo
    ? "Đơn chưa được gửi. Bấm nút bên dưới, dán đơn vào khung chat Zalo của shop rồi gửi."
    : "Đơn chưa được gửi. Sao chép nội dung dưới đây và nhắn cho shop.";
  $("#xong").onclick = () => { gio.clear(); dat("", 0); hop.close(); };

  /* ---------- Chữ lấy từ config ---------- */
  $$("[data-shop]").forEach((e) => { if (S[e.dataset.shop]) e.textContent = S[e.dataset.shop]; });
  $$("[data-row]").forEach((e) => { e.hidden = !S[e.dataset.row]; });
  $$("[data-tel]").forEach((e) => { e.href = "tel:" + soDT(S.dienThoai); });
  $("#lien-he").hidden = !(S.dienThoai || S.diaChi || S.gioMoCua);
  $("#cau-ship").textContent = !S.phiGiao ? "Miễn phí giao hàng."
    : `Phí giao ${tien(S.phiGiao)}${S.mienPhiTu ? `, miễn phí cho đơn từ ${tien(S.mienPhiTu)}` : ""}.`;

  $("#tim").oninput = veLuoi;
  veLoc();
  veLuoi();
})();
