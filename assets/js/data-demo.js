// Data demo SIM-MAGANG (prototipe, hanya untuk simulasi)
const KEY='simmagang_v1';
function buatDataDemo(){
  const U=[
   {id:'m1',role:'mhs',name:'Andi Pratama',email:'mahasiswa@demo.id',pass:'MhsDemo123',nim:'220101001',prodi:'Pendidikan Teknik Otomotif',angkatan:'2022',hp:'081200000001',dosenId:'d1',lapId:'l1'},
   {id:'m2',role:'mhs',name:'Siti Aisyah',email:'siti@demo.id',pass:'MhsDemo123',nim:'220101014',prodi:'Pendidikan Teknik Otomotif',angkatan:'2022',hp:'081200000002',dosenId:'d1',lapId:'l1'},
   {id:'d1',role:'dosen',name:'Dr. Budi Santoso',email:'dosen@demo.id',pass:'DosenDemo123',nidn:'0012345678',prodi:'Pendidikan Teknik Otomotif',hp:'081200000010'},
   {id:'l1',role:'lap',name:'Ahmad Hidayat',email:'lapangan@demo.id',pass:'Lapangan123',jabatan:'Kepala Bengkel',company:'PT Makassar Teknik Utama',alamat:'Jl. Perintis Kemerdekaan, Makassar',bidang:'Servis & perawatan kendaraan',hp:'081200000020'}];
  const att=[],logs=[],tugas=['Servis berkala kendaraan','Diagnosis sistem kelistrikan dengan scan tool','Penggantian kampas rem','Tune-up mesin bensin','Pemeriksaan sistem AC','Pencatatan work order'];
  let n=0;
  for(let d=2;d<=27;d++){
    const dt=new Date(2026,10,d);if([0,6].includes(dt.getDay()))continue;
    const ds='2026-11-'+String(d).padStart(2,'0');n++;
    ['m1','m2'].forEach((u,i)=>{
      const late=(n+i)%7==3;
      att.push({id:'a'+ds+u,uid:u,date:ds,in:late?'08:34':'07:5'+(n%10),out:'16:0'+(n%6),late});
      if(i==0||n%2==0){
        const st=d<20?'disetujui':d<25?(d==23?'revisi':'disetujui'):'menunggu';
        logs.push({id:'g'+ds+u,uid:u,date:ds,mulai:'08:00',selesai:'16:00',divisi:'Workshop',uraian:tugas[n%tugas.length],hasil:'Pekerjaan selesai sesuai SOP',kendala:d==23?'Alat ukur kurang':'-',status:st,
          hist:[{t:ds,by:u,aksi:'Dikirim'}].concat(st=='disetujui'?[{t:ds,by:'l1',aksi:'Disetujui',note:'Baik, lanjutkan.'}]:st=='revisi'?[{t:ds,by:'l1',aksi:'Perlu revisi',note:'Lengkapi hasil pekerjaan secara rinci.'}]:[])});
      }
    });
  }
  return {users:U,att,logs,leaves:[{id:'i1',uid:'m1',date:'2026-11-12',jenis:'Sakit',alasan:'Demam',status:'disetujui',catatan:'Semoga lekas sembuh.'}],
   visits:[{id:'v1',dosenId:'d1',uid:'m1',date:'2026-12-04',jenis:'Kunjungan industri',catatan:'Monitoring pelaksanaan magang.',status:'Terjadwal'}],
   evals:[],notifs:[{id:'n1',uid:'m1',msg:'Log 23 November perlu revisi.',read:false,t:'2026-11-23'},{id:'n2',uid:'m1',msg:'Kunjungan dosen dijadwalkan 4 Desember 2026.',read:false,t:'2026-11-27'}],
   cfg:{mulai:'2026-09-01',selesai:'2026-12-31',masuk:'08:00',batas:'08:15'}};
}
