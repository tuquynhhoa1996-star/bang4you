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
  const save=()=>sessionStorage.setItem('yg_ph',JSON.stringify({p:st.phien,l:st.conList,m:st.mask}));

  function dangNhap(loi){
    theme('IS');
    A.innerHTML=`<div class="login"><div class="logo">YG</div><h1>Phụ huynh ITALY SPORT và 4YOU SPORT</h1>
    <p>Xem lịch học, số buổi và điểm danh của con</p>
    <label>Số điện thoại đã đăng kí với trung tâm</label><input id="sdt" inputmode="tel" autocomplete="tel" placeholder="09xx xxx xxx">
    <label>Năm sinh của bé</label><input id="nam" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Ví dụ 2015">
    <div class="err" id="err">${esc(loi||'')}</div><button class="btn" id="go">Đăng nhập</button>
    <div class="note">Không đăng nhập được? Gọi hotline ITALY SPORT ${CF.brands.IS.hotline[0]} hoặc 4YOU SPORT ${CF.brands['4Y'].hotline[0]}.</div></div>`;
    $('#go').onclick=async()=>{$('#go').disabled=true;
      try{const r=await Data.dung().login($('#sdt').value,$('#nam').value);
        if(!r.ok)return dangNhap(r.loi);
        st.phien=r.phien;st.conList=r.conList;st.mask=mask($('#sdt').value);save();
        r.conList.length===1?moCon(r.conList[0].id):chonCon();
      }catch(e){dangNhap('Không kết nối được, thử lại sau.')}};
  }
  function chonCon(){
    theme(st.conList[0].brand);
    A.innerHTML=`<div class="top"><h1>Chọn con<small>SĐT ${esc(st.mask||'')} có ${st.conList.length} bé khớp năm sinh</small></h1><button id="out">Thoát</button></div>`+
    st.conList.map(c=>`<button class="kid" data-id="${esc(c.id)}"><i style="background:${B(c.brand).mau}">${esc(c.ten.split(' ').pop()[0])}</i><div><b>${esc(c.ten)}</b><span>${B(c.brand).ten} · ${B(c.brand).mon} · ${esc(c.coSo)}</span></div></button>`).join('');
    document.querySelectorAll('.kid').forEach(b=>b.onclick=()=>moCon(b.dataset.id));$('#out').onclick=thoat;
  }
  async function moCon(id){
    try{st.con=await Data.dung().layCon(st.phien,id);st.tab='tong';ve()}catch(e){thoat()}
  }
  function thoat(){Data.dung().dangXuat(st.phien);sessionStorage.removeItem('yg_ph');st.phien=null;st.con=null;dangNhap()}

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
      <div class="card"><h2>Lịch học</h2>${c.lich.map(l=>`<div class="row"><span>${esc(l.thu)}</span><b>${esc(l.gio)||'Theo lịch lớp'}</b></div>`).join('')||'<div class="empty">Chưa có lịch</div>'}</div>`;
    }else if(st.tab==='dd'){
      const L={co:'Có học',vang:'Vắng',nghi_mua:'Nghỉ mưa',nghi_le:'Nghỉ lễ',hoc_thu:'Học thử (miễn phí)'};
      body=`<div class="card"><h2>Lịch sử điểm danh</h2>${[...c.diemDanh].sort((a,b)=>b.ngay.localeCompare(a.ngay)).map(d=>`<div class="dd"><span class="dot d-${d.kq}"></span><div><b>${fd(d.ngay)}</b>${d.ghi?`<small>${esc(d.ghi)}</small>`:''}</div><span class="k">${L[d.kq]||esc(d.kq)}</span></div>`).join('')||'<div class="empty">Chưa có buổi nào</div>'}
      <div class="note" style="margin:10px 0 0;text-align:left">Học thử (miễn phí) và nghỉ mưa/lễ không trừ buổi.</div></div>`;
    }else if(st.tab==='bl'){
      body=`<div class="card"><h2>Bảo lưu</h2>${c.baoLuu.map(x=>`<div class="row"><span>${fd(x.tu)}${x.den?' - '+fd(x.den):' - chưa hẹn ngày học lại'}</span><b>${esc(x.tt)}</b></div><div class="empty">${esc(x.lyDo)}</div>`).join('')||'<div class="empty">Chưa có bảo lưu</div>'}</div>
      <div class="card"><h2>Cộng hạn</h2>${c.congHan.map(x=>`<div class="row"><span>${fd(x.ngay)} · ${esc(x.lyDo)}</span><b>+${x.soNgay} ngày</b></div>`).join('')||'<div class="empty">Chưa có cộng hạn</div>'}</div>`;
    }else{
      body=`<div class="card"><h2>Điểm trình</h2><p class="empty">Xem điểm các nhóm kĩ năng và lịch sử chấm của con.</p><a class="btn" target="_blank" rel="noopener" href="${esc(b.diemTrinh)}">Mở web điểm trình</a></div>
      <div class="card"><h2>Phiếu đánh giá</h2>${c.phieu?`<div class="row"><span>Cấp</span><b>${esc(c.phieu.cap)}</b></div><div class="row"><span>Ngày đánh giá</span><b>${fd(c.phieu.ngay)}</b></div><a class="btn alt" target="_blank" rel="noopener" href="${esc(c.phieu.url)}">Xem phiếu đánh giá</a>`:'<div class="empty">Chưa có phiếu đánh giá. Phiếu sẽ hiện khi HLV đánh giá xong.</div>'}</div>
      <div class="card"><h2>Liên hệ ${b.ten}</h2>${b.hotline.map((h,i)=>`<a class="btn ${i?'alt':'call'}" href="${tel(h)}">Gọi ${h}</a>`).join('')}</div>`;
    }
    A.innerHTML=(st.tab==='tong'?'':`<div class="top"><h1>${esc(c.ten)}<small>${b.ten} · ${esc(c.coSo)}</small></h1></div>`)+
      `<div style="position:absolute;right:12px;top:12px;display:flex;gap:6px;z-index:6" class="act">${more}<button id="out" style="background:rgba(255,255,255,.2);color:#fff;border:0;border-radius:8px;padding:6px 10px">Thoát</button></div>`+body+
      `<div class="tabs">${[['tong','🏠','Tổng quan'],['dd','✅','Điểm danh'],['bl','⏸','Bảo lưu'],['lh','📞','Liên hệ']].map(([k,i,t])=>`<button data-t="${k}" class="${st.tab===k?'on':''}"><em>${i}</em>${t}</button>`).join('')}</div>`;
    document.querySelectorAll('.act button').forEach(x=>x.style.cssText+='background:rgba(255,255,255,.2);color:#fff;border:0;border-radius:8px;padding:6px 10px');
    document.querySelectorAll('.tabs button').forEach(x=>x.onclick=()=>{st.tab=x.dataset.t;ve();scrollTo(0,0)});
    $('#out').onclick=thoat;const sw=$('#swap');if(sw)sw.onclick=chonCon;
  }
  // Khôi phục phiên trong tab hiện tại (sessionStorage, tắt tab là mất)
  try{const s=JSON.parse(sessionStorage.getItem('yg_ph')||'null');
    if(s&&s.p&&s.l&&s.l.length){st.phien=s.p;st.conList=s.l;st.mask=s.m;s.l.length===1?moCon(s.l[0].id):chonCon();}else dangNhap();}catch(e){dangNhap()}
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
