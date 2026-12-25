import { useCallback, useEffect, useRef, useState } from 'react'
import { buatMesin } from './mesin.js'
import { TOKOH, MISI, baca, simpan, isiMisi } from './data.js'

const KIRI = ['ArrowLeft', 'a', 'A']
const KANAN = ['ArrowRight', 'd', 'D']

function DaftarMisi({ ids, stat, selesai = [] }) {
  return (
    <ul>
      {ids.map(id => {
        const [teks, nilai, target] = MISI[id]
        const ok = selesai.includes(id)
        return (
          <li key={id} className={ok ? 'ok' : ''}>
            {teks}
            <em>{ok ? 'selesai' : stat ? `${Math.min(target, nilai(stat))}/${target}` : ''}</em>
          </li>
        )
      })}
    </ul>
  )
}

export default function LompatKeLangit() {
  const kanvas = useRef(null)
  const mesin = useRef(null)
  const [layar, setLayar] = useState('menu') // menu | main | jeda | tamat
  const [nama, setNama] = useState(() => baca('langit-nama', ['', '']))
  const [pilih, setPilih] = useState(() => baca('langit-pilih', 0))
  const [rekor, setRekor] = useState(() => baca('langit-rekor', 0))
  const [bintang, setBintang] = useState(() => baca('langit-bintang', 0))
  const [misi, setMisi] = useState(() => isiMisi(baca('langit-misi', [])))
  const [hud, setHud] = useState({ meter: 0, koin: 0, aktif: 0, cd: 0, p: 1 })
  const [hasil, setHasil] = useState(null)
  const [infoJeda, setInfoJeda] = useState(null)
  const [suara, setSuara] = useState(true)
  const [petunjuk, setPetunjuk] = useState(false)

  const namaTokoh = i => (nama[i] || '').trim() || TOKOH[i].nama
  const terbaru = useRef({})
  useEffect(() => { terbaru.current = { pilih, misi, rekor } })

  useEffect(() => { simpan('langit-nama', nama) }, [nama])
  useEffect(() => { simpan('langit-pilih', pilih) }, [pilih])
  useEffect(() => { simpan('langit-misi', misi) }, [misi])
  useEffect(() => { simpan('langit-bintang', bintang) }, [bintang])

  useEffect(() => {
    const m = buatMesin(kanvas.current, {
      pilih: () => terbaru.current.pilih,
      misi: () => terbaru.current.misi,
      saatHud: setHud,
      saatMisi: () => setBintang(b => b + 1),
      saatTamat: h => {
        const baru = h.skor > terbaru.current.rekor
        if (baru) { setRekor(h.skor); simpan('langit-rekor', h.skor) }
        setHasil({ ...h, baru, misi: terbaru.current.misi })
        setMisi(isiMisi(terbaru.current.misi.filter(id => !h.selesai.includes(id))))
        setLayar('tamat')
      },
    })
    mesin.current = m
    return () => m.hancurkan()
  }, [])

  useEffect(() => { mesin.current.aturBunyi(suara) }, [suara])
  useEffect(() => {
    if (!petunjuk) return
    const t = setTimeout(() => setPetunjuk(false), 3500)
    return () => clearTimeout(t)
  }, [petunjuk])

  const mulai = useCallback(() => { mesin.current.mulai(); setLayar('main'); setPetunjuk(true); document.activeElement?.blur() }, [])
  const keMenu = useCallback(() => { mesin.current.menu(); setLayar('menu') }, [])
  const jeda = useCallback(() => { mesin.current.jeda(); setInfoJeda(mesin.current.statistik()); setLayar('jeda') }, [])
  const lanjut = useCallback(() => { mesin.current.lanjut(); setLayar('main'); document.activeElement?.blur() }, [])

  useEffect(() => {
    const turun = e => {
      if (e.target.tagName === 'INPUT' && e.target.type === 'text') { if (e.key === 'Enter') mulai(); return }
      if (KIRI.includes(e.key)) mesin.current.arahkan('l', true)
      else if (KANAN.includes(e.key)) mesin.current.arahkan('r', true)
      else if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key) && layar === 'main') { if (!e.repeat) mesin.current.kuasa() }
      else if (['q', 'Q', 'Shift'].includes(e.key)) { if (!e.repeat) mesin.current.tukar() }
      else if (['p', 'P', 'Escape'].includes(e.key)) { if (layar === 'main') jeda(); else if (layar === 'jeda') lanjut() }
      else return
      if (layar === 'main') e.preventDefault()
    }
    const naik = e => {
      if (KIRI.includes(e.key)) mesin.current.arahkan('l', false)
      if (KANAN.includes(e.key)) mesin.current.arahkan('r', false)
    }
    const lepas = () => mesin.current.lepasSemua()
    const sembunyi = () => { if (document.hidden && layar === 'main') jeda() }
    window.addEventListener('keydown', turun)
    window.addEventListener('keyup', naik)
    window.addEventListener('blur', lepas)
    document.addEventListener('visibilitychange', sembunyi)
    return () => {
      window.removeEventListener('keydown', turun)
      window.removeEventListener('keyup', naik)
      window.removeEventListener('blur', lepas)
      document.removeEventListener('visibilitychange', sembunyi)
    }
  }, [layar, mulai, jeda, lanjut])

  const siap = hud.cd <= 0
  const lain = 1 - hud.aktif

  return (
    <>
      <canvas id="layar" ref={kanvas} aria-label="Arena permainan. Panah kiri dan kanan untuk bergerak, spasi untuk kekuatan, Q untuk tukar karakter." />

      {(layar === 'main' || layar === 'jeda') && (
        <div id="hud">
          <div className="atas">
            <div className="skor">
              <div><b className="angka">{hud.meter}</b>meter</div>
              <div><b className="angka">{hud.koin}</b>koin</div>
            </div>
            <div className="alat">
              <button aria-pressed={suara} onClick={e => { setSuara(!suara); e.currentTarget.blur() }}>
                Suara: {suara ? 'nyala' : 'mati'}
              </button>
              <button onClick={jeda}>Jeda</button>
            </div>
          </div>
          <div className="bawah">
            <button id="tukar" aria-label={`Tukar ke ${namaTokoh(lain)}`} onClick={() => mesin.current.tukar()}>
              <img src={TOKOH[lain].gambar.kepala} alt="" /><span>Tukar</span>
            </button>
            <button
              id="kuasa" className={siap ? 'siap' : ''} disabled={!siap} style={{ '--p': hud.p }}
              aria-label={`${namaTokoh(hud.aktif)}: ${TOKOH[hud.aktif].bisa}${siap ? '' : ', belum siap'}`}
              onClick={() => mesin.current.kuasa()}
            >
              <img src={TOKOH[hud.aktif].gambar.kepala} alt="" />
              <span>{siap ? TOKOH[hud.aktif].bisa : `${hud.cd} detik`}</span>
            </button>
          </div>
        </div>
      )}
      {layar === 'main' && petunjuk && (
        <div id="petunjuk"><span>&larr; tahan kiri</span><span>tahan kanan &rarr;</span></div>
      )}

      {layar === 'menu' && (
        <section id="mulai" className="panel">
          <h1>Lompat ke Langit</h1>
          <div className="duo">
            {TOKOH.map((t, i) => (
              <div key={t.k} className="karakter" style={{ '--w': t.w }}>
                <label>
                  <input type="radio" name="pilih" checked={pilih === i} onChange={() => setPilih(i)} />
                  <img src={t.gambar.penuh} alt={`Karakter balok ${t.nama}`} />
                  <b>{t.bisa}</b>
                  <small>{t.ket}</small>
                </label>
                <input
                  type="text" maxLength={12} placeholder={t.nama} autoComplete="off"
                  aria-label={`Nama karakter ${i + 1}`} value={nama[i] || ''}
                  onChange={e => { const v = e.target.value; setNama(TOKOH.map((_, n) => (n === i ? v : nama[n] || ''))) }}
                />
              </div>
            ))}
          </div>
          <div className="misi">
            <h2>Misi kamu <small>{bintang} bintang</small></h2>
            <DaftarMisi ids={misi} />
          </div>
          <button className="utama" onClick={mulai}>Mulai lompat</button>
          <p className="cara">Tahan sisi kiri atau kanan layar untuk bergerak. Di laptop pakai panah, spasi untuk kekuatan, Q untuk tukar karakter.</p>
        </section>
      )}

      {layar === 'jeda' && infoJeda && (
        <section id="henti" className="panel">
          <div className="kartu">
            <h2>Istirahat dulu</h2>
            <div className="misi"><h2>Misi</h2><DaftarMisi ids={misi} stat={infoJeda.stat} selesai={infoJeda.selesai} /></div>
            <button className="utama" autoFocus onClick={lanjut}>Lanjut</button>
            <button className="lain" onClick={keMenu}>Kembali ke awal</button>
          </div>
        </section>
      )}

      {layar === 'tamat' && hasil && (
        <section id="habis" className="panel">
          <div className="kartu">
            <h2>{hasil.sebab}</h2>
            <b className="angka" id="total">{hasil.skor}</b>
            <p>{hasil.meter} meter, {hasil.koin} koin, {hasil.injak} musuh diinjak</p>
            <p>{hasil.baru ? 'Rekor baru!' : `Rekor terbaik: ${rekor}`}</p>
            <div className="misi"><h2>Misi</h2><DaftarMisi ids={hasil.misi} selesai={hasil.selesai} /></div>
            <button className="utama" autoFocus onClick={mulai}>Main lagi</button>
            <button className="lain" onClick={keMenu}>Ganti karakter</button>
          </div>
        </section>
      )}
    </>
  )
}
