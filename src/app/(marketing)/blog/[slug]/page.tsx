import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { CtaBlock } from "@/components/marketing/cta";
import { POSTS, getPost, relatedPosts, type BodySection } from "@/lib/blog";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) {
    return { title: "Yazı bulunamadı | Postly" };
  }
  return {
    title: `${post.title} | Postly Blog`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      ...(post.cover ? { images: [{ url: post.cover }] } : {}),
    },
  };
}

function Section({ block }: { block: BodySection }) {
  switch (block.type) {
    case "h":
      return (
        <h2 className="h-tight mt-12 text-[24px] font-bold text-[var(--color-ink)] sm:text-[28px]">
          {block.text}
        </h2>
      );
    case "quote":
      return (
        <blockquote className="my-10 border-l-[3px] border-[var(--color-accent)] pl-5 sm:pl-6">
          <p className="text-[19px] font-medium leading-[1.5] text-[var(--color-ink)] sm:text-[21px]">
            {block.text}
          </p>
        </blockquote>
      );
    case "list":
      return (
        <ul className="my-6 space-y-3">
          {block.items.map((it, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-[10px] h-[6px] w-[6px] shrink-0 rounded-full bg-[var(--color-accent)]" />
              <span className="text-[17px] leading-[1.65] text-[var(--color-ink-2)]">{it}</span>
            </li>
          ))}
        </ul>
      );
    default:
      return (
        <p className="mt-6 text-[17px] leading-[1.75] text-[var(--color-ink-2)]">
          {block.text}
        </p>
      );
  }
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const related = relatedPosts(slug, 3);

  return (
    <main>
      <article className="pt-28 sm:pt-32">
        <div className="mx-auto max-w-[720px] px-4">
          {/* meta */}
          <Link
            href="/blog"
            className="text-[14px] font-semibold text-[var(--color-accent-ink)] hover:underline"
          >
            ← Blog
          </Link>

          <div className="mt-6">
            <Badge tone="blue">{post.category}</Badge>
          </div>

          <h1 className="h-display mt-4 text-[34px] leading-[1.1] text-[var(--color-ink)] sm:text-[46px]">
            {post.title}
          </h1>

          <p className="mt-5 text-[19px] leading-[1.6] text-[var(--color-ink-3)]">
            {post.excerpt}
          </p>

          {/* author */}
          <div className="mt-7 flex items-center gap-3 border-y border-[var(--color-line-2)] py-5">
            <Image
              src={post.author.avatar}
              alt={post.author.name}
              width={44}
              height={44}
              className="h-11 w-11 rounded-full object-cover"
            />
            <div>
              <div className="text-[15px] font-semibold text-[var(--color-ink)]">
                {post.author.name}
              </div>
              <div className="text-[13.5px] text-[var(--color-ink-4)]">
                {post.author.role} · {post.date} · {post.readMin} dk okuma
              </div>
            </div>
          </div>
        </div>

        {/* cover */}
        <div className="mx-auto mt-10 max-w-[920px] px-4">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[24px] border border-[var(--color-line-2)]">
            <Image
              src={post.cover}
              alt={post.title}
              fill
              sizes="(max-width: 920px) 100vw, 920px"
              className="object-cover"
              priority
            />
          </div>
        </div>

        {/* body */}
        <div className="mx-auto mt-10 max-w-[720px] px-4 pb-4">
          {post.body.map((block, i) => (
            <Section key={i} block={block} />
          ))}
        </div>
      </article>

      {/* related */}
      <section className="border-t border-[var(--color-line-2)] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="h-tight text-[26px] font-bold text-[var(--color-ink)] sm:text-[32px]">
            İlgili yazılar
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <Link
                key={p.slug}
                href={`/blog/${p.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-[var(--color-line-2)] bg-white transition-all duration-500 [transition-timing-function:var(--ease-apple)] hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image
                    src={p.cover}
                    alt={p.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 [transition-timing-function:var(--ease-apple)] group-hover:scale-[1.04]"
                  />
                  <div className="absolute left-3 top-3">
                    <Badge tone="blue">{p.category}</Badge>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="h-tight text-[18px] font-bold text-[var(--color-ink)]">
                    {p.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-[14.5px] leading-[1.55] text-[var(--color-ink-3)]">
                    {p.excerpt}
                  </p>
                  <div className="mt-4 flex items-center gap-2.5 pt-4 border-t border-[var(--color-line-2)]">
                    <Image
                      src={p.author.avatar}
                      alt={p.author.name}
                      width={28}
                      height={28}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                    <span className="text-[13px] font-semibold text-[var(--color-ink-2)]">
                      {p.author.name}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBlock />
    </main>
  );
}
