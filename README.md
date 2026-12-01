# SIM-MAGANG
Prototipe Sistem Manajemen & Monitoring Mahasiswa Magang / Praktik Industri (HTML + CSS + Vanilla JS + `localStorage`).

## Menjalankan di MacBook
- Cara cepat: klik dua kali `index.html` (butuh internet untuk Chart.js CDN), atau
- VS Code → ekstensi **Live Server** → klik kanan `index.html` → *Open with Live Server*.
- Dari HP/tablet (satu Wi-Fi): jalankan `python3 -m http.server 8000` di folder ini, buka `http://IP-MacBook:8000`.

## Deploy ke GitHub Pages
`git init && git add . && git commit -m "SIM-MAGANG" && git branch -M main && git remote add origin <URL-REPO> && git push -u origin main`
Lalu Settings → Pages → Branch `main` / root.

## Akun demo (hanya simulasi)
| Role | Email | Password |
|---|---|---|
| Mahasiswa | mahasiswa@demo.id | MhsDemo123 |
| Dosen | dosen@demo.id | DosenDemo123 |
| Pemb. Lapangan | lapangan@demo.id | Lapangan123 |

Reset data: tombol **Reset Data Demo** di halaman login.

## Batasan
Autentikasi, password, dan data hanya di browser (*tidak aman untuk produksi*, tidak multi-perangkat). Absensi memakai jam perangkat tanpa GPS. Untuk produksi ganti `localStorage` dengan backend + database, hash password, dan otorisasi di server.

## Belum ada di versi ini
Log bulanan, target kompetensi, pusat dokumen, lampiran bukti, buku kendala.
