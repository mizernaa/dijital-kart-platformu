import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Fragment, type ReactNode } from 'react'
import { LEGAL_DOCS, getLegalDoc, type LegalBlock } from '@/lib/legal'
import { COMPANY, telHref } from '@/lib/company'
import BlogBar from '@/components/blog/BlogBar'
import Footer from '@/components/landing/Footer'
import WhatsAppButton from '@/components/WhatsAppButton'

// Yalnızca tanımlı yasal sayfalar; başka her kök yol 404.
export const dynamicParams = false
export function generateStaticParams() {
  return LEGAL_DOCS.map(d => ({ legal: d.slug }))
}

type Props = { params: Promise<{ legal: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = getLegalDoc((await params).legal)
  if (!doc) return {}
  return {
    title: doc.title,
    description: doc.description,
    alternates: { canonical: `/${doc.slug}` },
    openGraph: { title: doc.title, description: doc.description, type: 'article', url: `/${doc.slug}`, siteName: 'Q-Kart', locale: 'tr_TR', images: '/assets/og-image.jpg' },
  }
}

// "[metin](/yol)" → bağlantı
function rich(text: string): ReactNode {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g)
  return parts.map((p, i) => {
    const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    return m ? <Link key={i} href={m[2]}>{m[1]}</Link> : <Fragment key={i}>{p}</Fragment>
  })
}

function Seller() {
  const rows: [string, ReactNode][] = [
    ['Unvan', `${COMPANY.title} (“${COMPANY.brand}” markası)`],
    ['Adres', COMPANY.address],
    ['E-posta', <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>],
    ['Telefon', <><a href={telHref(COMPANY.phone)}>{COMPANY.phone}</a>, <a href={telHref(COMPANY.phone2)}>{COMPANY.phone2}</a></>],
    ['MERSİS no', COMPANY.mersis],
    ['Vergi dairesi / no', `${COMPANY.taxOffice}, ${COMPANY.taxNo}`],
  ]
  return (
    <dl className="qx-legal-seller">
      {rows.map(([k, v]) => (
        <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  )
}

function Block({ b }: { b: LegalBlock }) {
  if (typeof b === 'string') return <p>{rich(b)}</p>
  if ('ul' in b) return <ul>{b.ul.map((li, i) => <li key={i}>{rich(li)}</li>)}</ul>
  if ('seller' in b) return <Seller />
  return (
    <div className="qx-legal-form">
      {b.form.map(f => <p key={f}><span>{f}:</span></p>)}
    </div>
  )
}

export default async function LegalPage({ params }: Props) {
  const doc = getLegalDoc((await params).legal)
  if (!doc) notFound()

  const others = LEGAL_DOCS.filter(d => d.slug !== doc.slug)

  return (
    <div className="qx-landing qx-blog">
      <BlogBar />
      <main className="qx-sec qx-light qx-blog-main">
        <article className="qx-wrap qx-blog-narrow qx-post qx-legal">
          <h1>{doc.title}</h1>
          <p className="qx-blog-meta">
            Son güncelleme: {doc.updated}. {doc.basis} kapsamındadır.
          </p>

          {doc.intro.map((p, i) => <p className="qx-legal-intro" key={i}>{rich(p)}</p>)}

          <nav className="qx-legal-toc" aria-label="İçindekiler">
            <h2>İçindekiler</h2>
            <ol>
              {doc.sections.map((s, i) => <li key={i}><a href={`#m${i + 1}`}>{s.h}</a></li>)}
            </ol>
          </nav>

          {doc.sections.map((s, i) => (
            <section key={i} id={`m${i + 1}`}>
              <h2><span className="qx-legal-num">{i + 1}.</span> {s.h}</h2>
              {s.blocks.map((b, j) => <Block key={j} b={b} />)}
            </section>
          ))}

          {doc.outro && <p className="qx-legal-outro">{rich(doc.outro)}</p>}

          <aside className="qx-legal-others" aria-label="Diğer yasal metinler">
            <h2>Diğer metinler</h2>
            <ul>
              {others.map(d => <li key={d.slug}><Link href={`/${d.slug}`}>{d.title}</Link></li>)}
            </ul>
          </aside>
        </article>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}
