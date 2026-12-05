(function(){
  const $=s=>document.querySelector(s),A=$('#app'),CF=YG_CONFIG;
  const st={phien:null,conList:[],con:null,tab:'tong'};
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const fd=iso=>{if(!iso)return '-';const[y,m,d]=iso.split('-');return d+'/'+m+'/'+y.slice(2)}; // dd/mm/yy
  const B=b=>CF.brands[b];
  function theme(b){const t=B(b);document.documentElement.style.setProperty('--m',t.mau);document.documentElement.style.setProperty('--m2',t.mau2);
    document.querySelector('meta[name=theme-color]').content=t.mau}
  const tel=h=>'tel:'+h.replace(/\D/g,'');
  const mask=s=>{const d=String(s||'').replace(/\D/g,'');return d.length>=7?d.slice(0,2)+'xx xxx x'+d.slice(-2):''};
  const save=()=>sessionStorage.setItem('yg_ph',JSON.stringify({p:st.phien,l:st.conList,m:st.mask,t:st.tra}));

  function dangNhap(loi){
    theme('IS');
    A.innerHTML=`<div class="login"><div class="logo">YG</div><h1>Phụ huynh ITALY SPORT và 4YOU SPORT</h1>
    <p>Xem lịch học, số buổi và điểm danh của con</p>
    <label>Số điện thoại đã đăng kí với trung tâm</label><input id="sdt" inputmode="tel" autocomplete="tel" placeholder="09xx xxx xxx">
    <label>Năm sinh của bé</label><input id="nam" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Ví dụ 2015">
    <div class="err" id="err">${esc(loi||'')}</div><button class="btn" id="go">Đăng nhập</button>
    <div class="note">Không đăng nhập được? Gọi hotline ITALY SPORT ${CF.brands.IS.hotline[0]} hoặc 4YOU SPORT ${CF.brands['4Y'].hotline[0]}.</div></div>`;
    $('#go').onclick=async()=>{const g=$('#go');g.disabled=true;g.innerHTML='<span class="spin"></span>Đang đăng nhập, chờ vài giây...';$('#err').textContent='';
      try{const r=await Data.dung().login($('#sdt').value,$('#nam').value);
        if(!r.ok)return dangNhap(r.loi);
        st.phien=r.phien;st.conList=r.conList;st.mask=mask($('#sdt').value);st.tra=String($('#sdt').value).replace(/\D/g,'')+'|'+String($('#nam').value).replace(/\D/g,'');save();
        r.conList.length===1?moCon(r.conList[0].id):chonCon();
      }catch(e){dangNhap('Không kết nối được, thử lại sau.')}};
  }
  function chonCon(){
    history.replaceState({t:'chon'},'');
    theme(st.conList[0].brand);
    A.innerHTML=`<div class="top"><h1>Chọn con<small>SĐT ${esc(st.mask||'')} có ${st.conList.length} bé khớp năm sinh</small></h1><button id="out">Thoát</button></div>`+
    st.conList.map(c=>`<button class="kid" data-id="${esc(c.id)}"><i style="background:${B(c.brand).mau}">${esc(c.ten.split(' ').pop()[0])}</i><div><b>${esc(c.ten)}</b><span>${B(c.brand).ten} · ${B(c.brand).mon} · ${esc(c.coSo)}</span></div></button>`).join('');
    document.querySelectorAll('.kid').forEach(b=>b.onclick=()=>moCon(b.dataset.id));$('#out').onclick=thoat;
  }
  function dangTai(t){A.innerHTML=`<div class="loading"><span class="spin big"></span><p>${esc(t)}</p></div>`}
  async function moCon(id){
    dangTai('Đang tải thông tin của con...');
    try{st.con=await Data.dung().layCon(st.phien,id);st.tab='tong';if(st.conList&&st.conList.length>1)history.pushState({t:'tong'},'');else history.replaceState({t:'tong'},'');ve()}catch(e){thoat(e&&e.message)}
  }
  function doiTab(t){if(t===st.tab)return;if(t==='tong'){history.back();return}
    if(st.tab==='tong')history.pushState({t},'');else history.replaceState({t},'');st.tab=t;ve();scrollTo(0,0)}
  // Nút quay lại của điện thoại / Messenger: đang ở mục con thì về Tổng quan, không thoát app
  addEventListener('popstate',e=>{if(st.con&&st.tab!=='tong'){st.tab='tong';ve();scrollTo(0,0)}
    else if(st.phien&&st.conList&&st.conList.length>1&&e.state&&e.state.t==='chon'){st.con=null;st.tab='tong';chonCon()}});
  function thoat(loi){Data.dung().dangXuat(st.phien);sessionStorage.removeItem('yg_ph');st.phien=null;st.con=null;dangNhap(typeof loi==='string'?loi:'')}


  // ---- 01/12/2026 chị Hoa: loại khoá, chuyên cần, hạn + cộng hạn ----
  const hanHienTai=c=>/^bảo lưu/i.test(c.tinhTrang||'')?'Tính lại khi đi học lại':(c.hetHan?fd(c.hetHan):'-');
  function khoaCard(c){
    if(c.loaiKhoa==='buoi')return `<div class="card hl"><h2>Khoá tính theo SỐ BUỔI</h2><p>Khoá kèm riêng chỉ trừ buổi con có học. Con còn <b>${c.conLai}</b> buổi.</p></div>`;
    return `<div class="card hl"><h2>Khoá tính theo THỜI HẠN và SỐ BUỔI</h2>
      <p>Khoá kết thúc khi con học hết <b>${c.tong} buổi</b> HOẶC tới hạn <b>${hanHienTai(c)}</b>, tuỳ điều nào đến trước.</p>
      <div class="row"><span>Số buổi còn lại</span><b>${c.conLai} / ${c.tong} buổi</b></div>
      <div class="row"><span>Hạn khoá hiện tại</span><b>${hanHienTai(c)}</b></div>
      ${c.congNgay?`<div class="row"><span>Đã được cộng hạn</span><b>+${c.congNgay} ngày</b></div>`:''}</div>`;
  }
  function danhGia(p){return p==null?['','']:p>=90?['Rất chuyên cần','ok']:p>=75?['Chuyên cần','ok']:p>=50?['Cần cố gắng đi học đều hơn','warn']:['Con nghỉ nhiều, phụ huynh lưu ý','bad']}
  function ccCard(c,gon){
    const k=c.chuyenCan||{};if(k.pct==null)return gon?'':`<div class="card"><h2>Chuyên cần</h2><div class="empty">Chưa đủ dữ liệu lịch học để đánh giá chuyên cần.</div></div>`;
    const [nx,cls]=danhGia(k.pct);
    return `<div class="card"><h2>Chuyên cần</h2><div class="cc"><div class="pct ${cls}">${k.pct}%</div><div><b>${nx}</b><small>Con đi học ${k.daHoc}/${k.phaiHoc!=null?k.phaiHoc:k.theoLich-k.nghiTT} buổi phải học</small></div></div>
      <div class="mini"><div><b>${k.daHoc}</b><span>Có học</span></div><div><b>${k.nghiMua||0}</b><span>Nghỉ mưa, TT báo nghỉ</span></div><div><b>${k.nghiLe||0}</b><span>Nghỉ lễ</span></div><div><b>${k.conNghi}</b><span>Con nghỉ</span></div></div>
      ${k.capNhat?`<div class="empty" style="margin-top:8px">Tính từ ngày bắt đầu khoá đến ${fd(k.capNhat)} (ngày điểm danh mới nhất của lớp). Buổi nghỉ mưa, nghỉ lễ, trung tâm báo nghỉ là do trung tâm nên <b>không tính con nghỉ</b> và không tính vào số buổi phải học.${k.theoTuan?` Khoá học ${k.buoiTuan} buổi/tuần nên số buổi phải học tính theo số tuần.`:''}</div>`:''}</div>`;
  }
  function hanCard(c){
    if(c.loaiKhoa==='buoi')return `<div class="card hl"><h2>Hạn khoá</h2><p>Khoá kèm riêng tính theo số buổi, không tính theo thời hạn. Con còn <b>${c.conLai}</b> buổi.</p></div>`;
    return `<div class="card hl"><h2>Hạn khoá</h2>
      <div class="row"><span>Ngày bắt đầu</span><b>${c.batDau?fd(c.batDau):'Chưa bắt đầu'}</b></div>
      <div class="row"><span>Hạn gốc khi đăng kí</span><b>${c.hanGoc?fd(c.hanGoc):'-'}</b></div>
      <div class="row"><span>Đã cộng hạn</span><b>${c.congNgay?'+'+c.congNgay+' ngày':'Chưa cộng'}</b></div>
      <div class="row"><span>Hạn hiện tại</span><b>${hanHienTai(c)}</b></div>
      <div class="row"><span>Buổi còn lại</span><b>${c.conLai} / ${c.tong} buổi</b></div></div>`;
  }
  function quyDinh(c){
    if(c.loaiKhoa==='buoi')return `<p>Khoá kèm riêng tính theo số buổi: chỉ trừ buổi con có học, không có hạn thời gian.</p>`;
    const dai=c.thang&&c.thang>=9, mot=c.buoiTuan===1;
    return `<ul class="qd">
      <li>Khoá kết thúc khi học hết số buổi <b>hoặc</b> hết hạn, tuỳ điều nào đến trước.</li>
      ${dai?`<li>Khoá ${c.thang>=12?'1 năm':c.thang+' tháng'}: không cộng hạn từng buổi nghỉ mưa, lễ. Cuối khoá nếu con còn từ 15 buổi chưa học, trung tâm hỗ trợ thêm 2 đến 4 tuần.</li>`
        :`<li>Mỗi buổi nghỉ mưa, nghỉ lễ hoặc trung tâm báo nghỉ: không trừ buổi và được cộng <b>${mot?'7':'3'} ngày</b> vào hạn${mot?' (lớp 1 buổi/tuần)':' (lớp 1 buổi/tuần: 7 ngày)'}.</li>`}
      <li>Buổi con tự nghỉ: không được cộng hạn. Con cần nghỉ dài ngày, phụ huynh báo trung tâm để bảo lưu.</li>
      <li>Hạn được trung tâm cập nhật định kì. Thấy chưa đúng, phụ huynh gọi hotline ở mục Liên hệ.</li></ul>`;
  }
  function ve(){
    const c=st.con,b=B(c.brand);theme(c.brand);
    const hocThu=/^học thử/i.test(c.tinhTrang||'');
    const pct=c.tong?Math.min(100,Math.round(c.daHoc/c.tong*100)):0;
    const more=st.conList.length>1?`<button id="swap">Đổi bé</button>`:'';
    let body='';
    if(st.tab==='tong'){
      body=`<div class="hero"><div class="ten">${esc(c.ten)}</div><div class="sub">${b.ten} · ${b.mon} · ${esc(c.coSo)}</div>
      <span class="tag ${hocThu?'free':(c.tinhTrang==='Sắp hết khoá'?'warn':'')}">${esc(c.tinhTrang)}</span>
      ${hocThu?'':`<div class="big"><div><b>${c.daHoc}</b><span>Đã học</span></div><div><b>${c.conLai}</b><span>Còn lại</span></div><div><b>${c.tong}</b><span>Tổng buổi</span></div></div><div class="bar"><i style="width:${pct}%"></i></div>`}</div>
      ${hocThu?`<div class="card"><h2>Học thử (miễn phí)</h2><p>Buổi học thử hoàn toàn miễn phí, không trừ buổi và chưa tính vào khoá học. Thời hạn khoá chỉ bắt đầu khi con chính thức đăng kí.</p>${c.diemDanh.filter(d=>d.kq==='hoc_thu').map(d=>`<div class="row"><span>Lịch học thử</span><b>${fd(d.ngay)}</b></div>`).join('')}</div>`:''}
      <div class="card"><h2>Khoá đang học</h2>
        <div class="row"><span>Khoá</span><b>${esc(c.khoa||'Chưa đăng kí khoá')}</b></div>
        <div class="row"><span>Cơ sở</span><b>${esc(c.coSo)}</b></div><div class="row"><span>Lớp</span><b>${esc(c.lop)}</b></div>
        <div class="row"><span>Ngày bắt đầu</span><b>${c.batDau?fd(c.batDau):'Chưa bắt đầu khoá'}</b></div>
        <div class="row"><span>Hạn kết thúc</span><b>${/^bảo lưu/i.test(c.tinhTrang||'')?'Tính lại khi đi học lại':(c.hetHan?fd(c.hetHan):'-')}</b></div>${c.hocThu?`<div class="row"><span>Học thử (miễn phí)</span><b>${c.hocThu} buổi, không tính vào khoá</b></div>`:''}</div>
      ${hocThu?'':khoaCard(c)}
      ${hocThu?'':ccCard(c,true)}
      <div class="card"><h2>Lịch học</h2>${c.lich.map(l=>`<div class="row"><span>${esc(l.thu)}</span><b>${esc(l.gio)||'Theo lịch lớp'}</b></div>`).join('')||'<div class="empty">Chưa có lịch</div>'}${c.suyRaLich?'<div class="empty" style="margin-top:6px">Lịch suy ra từ các buổi con đã học, chưa có giờ.</div>':''}</div>`;
    }else if(st.tab==='dd'){
      const L={co:'Có học',vang:'Con nghỉ',nghi_mua:'Nghỉ mưa / TT báo nghỉ',nghi_le:'Nghỉ lễ',hoc_thu:'Học thử (miễn phí)'};
      body=ccCard(c,false)+`<div class="card"><h2>Lịch sử từng buổi</h2>${[...c.diemDanh].sort((a,b)=>(b.ngay||'').localeCompare(a.ngay||'')).map(d=>`<div class="dd"><span class="dot d-${d.kq}"></span><div><b>${d.ngay?fd(d.ngay):'Chưa rõ ngày'}</b>${d.ghi?`<small>${esc(d.ghi)}</small>`:''}</div><span class="k k-${d.kq}">${L[d.kq]||esc(d.kq)}</span></div>`).join('')||'<div class="empty">Chưa có buổi nào</div>'}
      <div class="legend"><span><i class="dot d-co"></i>Có học: trừ 1 buổi</span><span><i class="dot d-nghi_mua"></i>Nghỉ mưa, trung tâm báo nghỉ: không trừ buổi, được cộng hạn</span><span><i class="dot d-nghi_le"></i>Nghỉ lễ: không trừ buổi, được cộng hạn</span><span><i class="dot d-vang"></i>Con nghỉ: buổi có lịch nhưng con không đi học, không được cộng hạn</span><span><i class="dot d-hoc_thu"></i>Học thử: miễn phí, không tính vào khoá</span></div></div>`;
    }else if(st.tab==='bl'){
      body=hanCard(c)+`<div class="card"><h2>Bảo lưu</h2>${c.baoLuu.map(x=>`<div class="row"><span>${fd(x.tu)}${x.den?' - '+fd(x.den):' - chưa hẹn ngày học lại'}</span><b>${esc(x.tt)}</b></div><div class="empty">${esc(x.lyDo)}</div>`).join('')||'<div class="empty">Chưa có bảo lưu</div>'}</div>
      <div class="card"><h2>Quy định cộng hạn</h2>${quyDinh(c)}</div>`;
    }else if(st.tab==='nl'){
      // web điểm trình nhúng thẳng, tự đăng nhập bằng SĐT + năm sinh phụ huynh vừa gõ (#tra=, không gửi lên máy chủ)
      const u=b.diemTrinh+(st.tra?'#tra='+encodeURIComponent(st.tra).replace(/%7C/gi,'|'):'');
      body=`<div class="nlwrap"><iframe class="nl" src="${esc(u)}" title="Điểm năng lực"></iframe><a class="nlfull" target="_blank" rel="noopener" href="${esc(u)}">Mở toàn màn hình ↗</a></div>`;
    }else{
      body=`<div class="card"><h2>Phiếu đánh giá</h2>${c.phieu?`<div class="row"><span>Cấp</span><b>${esc(c.phieu.cap)}</b></div><div class="row"><span>Ngày đánh giá</span><b>${fd(c.phieu.ngay)}</b></div><a class="btn alt" target="_blank" rel="noopener" href="${esc(c.phieu.url)}">Xem phiếu đánh giá</a>`:'<div class="empty">Chưa có phiếu đánh giá. Phiếu sẽ hiện khi HLV đánh giá xong.</div>'}</div>
      <div class="card"><h2>Liên hệ ${b.ten}</h2>${b.hotline.map((h,i)=>`<a class="btn ${i?'alt':'call'}" href="${tel(h)}">Gọi ${h}</a>`).join('')}</div>`;
    }
    A.innerHTML=(st.tab==='tong'?'':`<div class="top"><button id="ve" class="back">‹</button><h1>${esc(c.ten)}<small>${b.ten} · ${esc(c.coSo)}</small></h1></div>`)+
      `<div style="position:absolute;right:12px;top:12px;display:flex;gap:6px;z-index:6" class="act">${more}<button id="out" style="background:rgba(255,255,255,.2);color:#fff;border:0;border-radius:8px;padding:6px 10px">Thoát</button></div>`+body+
      `<div class="tabs">${[['tong','🏠','Tổng quan'],['dd','✅','Điểm danh'],['nl','⭐','Điểm năng lực'],['bl','📅','Hạn khoá'],['lh','📞','Liên hệ']].map(([k,i,t])=>`<button data-t="${k}" class="${st.tab===k?'on':''}"><em>${i}</em>${t}</button>`).join('')}</div>`;
    document.querySelectorAll('.act button').forEach(x=>x.style.cssText+='background:rgba(255,255,255,.2);color:#fff;border:0;border-radius:8px;padding:6px 10px');
    document.querySelectorAll('.tabs button').forEach(x=>x.onclick=()=>doiTab(x.dataset.t));const ve_=$('#ve');if(ve_)ve_.onclick=()=>doiTab('tong');
    $('#out').onclick=thoat;const sw=$('#swap');if(sw)sw.onclick=()=>{st.con=null;st.tab='tong';chonCon()};
  }
  // Khôi phục phiên trong tab hiện tại (sessionStorage, tắt tab là mất)
  try{const s=JSON.parse(sessionStorage.getItem('yg_ph')||'null');
    if(s&&s.p&&s.l&&s.l.length){st.phien=s.p;st.conList=s.l;st.mask=s.m;st.tra=s.t||'';s.l.length===1?moCon(s.l[0].id):chonCon();}else dangNhap();}catch(e){dangNhap()}
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
