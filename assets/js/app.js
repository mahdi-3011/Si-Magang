// SIM-MAGANG — prototipe front-end (Vanilla JS + localStorage). BUKAN untuk produksi.
(()=>{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=new Date(),TODAY=new Date(now-now.getTimezoneOffset()*6e4).toISOString().slice(0,10),HM=()=>new Date().toTimeString().slice(0,5);
const fd=d=>d?new Date(d+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'-';
let db;try{db=JSON.parse(localStorage[KEY])}catch(e){}
if(!db){db=buatDataDemo();save()}
function save(){localStorage[KEY]=JSON.stringify(db)}
const uid=p=>p+Date.now()+Math.random().toString(36).slice(2,5);
const U=id=>db.users.find(u=>u.id==id)||{name:'-'};
let me=U(sessionStorage.sim||''),st={},chart;if(me.name=='-')me=null;
const MENU={
 mhs:[['dash','🏠 Dashboard'],['absen','🕒 Absensi'],['log','📝 Log Harian'],['izin','🩺 Izin / Sakit'],['bimbingan','👥 Bimbingan'],['nilai','⭐ Penilaian'],['notif','🔔 Notifikasi'],['laporan','🖨️ Laporan']],
 dosen:[['dash','🏠 Dashboard'],['mhs','🎓 Mahasiswa Bimbingan'],['verif','🔍 Monitoring Log'],['bimbingan','📅 Jadwal & Catatan'],['nilai','⭐ Penilaian'],['laporan','🖨️ Laporan'],['notif','🔔 Notifikasi']],
 lap:[['dash','🏠 Dashboard'],['mhs','🎓 Mahasiswa'],['verif','✅ Verifikasi Log'],['absen','🕒 Absensi Mahasiswa'],['izin','🩺 Izin / Sakit'],['nilai','⭐ Penilaian'],['laporan','🖨️ Laporan'],['notif','🔔 Notifikasi']]};
const ROLE={mhs:'Mahasiswa',dosen:'Dosen Pembimbing',lap:'Pembimbing Lapangan'};
const myStudents=()=>db.users.filter(u=>u.role=='mhs'&&(me.role=='mhs'?u.id==me.id:me.role=='dosen'?u.dosenId==me.id:u.lapId==me.id));
const ids=()=>myStudents().map(u=>u.id);
const bd=s=>`<span class="badge b-${s.toLowerCase().split(' ')[0]}">${esc(s)}</span>`;
const notify=(u,msg)=>db.notifs.push({id:uid('n'),uid:u,msg,read:false,t:TODAY});
const pct=u=>{const c=db.cfg,tot=Math.max(1,(new Date(c.selesai)-new Date(c.mulai))/864e5),el=Math.min(tot,Math.max(0,(new Date(TODAY)-new Date(c.mulai))/864e5));return Math.round(el/tot*100)};
const empty=c=>`<tr><td colspan="${c}" style="text-align:center;color:var(--m)">Belum ada data.</td></tr>`;
const nameOpt=l=>l.map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join('');
const DEMO=[['Mahasiswa','mahasiswa@demo.id','MhsDemo123'],['Dosen Pembimbing','dosen@demo.id','DosenDemo123'],['Pembimbing Lapangan','lapangan@demo.id','Lapangan123']];
const toast=m=>alert(m);

// ---------- Halaman publik ----------
function pubPage(){return `<div class="pub"><div class="hero"><img class="logo" src="assets/img/logo.png" alt="Logo" width="110"><h1>SIM-MAGANG</h1><p>Sistem Manajemen dan Monitoring Mahasiswa Magang / Praktik Industri</p>
<a class="btn" href="#login">Login</a> <a class="btn o" href="#register">Registrasi</a></div>
<div class="grid">${[['Absensi','Datang & pulang harian dengan status ketepatan waktu.'],['Log Aktivitas','Catat kegiatan harian dan pantau verifikasi pembimbing.'],['Monitoring','Dosen memantau kehadiran, log, dan jadwal kunjungan.'],['Penilaian & Laporan','Evaluasi pembimbing dan laporan siap cetak.']].map(f=>`<div class="card"><h3>${f[0]}</h3><p>${f[1]}</p></div>`).join('')}</div>
<p class="demo-note">Ini prototipe front-end: data tersimpan di browser (<i>localStorage</i>), belum aman untuk produksi.</p></div>`}
function loginPage(){return `<div class="auth"><div class="card"><img class="logo" src="assets/img/logo.png" alt="Logo" width="84"><h2 style="text-align:center">Login</h2><form id="fl"><label>Email</label><input id="em" type="email" required><label>Password</label><input id="pw" type="password" required>
<label style="display:flex;gap:.4rem;align-items:center"><input type="checkbox" id="sp" style="width:auto"> Tampilkan password</label><div class="err" id="er"></div><p><button class="btn">Login</button> <a href="#register">Registrasi</a></p></form>
<div class="demo"><b>Akun Demo</b> (hanya simulasi)${DEMO.map(a=>`<div class="dm"><div><b>${a[0]}</b><br>Email: <code>${a[1]}</code><br>Password: <code>${a[2]}</code></div><button type="button" class="btn sm o" data-fill="${a[1]}|${a[2]}">Pakai</button></div>`).join('')}</div>
<p><button class="btn sm er" id="rs">Reset Data Demo</button> <a href="#">← Beranda</a></p></div></div>`}
function regPage(){const r=st.reg||'mhs';return `<div class="auth"><div class="card"><h2>Registrasi</h2><form id="fr"><label>Jenis akun</label><select id="rr"><option value="mhs">Mahasiswa</option><option value="dosen">Dosen Pembimbing</option><option value="lap">Pembimbing Lapangan</option></select>
<label>Nama lengkap</label><input name="name" required><label>Email</label><input name="email" type="email" required><label>Nomor telepon</label><input name="hp" required>
${r=='mhs'?`<label>NIM</label><input name="nim" required><label>Program studi</label><input name="prodi" required><label>Angkatan</label><input name="angkatan" required><label>Dosen pembimbing</label><select name="dosenId">${nameOpt(db.users.filter(u=>u.role=='dosen'))}</select><label>Pembimbing lapangan</label><select name="lapId">${nameOpt(db.users.filter(u=>u.role=='lap'))}</select>`:r=='dosen'?`<label>NIDN/NIP</label><input name="nidn" required><label>Program studi</label><input name="prodi" required>`:`<label>Jabatan</label><input name="jabatan" required><label>Perusahaan/instansi</label><input name="company" required>`}
<label>Password (min. 8 karakter)</label><input name="pass" type="password" minlength="8" required><label>Konfirmasi password</label><input name="pass2" type="password" required><div class="err" id="er"></div>
<p><button class="btn">Daftar</button> <a href="#login">Sudah punya akun?</a></p></form></div></div>`}

// ---------- Shell ----------
function shell(r){const m=MENU[me.role];return `<div id="shell"><nav id="side"><div class="lg"><img src="assets/img/logo.png" alt="Logo"></div><h3>SIM-MAGANG</h3><small>${ROLE[me.role]}</small><hr style="opacity:.2">${m.map(x=>`<a href="#${x[0]}" class="${x[0]==r?'on':''}">${x[1]}</a>`).join('')}<a href="#" id="lo">🚪 Keluar</a></nav>
<div id="main"><div id="top"><button class="btn sm" id="ham">☰</button><img class="tb" src="assets/img/logo.png" alt=""><b class="sp">SIM-MAGANG</b><a href="#notif">🔔 ${db.notifs.filter(n=>n.uid==me.id&&!n.read).length}</a><span>${esc(me.name)}</span></div><div id="cont"><div class="demo-note">Mode prototipe — data hanya di browser ini.</div>${view(r)}</div></div></div>`}

// ---------- Tampilan ----------
function view(r){const f={dash,absen,log,izin,bimbingan,nilai,notif,laporan,mhs,verif}[r];return f?f():'<p>Halaman tidak ditemukan.</p>'}
function dash(){const s=ids(),L=db.logs.filter(l=>s.includes(l.uid)),A=db.att.filter(a=>s.includes(a.uid)),c=x=>L.filter(l=>l.status==x).length,tA=A.filter(a=>a.date==TODAY);
 const stats=[['Mahasiswa',s.length],['Menunggu verifikasi',c('menunggu')],['Disetujui',c('disetujui')],['Perlu revisi',c('revisi')],['Terlambat',A.filter(a=>a.late).length],['Progres magang',pct()+'%']];
 const lowLog=myStudents().filter(u=>!db.logs.some(l=>l.uid==u.id&&l.date==TODAY)).map(u=>u.name);
 const lastN=db.logs.filter(l=>l.status=='revisi'&&s.includes(l.uid)).length;
 return `<h2>Halo, ${esc(me.name)}</h2><p style="color:var(--m)">${me.role=='mhs'?esc(U(me.lapId).company)+' · '+fd(db.cfg.mulai)+' – '+fd(db.cfg.selesai):'Ringkasan mahasiswa '+(me.role=='dosen'?'bimbingan':'di perusahaan')}</p>
 <div class="grid">${stats.map(x=>`<div class="card stat"><b>${x[1]}</b><span>${x[0]}</span></div>`).join('')}</div>
 <div class="grid g2"><div class="card"><h3>Kehadiran</h3><canvas id="ch" height="160"></canvas></div>
 <div class="card"><h3>Hari ini (${fd(TODAY)})</h3>${me.role=='mhs'?(tA[0]?`<p>Datang ${tA[0].in}${tA[0].out?' · Pulang '+tA[0].out:' · belum absen pulang'}</p>`:'<p>Anda belum absen datang. <a href="#absen">Absen sekarang</a></p>'):`<p>Sudah absen datang: ${tA.length}/${s.length}</p><p>Belum mengisi log hari ini: ${esc(lowLog.join(', ')||'—')}</p>`}
 <h3>Jadwal terdekat</h3>${db.visits.filter(v=>s.includes(v.uid)&&v.date>=TODAY).map(v=>`<p>${fd(v.date)} — ${esc(v.jenis)} (${esc(U(v.uid).name)})</p>`).join('')||'<p>Tidak ada.</p>'}</div></div>
 <div class="card"><h3>Aktivitas terbaru</h3><div class="tw"><table><tr><th>Tanggal</th><th>Mahasiswa</th><th>Kegiatan</th><th>Status</th></tr>${L.slice(-5).reverse().map(l=>`<tr><td>${fd(l.date)}</td><td>${esc(U(l.uid).name)}</td><td>${esc(l.uraian)}</td><td>${bd(l.status)}</td></tr>`).join('')||empty(4)}</table></div></div>`}
function absen(){const s=ids(),isM=me.role=='mhs',t=db.att.find(a=>a.uid==me.id&&a.date==TODAY);
 const rows=db.att.filter(a=>s.includes(a.uid)).sort((a,b)=>b.date.localeCompare(a.date));
 return `<h2>Absensi</h2>${isM?`<div class="card"><p>Jam kerja ${db.cfg.masuk} · batas terlambat ${db.cfg.batas}. Waktu mengikuti jam perangkat (tanpa GPS/validasi server).</p>
 <button class="btn ok" data-act="in" ${t?'disabled':''}>Absen Datang</button> <button class="btn" data-act="out" ${!t||t.out?'disabled':''}>Absen Pulang</button>
 <p>${t?`Datang ${t.in} (${t.late?'terlambat':'tepat waktu'})${t.out?' · Pulang '+t.out:''}`:'Belum absen hari ini.'}</p></div>`:''}
 <div class="card tw"><table><tr><th>Tanggal</th>${isM?'':'<th>Mahasiswa</th>'}<th>Datang</th><th>Pulang</th><th>Status</th></tr>${rows.map(a=>`<tr><td>${fd(a.date)}</td>${isM?'':`<td>${esc(U(a.uid).name)}</td>`}<td>${a.in}</td><td>${a.out||'-'}</td><td>${bd(a.late?'Terlambat':'Hadir')}</td></tr>`).join('')||empty(5)}</table></div>`}
function log(){const e=db.logs.find(l=>l.id==st.edit)||{};const q=(st.q||'').toLowerCase(),fs=st.fs||'';
 const rows=db.logs.filter(l=>l.uid==me.id&&(!fs||l.status==fs)&&(l.uraian+l.divisi).toLowerCase().includes(q)).sort((a,b)=>b.date.localeCompare(a.date));
 return `<h2>Log Harian</h2><div class="card"><h3>${e.id?'Edit':'Tambah'} log</h3><form id="fg"><div class="grid"><div><label>Tanggal</label><input type="date" name="date" value="${e.date||TODAY}" required></div><div><label>Mulai</label><input type="time" name="mulai" value="${e.mulai||'08:00'}" required></div><div><label>Selesai</label><input type="time" name="selesai" value="${e.selesai||'16:00'}" required></div><div><label>Divisi/unit</label><input name="divisi" value="${esc(e.divisi||'')}" required></div></div>
 <label>Uraian aktivitas</label><textarea name="uraian" required>${esc(e.uraian||'')}</textarea><label>Hasil pekerjaan</label><textarea name="hasil" required>${esc(e.hasil||'')}</textarea><label>Kendala & tindak lanjut</label><textarea name="kendala">${esc(e.kendala||'')}</textarea>
 <p><button class="btn o" data-send="0">Simpan Draft</button> <button class="btn" data-send="1">Kirim untuk Verifikasi</button></p></form></div>
 <div class="card"><div class="grid"><input id="q" placeholder="Cari…" value="${esc(st.q||'')}"><select id="fs"><option value="">Semua status</option>${['draft','menunggu','disetujui','revisi'].map(x=>`<option ${fs==x?'selected':''}>${x}</option>`).join('')}</select></div>
 <div class="tw"><table><tr><th>Tanggal</th><th>Kegiatan</th><th>Status</th><th>Komentar</th><th></th></tr>${rows.map(l=>`<tr><td>${fd(l.date)}</td><td>${esc(l.uraian)}</td><td>${bd(l.status)}</td><td>${esc((l.hist.filter(h=>h.note).pop()||{}).note||'')}</td><td>${['draft','revisi'].includes(l.status)?`<button class="btn sm o" data-edit="${l.id}">Edit</button>`:''}</td></tr>`).join('')||empty(5)}</table></div></div>`}
function verif(){const s=ids(),isL=me.role=='lap',rows=db.logs.filter(l=>s.includes(l.uid)&&l.status!='draft').sort((a,b)=>(a.status=='menunggu'?0:1)-(b.status=='menunggu'?0:1)||b.date.localeCompare(a.date));
 return `<h2>${isL?'Verifikasi Log Harian':'Monitoring Log'}</h2><div class="card tw"><table><tr><th>Tanggal</th><th>Mahasiswa</th><th>Kegiatan / Hasil</th><th>Status</th><th>Aksi</th></tr>${rows.map(l=>`<tr><td>${fd(l.date)}</td><td>${esc(U(l.uid).name)}</td><td>${esc(l.uraian)}<br><small>${esc(l.hasil)} · Kendala: ${esc(l.kendala)}</small></td><td>${bd(l.status)}</td><td>${isL&&l.status=='menunggu'?`<button class="btn sm ok" data-v="${l.id}|ok">Setujui</button> <button class="btn sm er" data-v="${l.id}|rev">Revisi</button>`:`<button class="btn sm o" data-v="${l.id}|cm">Komentar</button>`}</td></tr>`).join('')||empty(5)}</table></div>`}
function izin(){const isM=me.role=='mhs',rows=db.leaves.filter(i=>ids().includes(i.uid)).reverse();
 return `<h2>Izin / Sakit</h2>${isM?`<div class="card"><form id="fi"><div class="grid"><div><label>Tanggal</label><input type="date" name="date" value="${TODAY}" required></div><div><label>Jenis</label><select name="jenis"><option>Izin</option><option>Sakit</option></select></div></div><label>Alasan</label><textarea name="alasan" required></textarea><p><button class="btn">Ajukan</button></p></form></div>`:''}
 <div class="card tw"><table><tr><th>Tanggal</th><th>Mahasiswa</th><th>Jenis</th><th>Alasan</th><th>Status</th><th></th></tr>${rows.map(i=>`<tr><td>${fd(i.date)}</td><td>${esc(U(i.uid).name)}</td><td>${i.jenis}</td><td>${esc(i.alasan)}<br><small>${esc(i.catatan||'')}</small></td><td>${bd(i.status)}</td><td>${me.role=='lap'&&i.status=='menunggu'?`<button class="btn sm ok" data-lv="${i.id}|disetujui">Setujui</button> <button class="btn sm er" data-lv="${i.id}|ditolak">Tolak</button>`:''}</td></tr>`).join('')||empty(6)}</table></div>`}
function bimbingan(){const rows=db.visits.filter(v=>ids().includes(v.uid)).sort((a,b)=>b.date.localeCompare(a.date));
 return `<h2>Bimbingan & Monitoring</h2>${me.role=='dosen'?`<div class="card"><form id="fv"><div class="grid"><div><label>Mahasiswa</label><select name="uid">${nameOpt(myStudents())}</select></div><div><label>Tanggal</label><input type="date" name="date" required></div><div><label>Jenis</label><select name="jenis"><option>Kunjungan industri</option><option>Konsultasi daring</option><option>Konsultasi luring</option><option>Monitoring</option></select></div></div><label>Catatan / tindak lanjut</label><textarea name="catatan"></textarea><p><button class="btn">Simpan</button></p></form></div>`:''}
 <div class="card tw"><table><tr><th>Tanggal</th><th>Mahasiswa</th><th>Jenis</th><th>Catatan</th><th>Status</th></tr>${rows.map(v=>`<tr><td>${fd(v.date)}</td><td>${esc(U(v.uid).name)}</td><td>${esc(v.jenis)}</td><td>${esc(v.catatan)}</td><td>${bd(v.date<TODAY?'Selesai':'Terjadwal')}</td></tr>`).join('')||empty(5)}</table></div>`}
const ASP=['Kedisiplinan','Tanggung jawab','Inisiatif','Kerja sama','Komunikasi','Etika & sikap profesional','Keterampilan teknis','Pemecahan masalah','Kualitas hasil kerja'];
function nilai(){const ev=db.evals.filter(e=>ids().includes(e.uid));const can=me.role!='mhs';
 return `<h2>Penilaian</h2>${can?`<div class="card"><h3>Isi evaluasi (${me.role=='lap'?'pembimbing lapangan':'dosen'}) — skala 1–4</h3><form id="fe"><label>Mahasiswa</label><select name="uid">${nameOpt(myStudents())}</select><div class="grid">${ASP.map((a,i)=>`<div><label>${a}</label><select name="a${i}"><option>4</option><option>3</option><option>2</option><option>1</option></select></div>`).join('')}</div><label>Komentar & rekomendasi</label><textarea name="kom"></textarea><p><button class="btn">Simpan</button></p></form></div>`:''}
 <div class="card tw"><table><tr><th>Tanggal</th><th>Mahasiswa</th><th>Penilai</th><th>Rata-rata (1–4)</th><th>Komentar</th></tr>${ev.map(e=>`<tr><td>${fd(e.date)}</td><td>${esc(U(e.uid).name)}</td><td>${ROLE[U(e.by).role]}</td><td>${e.avg}</td><td>${esc(e.kom)}</td></tr>`).join('')||empty(5)}</table><small>Nilai akhir belum dihitung karena bobot penilaian belum ditetapkan.</small></div>`}
function notif(){const n=db.notifs.filter(x=>x.uid==me.id).reverse();
 return `<h2>Notifikasi</h2><div class="card"><button class="btn sm o" data-act="readall">Tandai semua dibaca</button>${n.map(x=>`<p style="${x.read?'color:var(--m)':'font-weight:600'}">${fd(x.t)} — ${esc(x.msg)}</p>`).join('')||'<p>Belum ada notifikasi.</p>'}</div>`}
function mhs(){return `<h2>Mahasiswa</h2><div class="card tw"><table><tr><th>Nama</th><th>NIM</th><th>Perusahaan</th><th>Dosen</th><th>Periode</th><th>Hadir</th><th>Log</th></tr>${myStudents().map(u=>`<tr><td>${esc(u.name)}</td><td>${u.nim}</td><td>${esc(U(u.lapId).company)}</td><td>${esc(U(u.dosenId).name)}</td><td>${fd(db.cfg.mulai)} – ${fd(db.cfg.selesai)}</td><td>${db.att.filter(a=>a.uid==u.id).length}</td><td>${db.logs.filter(l=>l.uid==u.id).length}</td></tr>`).join('')||empty(7)}</table></div>`}
function laporan(){const sel=st.ls||ids()[0],j=st.lj||'log',a=st.la||'',b=st.lb||'9999',u=U(sel),inR=d=>d>=a&&d<=b;
 let h,rows;
 if(j=='log'){h=['Tanggal','Kegiatan','Hasil','Status'];rows=db.logs.filter(l=>l.uid==sel&&inR(l.date)).map(l=>[fd(l.date),l.uraian,l.hasil,l.status])}
 else if(j=='absen'){h=['Tanggal','Datang','Pulang','Status'];rows=db.att.filter(x=>x.uid==sel&&inR(x.date)).map(x=>[fd(x.date),x.in,x.out||'-',x.late?'Terlambat':'Tepat waktu'])}
 else{h=['Tanggal','Penilai','Rata-rata','Komentar'];rows=db.evals.filter(e=>e.uid==sel&&inR(e.date)).map(e=>[fd(e.date),ROLE[U(e.by).role],e.avg,e.kom])}
 st.rep={h,rows,n:u.name};
 return `<h2 class="np">Laporan</h2><div class="card np"><div class="grid"><div><label>Mahasiswa</label><select id="ls">${myStudents().map(x=>`<option value="${x.id}" ${x.id==sel?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div><div><label>Jenis</label><select id="lj"><option value="log" ${j=='log'?'selected':''}>Aktivitas harian</option><option value="absen" ${j=='absen'?'selected':''}>Rekap absensi</option><option value="eval" ${j=='eval'?'selected':''}>Evaluasi</option></select></div><div><label>Dari</label><input type="date" id="la" value="${a}"></div><div><label>Sampai</label><input type="date" id="lb" value="${b=='9999'?'':b}"></div></div>
 <p><button class="btn" onclick="window.print()">Cetak / Simpan PDF</button> <button class="btn o" data-act="csv">Ekspor CSV</button></p></div>
 <div class="card"><h3>Laporan ${j=='log'?'Aktivitas Harian':j=='absen'?'Rekap Absensi':'Evaluasi'}</h3><p>${esc(u.name)} · NIM ${u.nim} · ${esc(u.prodi)}<br>${esc(U(u.lapId).company)} · ${fd(db.cfg.mulai)} – ${fd(db.cfg.selesai)}<br>Dibuat: ${fd(TODAY)}</p>
 <div class="tw"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')||empty(4)}</table></div>
 <div class="sig"><div>Mahasiswa<br><br><br>${esc(u.name)}</div><div>Pembimbing Lapangan<br><br><br>${esc(U(u.lapId).name)}</div><div>Dosen Pembimbing<br><br><br>${esc(U(u.dosenId).name)}</div></div></div>`}

// ---------- Router & event ----------
function render(){const r=(location.hash||'#').slice(1);const app=$('#app');
 if(!me){app.innerHTML=r=='login'?loginPage():r=='register'?regPage():pubPage();return}
 if(['','login','register'].includes(r)){location.hash='dash';return}
 const ok=MENU[me.role].some(m=>m[0]==r);if(!ok){location.hash='dash';return}
 app.innerHTML=shell(r);if(r=='dash')drawChart()}
function drawChart(){if(!window.Chart||!$('#ch'))return;const A=db.att.filter(a=>ids().includes(a.uid));
 chart=new Chart($('#ch'),{type:'doughnut',data:{labels:['Tepat waktu','Terlambat'],datasets:[{data:[A.filter(a=>!a.late).length,A.filter(a=>a.late).length],backgroundColor:['#1b8a4b','#c0392b']}]}})}
window.addEventListener('hashchange',()=>{st={};render()});
document.addEventListener('input',e=>{if(e.target.id=='q'){st.q=e.target.value;render();const q=$('#q');q.focus();q.setSelectionRange(99,99)}});
document.addEventListener('change',e=>{const i=e.target.id;
 if(i=='fs'){st.fs=e.target.value;render()}
 if(i=='rr'){st.reg=e.target.value;render();$('#rr').value=st.reg}
 if(i=='sp')$('#pw').type=e.target.checked?'text':'password';
 if(['ls','lj','la','lb'].includes(i)){st[i]=e.target.value;render()}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));
 if(f.id=='fl'){const u=db.users.find(x=>x.email==$('#em').value.trim().toLowerCase()&&x.pass==$('#pw').value);
  if(!u){$('#er').textContent='Email atau password salah.';return}sessionStorage.sim=u.id;me=u;location.hash='dash';render()}
 if(f.id=='fr'){const r=st.reg||'mhs';if(d.pass!=d.pass2){$('#er').textContent='Konfirmasi password tidak sama.';return}
  if(db.users.some(x=>x.email==d.email.toLowerCase())){$('#er').textContent='Email sudah terdaftar.';return}
  delete d.pass2;db.users.push({...d,id:uid('u'),role:r,email:d.email.toLowerCase()});save();toast('Registrasi berhasil. Silakan login.');location.hash='login'}
 if(f.id=='fg'){const send=document.activeElement.dataset.send=='1',e0=db.logs.find(l=>l.id==st.edit);
  const rec=e0||{id:uid('g'),uid:me.id,hist:[]};Object.assign(rec,d,{status:send?'menunggu':'draft'});rec.hist.push({t:TODAY,by:me.id,aksi:send?'Dikirim':'Draft disimpan'});
  if(!e0)db.logs.push(rec);if(send)notify(me.lapId,`${me.name} mengirim log ${fd(d.date)}.`);save();st={};render()}
 if(f.id=='fi'){db.leaves.push({id:uid('i'),uid:me.id,...d,status:'menunggu'});notify(me.lapId,`${me.name} mengajukan ${d.jenis}.`);save();render()}
 if(f.id=='fv'){db.visits.push({id:uid('v'),dosenId:me.id,...d});notify(d.uid,`Jadwal ${d.jenis} pada ${fd(d.date)}.`);save();render()}
 if(f.id=='fe'){const sc=ASP.map((_,i)=>+d['a'+i]);db.evals.push({id:uid('e'),uid:d.uid,by:me.id,date:TODAY,sc,avg:(sc.reduce((x,y)=>x+y)/sc.length).toFixed(2),kom:d.kom});notify(d.uid,'Evaluasi baru dari '+me.name);save();render()}});
document.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;const D=t.dataset;
 if(D.fill){const [a,b]=D.fill.split('|');$('#em').value=a;$('#pw').value=b}
 if(t.id=='rs'&&confirm('Kembalikan semua data ke data demo awal?')){db=buatDataDemo();save();sessionStorage.clear();me=null;render()}
 if(t.id=='lo'){e.preventDefault();sessionStorage.clear();me=null;location.hash='';render()}
 if(t.id=='ham')$('#side').classList.toggle('open');else if(t.closest('#side'))$('#side').classList.remove('open');
 if(D.edit){st.edit=D.edit;render();scrollTo(0,0)}
 if(D.act=='in'&&confirm('Simpan absen datang sekarang ('+HM()+')?')){db.att.push({id:uid('a'),uid:me.id,date:TODAY,in:HM(),out:'',late:HM()>db.cfg.batas});save();render()}
 if(D.act=='out'&&confirm('Simpan absen pulang sekarang?')){db.att.find(a=>a.uid==me.id&&a.date==TODAY).out=HM();save();render()}
 if(D.act=='readall'){db.notifs.filter(n=>n.uid==me.id).forEach(n=>n.read=true);save();render()}
 if(D.v){const [id,k]=D.v.split('|'),l=db.logs.find(x=>x.id==id),note=prompt('Komentar'+(k=='rev'?' (wajib)':'')+':')||'';if(k=='rev'&&!note)return;
  if(k!='cm'){l.status=k=='ok'?'disetujui':'revisi'}l.hist.push({t:TODAY,by:me.id,aksi:k=='ok'?'Disetujui':k=='rev'?'Perlu revisi':'Komentar',note});
  notify(l.uid,k=='ok'?`Log ${fd(l.date)} disetujui.`:k=='rev'?`Log ${fd(l.date)} perlu revisi.`:`Catatan baru dari ${me.name}.`);save();render()}
 if(D.lv){const [id,s]=D.lv.split('|'),i=db.leaves.find(x=>x.id==id);i.status=s;i.catatan=prompt('Catatan:')||'';notify(i.uid,`Pengajuan ${i.jenis} ${s}.`);save();render()}
 if(D.act=='csv'){const r=st.rep,c=[r.h,...r.rows].map(x=>x.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+c],{type:'text/csv'}));a.download='laporan-'+r.n.replace(/ /g,'_')+'.csv';a.click()}});
render();
})();
