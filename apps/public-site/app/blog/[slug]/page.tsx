import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BLOG_POSTS, getPost } from '@/lib/blogPosts'
import BlogBar from '@/components/blog/BlogBar'
import Footer from '@/components/landing/Footer'
import WhatsAppButton from '@/components/WhatsAppButton'
import { jsonLdHtml } from '@/lib/jsonLd'

const SITE = process.env.NEXT_PUBLIC_PUBLIC_SITE_URL || 'https://qansvizit.com'

export function generateStaticParams() {
  return BLOG_POSTS.map(p => ({ slug: p.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug)
  if (!post) return { title: 'Yazı Bulunamadı', robots: { index: false } }
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      url: `/blog/${post.slug}`,
      publishedTime: post.date,
      locale: 'tr_TR',
      siteName: 'Q-Kart',
      images: '/assets/og-image.jpg',
    },
    twitter: { card: 'summary_large_image', title: post.title, description: post.description, images: ['/assets/og-image.jpg'] },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const post = getPost((await params).slug)
  if (!post) notFound()

  const url = `${SITE}/blog/${post.slug}`
  const org = { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Q-Kart', url: SITE, logo: `${SITE}/assets/logo-512.png` }
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        image: `${SITE}/assets/og-image.jpg`,
        datePublished: post.date,
        dateModified: post.date,
        inLanguage: 'tr-TR',
        author: org,
        publisher: org,
        mainEntityOfPage: url,
        articleSection: post.sections.map(s => s.h),
        about: { '@type': 'Thing', name: 'NFC dijital kartvizit' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Q-Kart', item: SITE },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ],
  }

  return (
    <div className="qx-landing qx-blog">
      <BlogBar />
      <main className="qx-sec qx-light qx-blog-main">
        <article className="qx-wrap qx-blog-narrow qx-post">
          <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />
          <Link href="/blog" className="qx-post-back">Tüm yazılar</Link>
          <h1>{post.title}</h1>
          <p className="qx-blog-meta">
            {new Date(post.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}, {post.readMin} dakikalık okuma
          </p>

          {post.sections.map((s, i) => (
            <section key={i}>
              <h2>{s.h}</h2>
              {s.p.map((para, j) => <p key={j}>{para}</p>)}
            </section>
          ))}

          <aside className="qx-post-cta">
            <h3>Kartını bugün sipariş et.</h3>
            <p>NFC ve QR kodlu kartın hazırlanırken dijital profilini panelden kurarsın. Kart ücreti tek seferlik.</p>
            <Link href="/#fiyat" className="qx-btn qx-btn-brass">Kart modellerini gör</Link>
          </aside>
        </article>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}
