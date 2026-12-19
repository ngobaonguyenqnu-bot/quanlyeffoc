"use client";

import { useMemo, useState } from "react";

const initialRows = [
  { date: "19/12/2026", product: "Cà phê sữa", received: 12, shift: "Ca 3", stock: 28, sold: 4, note: "Kiểm cuối ngày" },
  { date: "19/12/2026", product: "Bạc xỉu", received: 8, shift: "Ca 3", stock: 16, sold: 2, note: "" },
  { date: "19/12/2026", product: "Trà đào", received: 0, shift: "Ca 3", stock: 21, sold: 7, note: "" },
  { date: "18/12/2026", product: "Cà phê sữa", received: 10, shift: "Ca 3", stock: 32, sold: 0, note: "" },
  { date: "18/12/2026", product: "Bạc xỉu", received: 6, shift: "Ca 3", stock: 18, sold: 0, note: "" }
];
const initialProducts = ["Bạc xỉu", "Cà phê đen", "Cà phê sữa", "Trà đào", "Trà vải", "Matcha latte"];
const money = n => Number(n || 0).toLocaleString("vi-VN");
const today = "19/12/2026";
const toDisplayDate = value => value ? value.split("-").reverse().join("/") : today;
const previousDate = value => { const d = new Date(value + "T12:00:00"); d.setDate(d.getDate()-1); return d.toISOString().slice(0,10); };

function Icon({ name }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    box: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12v9"/></>,
    chart: <><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 5-6"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 17v3h16v-3"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    arrow: <path d="M5 12h14m-7-7 7 7-7 7"/>,
    cloud: <><path d="M20 16.2A4.5 4.5 0 0 0 18 7.5 6 6 0 0 0 6.4 9 4 4 0 0 0 6 17h13"/></>
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export default function Home() {
  const [entered, setEntered] = useState(false);
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [active, setActive] = useState("checks");
  const [rows, setRows] = useState(initialRows);
  const [products, setProducts] = useState(initialProducts);
  const [product, setProduct] = useState(initialProducts[2]);
  const [shift, setShift] = useState("Ca 1");
  const [stock, setStock] = useState("");
  const [received, setReceived] = useState("0");
  const [note, setNote] = useState("");
  const [checkDate, setCheckDate] = useState("2026-12-19");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [newProduct, setNewProduct] = useState("");
  const [users, setUsers] = useState([{name:"admin",role:"Quản trị viên",active:true},{name:"nhanvien01",role:"Nhân viên",active:true},{name:"nhanvien02",role:"Nhân viên",active:false}]);
  const filtered = useMemo(() => rows.filter(r => (r.product + r.date).toLowerCase().includes(query.toLowerCase())), [rows, query]);
  const nav = [{id:"checks",label:"Tổng quan kiểm hàng",icon:"grid"},{id:"products",label:"Danh mục sản phẩm",icon:"box"},{id:"stats",label:"Báo cáo & thống kê",icon:"chart"},{id:"users",label:"Quản lý tài khoản",icon:"users"}];
  const title = nav.find(n=>n.id===active)?.label || nav[0].label;
  function saveCheck(e) {
    e.preventDefault();
    if (!stock || Number(stock)<0) { setNotice("Vui lòng nhập tồn cuối ca hợp lệ."); return; }
    const priorDate = toDisplayDate(previousDate(checkDate));
    const previous = rows.filter(r=>r.product===product && r.date===priorDate).sort((a,b)=>Number(b.shift.slice(-1))-Number(a.shift.slice(-1)))[0];
    const sold = previous ? Math.max(0, previous.stock-Number(stock)) : 0;
    setRows([{date:toDisplayDate(checkDate),product,received:Number(received),shift,stock:Number(stock),sold,note},...rows]);
    setStock("");setReceived("0");setNote("");setNotice("Đã ghi nhận kết quả kiểm hàng trong bản xem trước.");
  }
  function addProduct(e) {
    e.preventDefault();
    const name=newProduct.trim();
    if (!name || products.includes(name)) return;
    setProducts([...products,name]);setProduct(name);setNewProduct("");setNotice("Đã thêm sản phẩm trong bản xem trước.");
  }
  function exportDemo() {
    const content = ["Ngày,Tên sản phẩm,Nhập,Ca,Tồn cuối ca,Bán,Chú thích",...rows.map(r=>[r.date,r.product,r.received,r.shift,r.stock,r.sold,r.note].join(","))].join("\n");
    const blob=new Blob(["\uFEFF"+content],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="EFFOC-kiem-hang-ban-xem-truoc.csv";a.click();URL.revokeObjectURL(url);
  }
  if (!entered) return <main className="login-shell">
    <section className="login-art"><div className="brand"><span className="brand-symbol">E</span><span>EFFOC<small>QUY NHƠN</small></span></div><div className="art-copy"><span className="eyebrow">STORE OPERATIONS PLATFORM</span><h1>Kiểm soát vận hành.<br/><em>Chính xác mỗi ngày.</em></h1><p>Một không gian thống nhất để theo dõi kiểm hàng, tồn kho và hiệu quả vận hành theo từng ca.</p><div className="art-line"><span/><span/><span/></div></div><div className="art-bottom"><span>EFFOC QUY NHƠN</span><span>INVENTORY MANAGEMENT · 2026</span></div><div className="art-orb orb-one"/><div className="art-orb orb-two"/></section>
    <section className="login-side"><div className="login-top"><span className="mini-brand">E</span><span>HỆ THỐNG QUẢN LÝ CỬA HÀNG</span></div><div className="login-card"><span className="eyebrow green">WELCOME BACK</span><h2>Đăng nhập</h2><p className="muted">Đăng nhập để truy cập không gian quản lý EFFOC.</p><form onSubmit={e=>{e.preventDefault();if(!loginName.trim()||!loginPassword){return;}setEntered(true);setNotice("Đăng nhập xem trước thành công. Đây chưa phải xác thực tài khoản thật; dữ liệu đang là dữ liệu mẫu.");}}><label>Tên đăng nhập<input value={loginName} onChange={e=>setLoginName(e.target.value)} placeholder="Nhập tên đăng nhập" autoComplete="username" required/></label><label>Mật khẩu<div className="password-wrap"><input type={showPassword?"text":"password"} value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} placeholder="Nhập mật khẩu" autoComplete="current-password" required/><button type="button" className="password-toggle" onClick={()=>setShowPassword(v=>!v)}>{showPassword?"Ẩn":"Hiện"}</button></div></label><button className="btn-primary full" type="submit">Đăng nhập <Icon name="arrow"/></button></form><p className="login-help">Cổng đăng nhập web EFFOC QUY NHƠN. Chức năng xác thực tài khoản và đồng bộ dữ liệu sẽ được kết nối với máy chủ ở bước triển khai backend.</p></div><div className="login-foot"><span>© 2026 EFFOC QUY NHƠN</span><span>SECURE WORKSPACE</span></div></section>
  </main>;

  return <main className="app-shell">
    <aside className="sidebar"><div className="brand"><span className="brand-symbol">E</span><span>EFFOC<small>QUY NHƠN</small></span></div><div className="side-caption">KHÔNG GIAN LÀM VIỆC</div><div className="nav-list">{nav.map(n=><button key={n.id} className={"nav-item "+(active===n.id?"selected":"")} onClick={()=>{setActive(n.id);setNotice("");}}><Icon name={n.icon}/><span>{n.label}</span>{active===n.id&&<i/>}</button>)}</div><div className="sidebar-bottom"><div className="store-profile"><div className="store-logo">E</div><div><b>EFFOC QUY NHƠN</b><small>Cửa hàng · Kiểm hàng</small></div></div><div className="profile-row"><div className="avatar">AD</div><div><b>admin</b><small>Quản trị viên</small></div><button aria-label="Đăng xuất" onClick={()=>setEntered(false)}><Icon name="logout"/></button></div></div></aside>
    <section className="main-area"><header className="topbar"><div><div className="crumb">EFFOC QUY NHƠN <span>/</span> {title}</div><h1>{title}</h1><p>Theo dõi tồn kho và hoạt động kiểm hàng theo từng ca làm việc.</p></div><div className="top-meta"><div className="preview-pill"><span/> BẢN XEM TRƯỚC</div><div className="date-pill">{today} <span>⌄</span></div></div></header>
      {notice&&<div className="notice"><span>i</span>{notice}<button onClick={()=>setNotice("")}>×</button></div>}
      {active==="checks"&&<div className="page-content">
        <div className="stat-grid"><article className="stat-card"><div className="stat-head">Lượt kiểm trong kỳ <span className="stat-icon"><Icon name="grid"/></span></div><strong>{rows.length}</strong><small><i className="positive-dot"/> Dữ liệu kiểm hàng ghi nhận</small></article><article className="stat-card"><div className="stat-head">Tổng số lượng nhập <span className="stat-icon"><Icon name="box"/></span></div><strong>{money(rows.reduce((s,r)=>s+r.received,0))}</strong><small>Đơn vị sản phẩm</small></article><article className="stat-card"><div className="stat-head">Sản phẩm trong danh mục <span className="stat-icon"><Icon name="chart"/></span></div><strong>{products.length}</strong><small>Đang theo dõi tại cửa hàng</small></article><article className="stat-card dark-stat"><div className="stat-head">Trạng thái hệ thống <span className="stat-icon"><Icon name="cloud"/></span></div><strong className="system-state">Bản mẫu</strong><small>Chưa kết nối dữ liệu trực tuyến</small></article></div>
        <section className="panel"><div className="panel-head"><div><span className="eyebrow green">DAILY OPERATIONS</span><h2>Ghi nhận kiểm hàng</h2><p>Cập nhật số lượng thực tế sau khi kết thúc mỗi ca.</p></div><span className="required">* Trường bắt buộc</span></div><form className="check-form" onSubmit={saveCheck}><label>Ngày kiểm <b>*</b><input type="date" value={checkDate} onChange={e=>setCheckDate(e.target.value)} required/></label><label>Tên sản phẩm <b>*</b><select value={product} onChange={e=>setProduct(e.target.value)}>{products.map(p=><option key={p}>{p}</option>)}</select></label><label>Ca kiểm <b>*</b><select value={shift} onChange={e=>setShift(e.target.value)}><option>Ca 1</option><option>Ca 2</option><option>Ca 3</option></select></label><label>Số lượng nhập thêm<input type="number" min="0" value={received} onChange={e=>setReceived(e.target.value)}/></label><label>Tồn cuối ca <b>*</b><input type="number" min="0" value={stock} onChange={e=>setStock(e.target.value)} placeholder="Nhập số lượng thực tế" required/></label><label>Chú thích<input value={note} onChange={e=>setNote(e.target.value)} placeholder="Thông tin bổ sung (nếu có)"/></label><div className="form-bottom"><span>Bán = Tồn cuối ca cuối ngày trước − Tồn cuối ca hiện tại; kết quả âm được tính là 0.</span><button className="btn-primary">Lưu kết quả kiểm <Icon name="arrow"/></button></div></form></section>
        <section className="panel table-panel"><div className="panel-head table-head"><div><span className="eyebrow green">INVENTORY RECORDS</span><h2>Lịch sử kiểm hàng</h2><p>Tra cứu dữ liệu kiểm kê và số lượng bán được tính tự động.</p></div><div className="search-box"><Icon name="search"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Tìm sản phẩm..."/></div></div><div className="table-scroll"><table><thead><tr><th>Ngày kiểm</th><th>Tên sản phẩm</th><th>Nhập thêm</th><th>Ca cuối</th><th>Tồn cuối ca</th><th>Bán</th><th>Chú thích</th></tr></thead><tbody>{filtered.map((r,i)=><tr key={i}><td>{r.date}</td><td className="product-cell">{r.product}</td><td>{money(r.received)}</td><td><span className="shift-tag">{r.shift}</span></td><td>{money(r.stock)}</td><td className="sold-cell">{money(r.sold)}</td><td className="note-cell">{r.note||"—"}</td></tr>)}</tbody></table>{filtered.length===0&&<div className="empty-state">Không tìm thấy dữ liệu phù hợp.</div>}</div><div className="table-foot"><span>Đang hiển thị {filtered.length} bản ghi mẫu</span><span>Dữ liệu minh họa · Không phải số liệu thực tế</span></div></section>
      </div>}
      {active==="products"&&<div className="page-content"><section className="panel"><div className="panel-head"><div><span className="eyebrow green">PRODUCT CATALOG</span><h2>Danh mục sản phẩm</h2><p>Quản lý các mặt hàng được sử dụng trong quá trình kiểm hàng.</p></div></div><form className="add-row" onSubmit={addProduct}><input value={newProduct} onChange={e=>setNewProduct(e.target.value)} placeholder="Nhập tên sản phẩm mới" required/><button className="btn-primary"><Icon name="plus"/> Thêm sản phẩm</button></form><div className="product-grid">{products.map((p,i)=><div className="product-tile" key={p}><span className="product-index">{String(i+1).padStart(2,"0")}</span><div><b>{p}</b><small>Đang hoạt động</small></div><span className="active-dot"/></div>)}</div></section></div>}
      {active==="stats"&&<div className="page-content"><section className="panel"><div className="panel-head"><div><span className="eyebrow green">REPORT CENTER</span><h2>Báo cáo & thống kê</h2><p>Tổng hợp dữ liệu kiểm hàng và xuất báo cáo phục vụ đối soát.</p></div></div><div className="report-grid"><div className="report-intro"><div className="report-icon"><Icon name="download"/></div><h3>Xuất báo cáo kiểm hàng</h3><p>Tải xuống dữ liệu đang hiển thị để phục vụ tổng hợp và đối soát nội bộ.</p><button className="btn-primary" onClick={exportDemo}>Xuất dữ liệu mẫu <Icon name="arrow"/></button></div><div className="report-metrics"><div><span>Tổng lượt ghi nhận</span><b>{rows.length}</b></div><div><span>Số lượng nhập</span><b>{money(rows.reduce((s,r)=>s+r.received,0))}</b></div><div><span>Sản phẩm theo dõi</span><b>{products.length}</b></div></div></div><p className="report-note">Bản xem trước hiện xuất CSV minh họa. Bản chính thức sẽ hỗ trợ Excel (.xlsx) sau khi kết nối dữ liệu.</p></section></div>}
      {active==="users"&&<div className="page-content"><section className="panel"><div className="panel-head"><div><span className="eyebrow green">TEAM ACCESS</span><h2>Quản lý tài khoản</h2><p>Quản lý quyền truy cập của quản trị viên và nhân viên.</p></div></div><div className="user-list">{users.map((u,i)=><div className="user-row" key={u.name}><div className="avatar">{u.name.slice(0,2).toUpperCase()}</div><div className="user-info"><b>{u.name}</b><small>{u.role}</small></div><span className={"status "+(u.active?"on":"off")}>{u.active?"Đang hoạt động":"Đã khóa"}</span><button className="text-action" onClick={()=>setUsers(users.map((x,j)=>i===j?{...x,active:!x.active}:x))}>{u.active?"Khóa":"Mở khóa"}</button></div>)}</div></section></div>}
      <footer className="footer"><span>EFFOC QUY NHƠN · INVENTORY MANAGEMENT</span><span>GIAO DIỆN BẢN XEM TRƯỚC</span></footer>
    </section>
  </main>;
}