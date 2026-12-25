const berkas = import.meta.glob('./gambar/*.webp', { eager: true, import: 'default' })
const ambil = k => Object.fromEntries(
  ['kepala', 'badan', 'lengan', 'kaki', 'penuh'].map(p => [p, berkas[`./gambar/${p}-${k}.webp`]]),
)

export const TOKOH = [
  { k: 'topi', nama: 'Topi Merah', w: '#d7262e', bisa: 'Lompat super', ket: 'Melesat tinggi, bisa dipakai saat jatuh', gambar: ambil('topi') },
  { k: 'hitam', nama: 'Hijab Hitam', w: '#2a2830', bisa: 'Payung terbang', ket: 'Melayang naik pelan sambil menarik koin', gambar: ambil('hitam') },
]

// misi: [teks, nilai dari statistik, target]
export const MISI = {
 m300:['Capai 300 meter',s=>s.meter,300],m600:['Capai 600 meter',s=>s.meter,600],m750:['Sampai ke luar angkasa',s=>s.meter,750],m1100:['Sampai ke galaksi permen',s=>s.meter,1100],
 k40:['Kumpulkan 40 koin',s=>s.koin,40],k100:['Kumpulkan 100 koin',s=>s.koin,100],i3:['Injak 3 musuh',s=>s.injak,3],i8:['Injak 8 musuh',s=>s.injak,8],
 p4:['Mantul di pegas 4 kali',s=>s.pegas,4],r2:['Naik roket 2 kali',s=>s.roket,2],b2:['Naik balon 2 kali',s=>s.balon,2],
 q4:['Pakai kekuatan 4 kali',s=>s.kuasa,4],t3:['Tukar karakter 3 kali',s=>s.tukar,3],a1:['Selamat dari jatuh pakai kekuatan',s=>s.selamat,1]};

export const baca = (kunci, bawaan) => {
  try { return JSON.parse(localStorage.getItem(kunci)) ?? bawaan } catch { return bawaan }
}
export const simpan = (kunci, nilai) => {
  try { localStorage.setItem(kunci, JSON.stringify(nilai)) } catch { /* penyimpanan diblokir */ }
}

// lengkapi daftar misi sampai 3, ambil acak dari yang belum ada
export const isiMisi = daftar => {
  const ada = daftar.filter(id => MISI[id])
  const sisa = Object.keys(MISI).filter(id => !ada.includes(id))
  while (ada.length < 3) ada.push(sisa.splice(Math.floor(Math.random() * sisa.length), 1)[0])
  return ada
}
