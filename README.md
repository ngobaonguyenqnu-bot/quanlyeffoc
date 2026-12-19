# EFFOC QUY NHON - Phan mem kiem hang

Ung dung desktop Windows cho cua hang, ho tro nhieu may tinh qua mang LAN.

## Chuc nang
- Dang nhap tai khoan admin/nhan vien.
- Danh muc ten san pham.
- Ghi nhan ngay, ten san pham, nhap them, ca, ton cuoi ca, chu thich.
- Ban tu dong = max(0, ton cuoi ca cuoi cung cua ngay truoc - ton cuoi ca cuoi cung cua ngay hien tai).
- Xuat Excel.
- Du lieu SQLite tap trung tren may chu LAN.

## Cai dat danh cho nguoi phat trien
Can cai Node.js 20+ va Windows Build Tools neu native module can rebuild.

```bash
npm install
```

## Chay may chu LAN
Tren may tinh duoc chon lam may chu:
```bash
npm run server
```
May chu lang nghe cong 3210 tren tat ca giao dien mang. Cho phep Node.js qua Windows Firewall tren mang Private. Lay IPv4 cua may chu bang lenh `ipconfig`.

## Chay giao dien desktop
Tren may chu hoac cac may tram:
```bash
npm start
```
Tai man hinh dang nhap, nhap dia chi `http://IP-MAY-CHU:3210`. May chu cung co the dung `http://127.0.0.1:3210`.

## Tai khoan mac dinh
- Username: admin
- Password ban dau: Effoc@123
- Doi mat khau va thay JWT_SECRET/ADMIN_PASSWORD trong bien moi truong truoc khi su dung that.

## Dong goi Windows
```bash
npm run dist
```
File cai dat duoc tao trong thu muc dist.

## Luu y quan trong
- Sao luu thu muc data/ dinh ky; file du lieu la data/effoc.sqlite.
- Chi mo cong 3210 trong mang LAN tin cay, khong expose ra Internet.
- Ban duoc tinh theo so ton cuoi ca, khong cong tru so nhap vao cong thuc ban theo yeu cau ban dau.
- Phan mem hien la nen tang ban dau; can kiem thu tren mang cua hang, xac nhan quy tac ca va phan quyen chi tiet truoc khi van hanh chinh thuc.
