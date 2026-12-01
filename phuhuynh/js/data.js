// LỚP TRUY CẬP DỮ LIỆU. Giao diện (app.js) chỉ gọi Data.* , không biết nguồn là mẫu, Sheet hay cơ sở dữ liệu.
// Hợp đồng adapter (mỗi adapter phải có 3 hàm, đều trả Promise):
//   login(sdt, ma)  -> {ok:true, phien:'<chuỗi>', conList:[{id,ten,brand}]} | {ok:false, loi:'...'}
//   layCon(phien,id)-> ChildInfo (xem _mau/mock.js (không đăng) để biết đủ trường) ; chỉ trả bé thuộc SĐT của phiên
//   dangXuat(phien) -> void
// Đổi nguồn: viết adapter mới (vd db.js gọi API cổng YG) rồi đổi config.source. Không sửa app.js.
window.Data=(function(){
  const reg={};
  return{
    dangKy(ten,a){reg[ten]=a},
    dung(){const a=reg[(window.YG_CONFIG||{}).source];if(!a)throw new Error('Chưa có adapter '+YG_CONFIG.source);return a}
  };
})();

// Luật tính buổi dùng chung mọi adapter (chị chốt: học thử MIỄN PHÍ, không trừ buổi, không làm mốc bắt đầu hạn).
// kq: 'co' = có học (trừ 1 buổi) | 'vang' = vắng (trừ 1 buổi) | 'nghi_mua' / 'nghi_le' = nghỉ, không trừ, được cộng hạn
//     | 'hoc_thu' = học thử miễn phí: KHÔNG trừ buổi, KHÔNG tính vào đã học.
window.Data.tinhBuoi=function(diemDanh,tong){
  const tinh=(diemDanh||[]).filter(d=>d.kq==='co'||d.kq==='vang').length;
  return{daHoc:tinh,conLai:Math.max(0,(tong||0)-tinh)};
};
// Ngày bắt đầu khoá = buổi tính phí đầu tiên, KHÔNG phải buổi học thử.
window.Data.ngayBatDau=function(diemDanh){
  const a=(diemDanh||[]).filter(d=>d.kq==='co'||d.kq==='vang').map(d=>d.ngay).sort();
  return a[0]||null;
};
