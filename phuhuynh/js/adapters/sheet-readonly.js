// Adapter đọc Sheet CHỈ ĐỌC qua Apps Script (gas/DocApp.gs). Mọi kiểm tra SĐT + năm sinh làm ở máy chủ.
// Trình duyệt chỉ gửi SĐT + năm sinh người dùng gõ, nhận về phiên tạm và dữ liệu của đúng bé khớp. Không có thao tác ghi.
(function(){
  async function goi(body){
    const u=YG_CONFIG.apiUrl;if(!u)throw new Error('Chưa cấu hình apiUrl');
    const r=await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({app:'ph'},body))});
    return r.json();
  }
  Data.dangKy('sheet',{
    login:async(sdt,nam)=>{const r=await goi({act:'login',sdt,nam});return r.ok?{ok:true,phien:r.data.phien,conList:r.data.conList}:{ok:false,loi:r.loi}},
    layCon:async(phien,id)=>{const r=await goi({act:'con',phien,id});if(!r.ok)throw new Error(r.loi);return r.data},
    dangXuat:async()=>{}
  });
})();
