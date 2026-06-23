import "server-only";
import { prisma } from "./db";
import { getActiveBrand } from "./auth";

// Sunucu tarafı veri okuma katmanı. Sayfalar bu fonksiyonlarla DB'den
// serileştirilmiş, UI'ya hazır veri alır. JSON alanları parse edilir.

function j<T>(s: string, fallback: T): T {
  try {
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
}

export async function requireBrand() {
  const brand = await getActiveBrand();
  if (!brand) throw new Error("no-brand");
  return brand;
}

export interface PostView {
  id: string;
  caption: string;
  media: string | null;
  mediaUrls: string[];
  status: string;
  scheduledAt: string | null;
  publishedAt: string | null;
  failureReason: string | null;
  platforms: string[];
  campaignId: string | null;
  likes: number;
  comments: number;
  reach: number;
  evergreen: boolean;
  overrides: Record<string, unknown>;
}

function toPostView(p: {
  id: string;
  caption: string;
  mediaUrls: string;
  status: string;
  scheduledAt: Date | null;
  publishedAt: Date | null;
  failureReason: string | null;
  campaignId: string | null;
  likes: number;
  comments: number;
  reach: number;
  evergreen: boolean;
  overrides: string;
  targets: { account: { platform: string } }[];
}): PostView {
  const mediaUrls = j<string[]>(p.mediaUrls, []);
  return {
    id: p.id,
    caption: p.caption,
    media: mediaUrls[0] ?? null,
    mediaUrls,
    status: p.status,
    scheduledAt: p.scheduledAt?.toISOString() ?? null,
    publishedAt: p.publishedAt?.toISOString() ?? null,
    failureReason: p.failureReason,
    platforms: p.targets.map((t) => t.account.platform),
    campaignId: p.campaignId,
    likes: p.likes,
    comments: p.comments,
    reach: p.reach,
    evergreen: p.evergreen,
    overrides: j<Record<string, unknown>>(p.overrides, {}),
  };
}

export async function getPosts(brandId: string): Promise<PostView[]> {
  const posts = await prisma.post.findMany({
    where: { brandId },
    include: { targets: { include: { account: true } } },
    orderBy: { scheduledAt: "asc" },
  });
  return posts.map(toPostView);
}

export async function getPost(brandId: string, id: string): Promise<PostView | null> {
  const p = await prisma.post.findFirst({
    where: { id, brandId },
    include: { targets: { include: { account: true } } },
  });
  return p ? toPostView(p) : null;
}

export async function getAccounts(brandId: string) {
  const accounts = await prisma.socialAccount.findMany({
    where: { brandId },
    orderBy: { connectedAt: "asc" },
  });
  return accounts.map((a) => ({
    id: a.id,
    platform: a.platform,
    handle: a.handle,
    displayName: a.displayName,
    followers: a.followers,
    status: a.status,
    provider: a.provider,
    groupId: a.groupId,
    settings: j<Record<string, unknown>>(a.settings, {}),
    connectedAt: a.connectedAt.toISOString(),
  }));
}

export async function getAccountGroups(brandId: string) {
  const groups = await prisma.accountGroup.findMany({
    where: { brandId },
    orderBy: { createdAt: "asc" },
  });
  return groups.map((g) => ({ id: g.id, name: g.name, color: g.color }));
}

export async function getApiKeys(brandId: string) {
  const keys = await prisma.apiKey.findMany({
    where: { brandId },
    orderBy: { createdAt: "desc" },
  });
  return keys.map((k) => ({
    id: k.id,
    name: k.name,
    prefix: k.prefix,
    scopes: j<string[]>(k.scopes, []),
    lastUsedAt: k.lastUsedAt?.toISOString() ?? null,
    revoked: k.revoked,
    createdAt: k.createdAt.toISOString(),
  }));
}

export async function getWebhooks(brandId: string) {
  const hooks = await prisma.webhook.findMany({
    where: { brandId },
    include: { deliveries: { orderBy: { createdAt: "desc" }, take: 5 } },
    orderBy: { createdAt: "desc" },
  });
  return hooks.map((h) => ({
    id: h.id,
    url: h.url,
    events: j<string[]>(h.events, []),
    active: h.active,
    deliveries: h.deliveries.map((d) => ({
      id: d.id,
      event: d.event,
      status: d.status,
      createdAt: d.createdAt.toISOString(),
    })),
  }));
}

export async function getMembers(brandId: string) {
  const members = await prisma.member.findMany({
    where: { brandId },
    orderBy: { createdAt: "asc" },
  });
  return members.map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    role: m.role,
    status: m.status,
  }));
}

export async function getMedia(brandId: string) {
  const items = await prisma.media.findMany({
    where: { brandId },
    orderBy: { createdAt: "desc" },
  });
  return items.map((m) => ({
    id: m.id,
    url: m.url,
    name: m.name,
    type: m.type,
    tags: j<string[]>(m.tags, []),
    folder: m.folder,
    usedCount: m.usedCount,
    createdAt: m.createdAt.toISOString(),
  }));
}

export async function getInbox(brandId: string) {
  const threads = await prisma.inboxThread.findMany({
    where: { brandId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
    orderBy: { receivedAt: "desc" },
  });
  return threads.map((t) => ({
    id: t.id,
    platform: t.platform,
    author: t.author,
    authorHandle: t.authorHandle,
    type: t.type,
    text: t.text,
    sentiment: t.sentiment,
    unread: t.unread,
    status: t.status,
    receivedAt: t.receivedAt.toISOString(),
    messages: t.messages.map((m) => ({
      id: m.id,
      fromMe: m.fromMe,
      text: m.text,
      createdAt: m.createdAt.toISOString(),
    })),
  }));
}

export async function getRules(brandId: string) {
  const rules = await prisma.rule.findMany({
    where: { brandId },
    orderBy: { createdAt: "asc" },
  });
  return rules.map((r) => ({
    id: r.id,
    name: r.name,
    trigger: j<{ type: string; params: Record<string, unknown> }>(r.trigger, { type: "", params: {} }),
    action: j<{ type: string; params: Record<string, unknown> }>(r.action, { type: "", params: {} }),
    enabled: r.enabled,
    runs: r.runs,
    lastRunAt: r.lastRunAt?.toISOString() ?? null,
  }));
}

export async function getCampaigns(brandId: string) {
  const campaigns = await prisma.campaign.findMany({
    where: { brandId },
    include: { posts: { include: { targets: { include: { account: true } } } } },
    orderBy: { startAt: "desc" },
  });
  return campaigns.map((c) => ({
    id: c.id,
    name: c.name,
    goal: c.goal,
    startAt: c.startAt.toISOString(),
    endAt: c.endAt.toISOString(),
    color: c.color,
    posts: c.posts.map(toPostView),
    published: c.posts.filter((p) => p.status === "published").length,
    total: c.posts.length,
    reach: c.posts.reduce((s, p) => s + p.reach, 0),
  }));
}

export async function getGoals(brandId: string) {
  const goals = await prisma.goal.findMany({
    where: { brandId },
    orderBy: { createdAt: "asc" },
  });
  return goals.map((g) => ({
    id: g.id,
    metric: g.metric,
    label: g.label,
    target: g.target,
    current: g.current,
    deadline: g.deadline.toISOString(),
  }));
}

export async function getBrandVoice(brandId: string) {
  const brand = await prisma.brand.findUnique({ where: { id: brandId } });
  return j<{
    traits: { label: string; value: number; left: string; right: string }[];
    keywords: string[];
    avoid: string[];
  }>(brand?.voice ?? "{}", { traits: [], keywords: [], avoid: [] });
}

/* ---------------- Kütüphane: kayıtlı yanıt / hashtag grubu / snippet ---------------- */

export async function getSavedReplies(brandId: string) {
  const items = await prisma.savedReply.findMany({
    where: { brandId },
    orderBy: { createdAt: "asc" },
  });
  return items.map((s) => ({
    id: s.id,
    title: s.title,
    text: s.text,
    createdAt: s.createdAt.toISOString(),
  }));
}

export async function getHashtagGroups(brandId: string) {
  const items = await prisma.hashtagGroup.findMany({
    where: { brandId },
    orderBy: { createdAt: "asc" },
  });
  return items.map((h) => ({
    id: h.id,
    name: h.name,
    tags: j<string[]>(h.tags, []),
    createdAt: h.createdAt.toISOString(),
  }));
}

export async function getSnippets(brandId: string) {
  const items = await prisma.snippet.findMany({
    where: { brandId },
    orderBy: { createdAt: "asc" },
  });
  return items.map((s) => ({
    id: s.id,
    title: s.title,
    text: s.text,
    createdAt: s.createdAt.toISOString(),
  }));
}

export type SavedReplyView = Awaited<ReturnType<typeof getSavedReplies>>[number];
export type HashtagGroupView = Awaited<ReturnType<typeof getHashtagGroups>>[number];
export type SnippetView = Awaited<ReturnType<typeof getSnippets>>[number];

/** Overview/analytics için hesaplanmış istatistikler — gerçek veriden. */
export async function getStats(brandId: string) {
  const [posts, accounts] = await Promise.all([
    prisma.post.findMany({ where: { brandId } }),
    prisma.socialAccount.findMany({ where: { brandId } }),
  ]);
  const published = posts.filter((p) => p.status === "published");
  const totalReach = published.reduce((s, p) => s + p.reach, 0);
  const totalLikes = published.reduce((s, p) => s + p.likes, 0);
  const totalComments = published.reduce((s, p) => s + p.comments, 0);
  const followers = accounts.reduce((s, a) => s + a.followers, 0);
  const engagementRate =
    totalReach > 0 ? ((totalLikes + totalComments) / totalReach) * 100 : 0;
  return {
    followers,
    totalReach,
    totalLikes,
    totalComments,
    engagementRate,
    scheduled: posts.filter((p) => p.status === "scheduled").length,
    needsApproval: posts.filter((p) => p.status === "needs_approval").length,
    failed: posts.filter((p) => p.status === "failed").length,
    drafts: posts.filter((p) => p.status === "draft").length,
    publishedCount: published.length,
    accounts: accounts.length,
    warnAccounts: accounts.filter((a) => a.status !== "ok").length,
  };
}

export async function getTimeSlots(brandId: string) {
  const slots = await prisma.timeSlot.findMany({
    where: { brandId },
    include: { category: true },
    orderBy: [{ weekday: "asc" }, { hour: "asc" }, { minute: "asc" }],
  });
  return slots.map((s) => ({
    id: s.id,
    weekday: s.weekday,
    hour: s.hour,
    minute: s.minute,
    categoryId: s.categoryId,
    categoryName: s.category?.name ?? null,
    categoryColor: s.category?.color ?? null,
  }));
}

export async function getCategories(brandId: string) {
  const cats = await prisma.category.findMany({
    where: { brandId },
    orderBy: { createdAt: "asc" },
  });
  return cats.map((c) => ({ id: c.id, name: c.name, color: c.color }));
}

export async function getFeeds(brandId: string) {
  const feeds = await prisma.rssFeed.findMany({
    where: { brandId },
    orderBy: { createdAt: "asc" },
  });
  return feeds.map((f) => ({
    id: f.id,
    url: f.url,
    name: f.name,
    mode: f.mode,
    lastFetch: f.lastFetch?.toISOString() ?? null,
  }));
}
