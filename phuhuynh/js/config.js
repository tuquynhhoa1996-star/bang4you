// Cấu hình công khai. KHÔNG đặt PIN, token, khoá bí mật ở đây (file này tải về trình duyệt).
window.YG_CONFIG={
  source:'sheet',            // 'mock' = dữ liệu mẫu | 'sheet' = đọc qua Apps Script chỉ-đọc | (sau này) 'db' = cổng YG
  apiUrl:'https://script.google.com/macros/s/AKfycbzkD9P5erPjAh90TZMniGP8WjrC8eI2P06TfmS5JS8ag8OIDuiCdGghsct8OFgdULbReQ/exec',                // URL /exec của Apps Script chỉ-đọc (điền khi triển khai, là địa chỉ công khai, không phải khoá)
  brands:{
    IS:{ten:'ITALY SPORT',mon:'Bóng rổ',mau:'#0b5d3b',mau2:'#ffb300',hotline:['0904.960.662','0904.707.662','0904.979.662','0904.959.662'],diemTrinh:'https://italysport.ygroupsport.com/hoc-vien/'},
    '4Y':{ten:'4YOU SPORT',mon:'Bóng đá',mau:'#0d47a1',mau2:'#ff6f00',hotline:['0934.411.662'],diemTrinh:'https://4you.ygroupsport.com/hoc-vien/'}
  }
};
