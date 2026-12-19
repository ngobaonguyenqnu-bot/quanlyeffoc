const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Database = require('better-sqlite3');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT || 3210);
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = path.join(__dirname, '..', 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new Database(path.join(DATA_DIR, 'effoc.sqlite'));
const SECRET = process.env.JWT_SECRET || 'CHANGE_THIS_SECRET_BEFORE_PRODUCTION_EFFOC';
app.use(cors());
app.use(express.json({ limit: '1mb' }));

db.exec(`
CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL,
 password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'staff', active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS products (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE NOT NULL, active INTEGER NOT NULL DEFAULT 1,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS checks (
 id INTEGER PRIMARY KEY AUTOINCREMENT, check_date TEXT NOT NULL, product_id INTEGER NOT NULL,
 shift TEXT NOT NULL, received REAL NOT NULL DEFAULT 0, stock_count REAL NOT NULL DEFAULT 0,
 notes TEXT DEFAULT '', created_by INTEGER, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(check_date, product_id, shift),
 FOREIGN KEY(product_id) REFERENCES products(id), FOREIGN KEY(created_by) REFERENCES users(id)
);
`);
const userCount = db.prepare('SELECT COUNT(*) n FROM users').get().n;
if (!userCount) db.prepare('INSERT INTO users(username,password_hash,role) VALUES(?,?,?)')
 .run('admin', bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'Effoc@123', 12), 'admin');

function auth(req,res,next) {
 const token = (req.headers.authorization || '').replace(/^Bearer\s+/i,'');
 try { req.user = jwt.verify(token, SECRET); next(); }
 catch { res.status(401).json({ error: 'Vui lòng đăng nhập lại.' }); }
}
function admin(req,res,next) {
 if (req.user.role !== 'admin') return res.status(403).json({ error: 'Bạn không có quyền thực hiện thao tác này.' });
 next();
}
app.get('/api/health', (req,res) => res.json({ ok:true, app:'EFFOC QUY NHON' }));
app.post('/api/login', (req,res) => {
 const { username, password } = req.body || {};
 const user = db.prepare('SELECT * FROM users WHERE username=? AND active=1').get(String(username||''));
 if (!user || !bcrypt.compareSync(String(password||''), user.password_hash)) return res.status(401).json({error:'Sai tài khoản hoặc mật khẩu.'});
 const token = jwt.sign({ id:user.id, username:user.username, role:user.role }, SECRET, {expiresIn:'12h'});
 res.json({ token, user:{ id:user.id, username:user.username, role:user.role } });
});
app.get('/api/me', auth, (req,res)=>res.json({user:req.user}));
app.get('/api/users', auth, admin, (req,res)=>res.json(db.prepare('SELECT id,username,role,active FROM users ORDER BY username').all()));
app.post('/api/users', auth, admin, (req,res)=>{
 const username=String(req.body.username||'').trim();
 const password=String(req.body.password||'');
 const role=req.body.role==='admin'?'admin':'staff';
 if(!/^[a-zA-Z0-9._-]{3,32}$/.test(username)) return res.status(400).json({error:'Tên đăng nhập cần 3-32 ký tự, chỉ gồm chữ, số, dấu chấm, gạch ngang hoặc gạch dưới.'});
 if(password.length<8) return res.status(400).json({error:'Mật khẩu phải có ít nhất 8 ký tự.'});
 try { const info=db.prepare('INSERT INTO users(username,password_hash,role) VALUES(?,?,?)').run(username,bcrypt.hashSync(password,12),role); res.json({id:info.lastInsertRowid,username,role}); }
 catch { res.status(409).json({error:'Tên đăng nhập đã tồn tại.'}); }
});
app.patch('/api/users/:id/active', auth, admin, (req,res)=>{
 if(Number(req.params.id)===req.user.id && req.body.active===false) return res.status(400).json({error:'Không thể tự khóa tài khoản đang đăng nhập.'});
 db.prepare('UPDATE users SET active=? WHERE id=?').run(req.body.active?1:0,req.params.id); res.json({ok:true});
});
app.get('/api/products', auth, (req,res)=>res.json(db.prepare('SELECT id,name FROM products WHERE active=1 ORDER BY name').all()));
app.post('/api/products', auth, admin, (req,res)=>{
 const name=String(req.body.name||'').trim();
 if(!name) return res.status(400).json({error:'Tên sản phẩm không được để trống.'});
 try { const info=db.prepare('INSERT INTO products(name) VALUES(?)').run(name); res.json({id:info.lastInsertRowid,name}); }
 catch { res.status(409).json({error:'Sản phẩm đã tồn tại.'}); }
});
app.put('/api/products/:id', auth, admin, (req,res)=>{
 const name=String(req.body.name||'').trim();
 if(!name) return res.status(400).json({error:'Tên sản phẩm không được để trống.'});
 try { db.prepare('UPDATE products SET name=? WHERE id=?').run(name,req.params.id); res.json({ok:true}); }
 catch { res.status(409).json({error:'Tên sản phẩm đã tồn tại.'}); }
});
app.delete('/api/products/:id', auth, admin, (req,res)=>{
 db.prepare('UPDATE products SET active=0 WHERE id=?').run(req.params.id); res.json({ok:true});
});
app.get('/api/checks', auth, (req,res)=>{
 const from=req.query.from || '0000-01-01', to=req.query.to || '9999-12-31';
 const rows=db.prepare(`
 SELECT c.*, p.name product_name, u.username created_by_name
 FROM checks c JOIN products p ON p.id=c.product_id LEFT JOIN users u ON u.id=c.created_by
 WHERE c.check_date BETWEEN ? AND ? ORDER BY c.check_date DESC, p.name, c.shift
 `).all(from,to);
 const lastByDayProduct = new Map();
 for(const r of rows) {
   const key=r.product_id+'|'+r.check_date;
   const old=lastByDayProduct.get(key);
   if(!old || shiftOrder(r.shift)>shiftOrder(old.shift)) lastByDayProduct.set(key,r);
 }
 const daily = Array.from(lastByDayProduct.values());
 const result = daily.map(r=>{
   const prev=db.prepare(`SELECT c.stock_count FROM checks c WHERE c.product_id=? AND c.check_date=date(?,'-1 day')
     ORDER BY CASE c.shift WHEN 'Ca 3' THEN 3 WHEN 'Ca 2' THEN 2 ELSE 1 END DESC LIMIT 1`).get(r.product_id,r.check_date);
   const sold=prev ? Math.max(0, Number(prev.stock_count)-Number(r.stock_count)) : 0;
   const received=db.prepare('SELECT COALESCE(SUM(received),0) n FROM checks WHERE product_id=? AND check_date=?').get(r.product_id,r.check_date).n;
   return { ...r, received:Number(received), sold };
 });
 res.json(result);
});
function shiftOrder(s){ return ({'Ca 1':1,'Ca 2':2,'Ca 3':3,'Sáng':1,'Chiều':2,'Tối':3}[s]||0); }
app.post('/api/checks', auth, (req,res)=>{
 const { date, productId, shift, received=0, stockCount=0, notes='' }=req.body||{};
 if(!/^\d{4}-\d{2}-\d{2}$/.test(String(date||''))) return res.status(400).json({error:'Ngày không hợp lệ.'});
 if(!['Ca 1','Ca 2','Ca 3'].includes(shift)) return res.status(400).json({error:'Ca không hợp lệ.'});
 const product=db.prepare('SELECT id FROM products WHERE id=? AND active=1').get(Number(productId));
 if(!product) return res.status(400).json({error:'Vui lòng chọn sản phẩm.'});
 const n=Number(received), stock=Number(stockCount);
 if(!Number.isFinite(n)||n<0||!Number.isFinite(stock)||stock<0) return res.status(400).json({error:'Số lượng phải là số không âm.'});
 try {
  const info=db.prepare(`INSERT INTO checks(check_date,product_id,shift,received,stock_count,notes,created_by)
   VALUES(?,?,?,?,?,?,?) ON CONFLICT(check_date,product_id,shift) DO UPDATE SET
   received=excluded.received, stock_count=excluded.stock_count, notes=excluded.notes,
   created_by=excluded.created_by, updated_at=CURRENT_TIMESTAMP`)
   .run(date,Number(productId),shift,n,stock,String(notes||''),req.user.id);
  res.json({ok:true,id:info.lastInsertRowid});
 } catch(e){res.status(500).json({error:'Không thể lưu dữ liệu kiểm hàng.'});}
});
app.delete('/api/checks/:id', auth, admin, (req,res)=>{
 db.prepare('DELETE FROM checks WHERE id=?').run(req.params.id); res.json({ok:true});
});
app.get('/api/export', auth, (req,res)=>{
 const from=req.query.from||'0000-01-01', to=req.query.to||'9999-12-31';
 const rows=db.prepare(`SELECT c.check_date AS 'Ngày', p.name AS 'Tên sản phẩm', c.shift AS 'Ca',
 c.received AS 'Nhập', c.stock_count AS 'Tồn cuối ca', c.notes AS 'Chú thích'
 FROM checks c JOIN products p ON p.id=c.product_id WHERE c.check_date BETWEEN ? AND ?
 ORDER BY c.check_date,p.name,c.shift`).all(from,to);
 const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'Kiem hang');
 const out=XLSX.write(wb,{type:'buffer',bookType:'xlsx'});
 res.setHeader('Content-Disposition','attachment; filename="EFFOC-kiem-hang.xlsx"');
 res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); res.send(out);
});
app.get('/api/summary', auth, (req,res)=>{
 const from=req.query.from||'0000-01-01',to=req.query.to||'9999-12-31';
 const count=db.prepare('SELECT COUNT(*) n FROM checks WHERE check_date BETWEEN ? AND ?').get(from,to).n;
 const inbound=db.prepare('SELECT COALESCE(SUM(received),0) n FROM checks WHERE check_date BETWEEN ? AND ?').get(from,to).n;
 const products=db.prepare('SELECT COUNT(DISTINCT product_id) n FROM checks WHERE check_date BETWEEN ? AND ?').get(from,to).n;
 res.json({entries:count,received:inbound,products});
});
app.listen(PORT,HOST,()=>console.log('EFFOC LAN server listening on '+HOST+':'+PORT));