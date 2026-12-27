import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { api } from './lib/api'
import type { PublicArtifact } from './lib/api'
import './PosterPage.css'

const MUSEUM_3D_URL = 'http://localhost:5180/'

function Timeline({ items }: { items: [string, string][] }) {
  return <ol className="poster-timeline">{items.map(([when, what]) => <li key={when}><b>{when}</b><span>{what}</span></li>)}</ol>
}

function Panel({ place, title, children }: { place: string; title: string; children: ReactNode }) {
  return <section className={`poster-panel ${place}`}><h1>{title}</h1>{children}</section>
}

const GROUPS = [
  { title: 'Kháng chiến chống Pháp (1945–1954)', match: /pháp/i },
  { title: 'Kháng chiến chống Mỹ (1954–1975)', match: /mỹ/i },
]

function Exhibits() {
  const [items, setItems] = useState<PublicArtifact[] | null>(null)
  const [failed, setFailed] = useState(false)

  // Chỉ lấy hiện vật đã xuất bản từ API công khai.
  useEffect(() => {
    let active = true
    api.public.search('', { locale: 'vi' })
      .then((data) => { if (active) setItems(data) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [])

  if (failed) return <p className="poster-lead">Không tải được danh sách hiện vật.</p>
  if (!items) return <p className="poster-lead">Đang tải hiện vật…</p>

  const periodOf = (item: PublicArtifact) => String((item.metadata as Record<string, unknown> | undefined)?.period ?? '').normalize('NFC')
  const groups = [
    ...GROUPS.map((group) => ({ title: group.title, items: items.filter((item) => group.match.test(periodOf(item))) })),
    { title: 'Tư liệu khác', items: items.filter((item) => !GROUPS.some((group) => group.match.test(periodOf(item)))) },
  ].filter((group) => group.items.length)

  return <>{groups.map((group) => <section key={group.title}>
    <h2>{group.title}</h2>
    <div className="poster-grid">{group.items.map((item) => <a key={item.artifactId} href={`/public/${item.artifactId}`} target="_blank" rel="noreferrer">
      {item.coverUrl ? <img src={item.coverUrl} alt="" loading="lazy" /> : <span className="poster-noimage">✦</span>}
      <span>{item.publicName || item.title}</span>
    </a>)}</div>
  </section>)}</>
}

// Trang đầu là bìa, ảnh bìa đã có sẵn chữ.
const PAGES: { image: string; label: string; content?: ReactNode }[] = [
  { image: 'bia', label: 'Bìa: Máu đỏ, da vàng, Lạc Hồng bất diệt' },
  { image: 'trang1', label: 'Đảng Cộng sản Việt Nam', content: <Panel place="left" title="Đảng Cộng sản Việt Nam">
    <p className="poster-lead">Đảng ra đời ngày 3/2/1930 trên cơ sở hợp nhất các tổ chức cộng sản, tại hội nghị do Nguyễn Ái Quốc chủ trì ở Hương Cảng (Hồng Kông), và lãnh đạo cách mạng Việt Nam qua nhiều giai đoạn.</p>
    <Timeline items={[
      ['1930', 'Thành lập Đảng'],
      ['1945', 'Lãnh đạo Cách mạng Tháng Tám giành chính quyền'],
      ['1945–1954', 'Lãnh đạo kháng chiến chống thực dân Pháp'],
      ['1954–1975', 'Lãnh đạo kháng chiến chống Mỹ, thống nhất đất nước'],
      ['1986', 'Đại hội VI khởi xướng công cuộc Đổi mới'],
    ]} />
  </Panel> },
  { image: 'trang2', label: 'Việt Nam', content: <Panel place="right" title="Việt Nam">
    <p className="poster-lead">Từ ngày tuyên bố độc lập đến ngày đất nước thống nhất, nhân dân Việt Nam đã đi qua hai cuộc kháng chiến lớn.</p>
    <Timeline items={[
      ['2/9/1945', 'Tuyên ngôn Độc lập, khai sinh nước Việt Nam Dân chủ Cộng hòa'],
      ['19/12/1946', 'Toàn quốc kháng chiến'],
      ['7/5/1954', 'Chiến thắng Điện Biên Phủ'],
      ['21/7/1954', 'Hiệp định Genève, đất nước tạm thời chia cắt'],
      ['27/1/1973', 'Ký Hiệp định Paris'],
      ['30/4/1975', 'Giải phóng miền Nam, thống nhất đất nước'],
      ['2/7/1976', 'Đặt tên nước Cộng hòa Xã hội Chủ nghĩa Việt Nam'],
    ]} />
  </Panel> },
  { image: 'trang3', label: 'Chủ tịch Hồ Chí Minh', content: <Panel place="middle" title="Chủ tịch Hồ Chí Minh">
    <p className="poster-lead">Người sáng lập Đảng Cộng sản Việt Nam, Chủ tịch đầu tiên của nước Việt Nam Dân chủ Cộng hòa.</p>
    <Timeline items={[
      ['19/5/1890', 'Sinh tại Nam Đàn, Nghệ An'],
      ['5/6/1911', 'Rời bến Nhà Rồng đi tìm đường cứu nước'],
      ['1920', 'Tham gia sáng lập Đảng Cộng sản Pháp'],
      ['1930', 'Chủ trì hội nghị thành lập Đảng'],
      ['1941', 'Về nước trực tiếp lãnh đạo cách mạng'],
      ['2/9/1945', 'Đọc Tuyên ngôn Độc lập tại Ba Đình'],
      ['2/9/1969', 'Qua đời tại Hà Nội'],
    ]} />
  </Panel> },
  { image: 'trang4', label: 'Hiện vật tại bảo tàng', content: <Panel place="top" title="Hiện vật tại bảo tàng">
    <Exhibits />
  </Panel> },
]

export function PosterPage() {
  const [index, setIndex] = useState(0)
  const [back, setBack] = useState(false)
  const last = PAGES.length - 1

  const turn = (step: number) => {
    setBack(step < 0)
    setIndex((current) => Math.min(last, Math.max(0, current + step)))
  }

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') turn(1)
      if (event.key === 'ArrowLeft') turn(-1)
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  })

  return <main className="poster-stage">
    <button className="poster-arrow" onClick={() => turn(-1)} disabled={index === 0} aria-label="Trang trước">‹</button>
    <div className="poster-book">
      <article key={index} className={`poster-page${back ? ' from-left' : ''}`} style={{ backgroundImage: `url(/poster/${PAGES[index].image}.jpg)` }} aria-label={PAGES[index].label}>
        {PAGES[index].content}
        {index > 0 && <span className="poster-number">{index} / {last}</span>}
        {index === last && <a className="poster-link" href={MUSEUM_3D_URL} target="_blank" rel="noreferrer">Tham quan bảo tàng 3D →</a>}
      </article>
    </div>
    <button className="poster-arrow" onClick={() => turn(1)} disabled={index === last} aria-label="Trang sau">›</button>
  </main>
}
