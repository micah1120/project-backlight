import { Link, useParams } from 'react-router-dom'

import { posts } from '@/data/studio'
import { usePageTitle } from '@/hooks/usePageTitle'

export function BlogPostPage() {
  const { slug } = useParams()
  const post = posts.find((item) => item.slug === slug)
  usePageTitle(post?.title ?? 'Journal')

  if (!post) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-heading text-4xl text-black">Post not found</h1>
        <Link to="/blog" className="mt-8 inline-block underline">
          Back to the journal
        </Link>
      </section>
    )
  }

  return (
    <article className="mx-auto max-w-3xl px-6 py-12 md:py-16">
      <img src={post.image} alt="" className="aspect-[16/9] w-full object-cover" />
      <p className="mt-8 text-xs tracking-wide text-[#999] uppercase">
        <Link to="/" className="hover:text-black">
          Home
        </Link>
        {' > '}
        <Link to="/blog" className="hover:text-black">
          Journal
        </Link>
        {' > '}
        {post.title}
      </p>
      <h1 className="font-heading mt-4 text-4xl leading-tight text-black md:text-5xl">
        {post.title}
      </h1>
      <p className="mt-4 text-sm text-[#999]">
        {post.date} | {post.author} | {post.category}
      </p>
      <div className="mt-8 space-y-5 text-base leading-8 text-[#444]">
        {post.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <p className="mt-10 text-sm text-black">
        Tags:{' '}
        <span className="text-[#666]">{post.tags}</span>
      </p>
    </article>
  )
}
