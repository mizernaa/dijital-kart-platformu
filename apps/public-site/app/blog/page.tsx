import type { Metadata } from 'next'
import Link from 'next/link'
import { BLOG_POSTS } from '@/lib/blogPosts'
import BlogBar from '@/components/blog/BlogBar'
import Footer from '@/components/landing/Footer'
import WhatsAppButton from '@/components/WhatsAppButton'

export const metadata: Metadata = {
  title: 'Blog — Dijital Kartvizit Rehberi',
  description: 'Dijital kartvizit, NFC kartvizit ve QR kodlu kartvizit hakkında rehberler, ipuçları ve networking stratejileri.',
  alternates: { canonical: '/blog' },
}

const fmt = (d: string) => new Date(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })

export default function BlogIndex() {
  return (
    <div className="qx-landing qx-blog">
      <BlogBar />
      <main className="qx-sec qx-light qx-blog-main">
        <div className="qx-wrap qx-blog-narrow">
          <h1 className="qx-h2">Blog</h1>
          <p className="qx-intro">Dijital kartvizit, NFC ve tanışma anlarını kolaylaştırmak üzerine rehberler.</p>
          <ol className="qx-blog-list">
            {BLOG_POSTS.map(p => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="qx-blog-item">
                  <span className="qx-blog-meta">{fmt(p.date)}, {p.readMin} dakikalık okuma</span>
                  <h2>{p.title}</h2>
                  <p>{p.description}</p>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}
