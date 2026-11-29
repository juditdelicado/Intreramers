import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  BookOpenCheck,
  Compass,
  FileStack,
  LogOut,
  MessageSquareText,
  Plus,
  Search,
  X,
} from "lucide-react";
import { NewPostModal } from "./components/NewPostModal";
import { PostCard } from "./components/PostCard";
import { PostDetail } from "./components/PostDetail";
import { Sidebar } from "./components/Sidebar";
import type { FeedFilters, FeedView } from "./components/Sidebar";
import { demoTeacher, initialPosts } from "./mockData";
import type {
  ConstructiveReview,
  NewPostInput,
  NewReviewInput,
  TeachingPost,
} from "./types";
import { categoryLabels } from "./types";

function App() {
  const portalParams = new URLSearchParams(window.location.search);
  const embeddedPortal = portalParams.get("embedded") === "1";
  const canReturnToPortals =
    embeddedPortal && portalParams.get("admin") === "1";
  const [posts, setPosts] = useState(initialPosts);
  const [activeView, setActiveView] = useState<FeedView>("explore");
  const [filters, setFilters] = useState<FeedFilters>({
    area: "",
    category: "",
    noReviews: false,
  });
  const [search, setSearch] = useState("");
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const selectedPost = posts.find((post) => post.id === selectedPostId) ?? null;

  const visiblePosts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("ca");
    return posts
      .filter((post) => {
        if (activeView === "mine" && post.authorId !== demoTeacher.id) return false;
        if (
          activeView === "reviews" &&
          !post.reviews.some((review) => review.reviewer.id === demoTeacher.id)
        ) {
          return false;
        }
        if (filters.area && post.author.departmentArea !== filters.area) return false;
        if (filters.category && post.category !== filters.category) return false;
        if (filters.noReviews && post.reviews.length > 0) return false;
        if (!normalizedSearch) return true;
        const searchable = [
          post.title,
          post.author.name,
          post.author.departmentArea,
          categoryLabels[post.category],
          post.authorQuestion,
          post.contentMarkdown,
        ]
          .join(" ")
          .toLocaleLowerCase("ca");
        return searchable.includes(normalizedSearch);
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [activeView, filters, posts, search]);

  const notify = (message: string) => setToast(message);

  const addReview = (postId: string, input: NewReviewInput) => {
    const review: ConstructiveReview = {
      ...input,
      id: `review-${Date.now()}`,
      postId,
      reviewer: demoTeacher,
      isUseful: null,
      createdAt: new Date().toISOString(),
    };
    setPosts((current) =>
      current.map((post) =>
        post.id === postId
          ? { ...post, reviews: [...post.reviews, review], status: "in_debate" }
          : post,
      ),
    );
    notify("Revisió estructurada publicada.");
  };

  const markReviewUseful = (
    postId: string,
    reviewId: string,
    useful: boolean,
  ) => {
    setPosts((current) =>
      current.map((post) =>
        post.id !== postId || post.authorId !== demoTeacher.id
          ? post
          : {
              ...post,
              reviews: post.reviews.map((review) =>
                review.id === reviewId
                  ? { ...review, isUseful: useful }
                  : review,
              ),
            },
      ),
    );
    notify(useful ? "Has marcat la crítica com a útil." : "Valoració desada.");
  };

  const changeStatus = (postId: string, status: TeachingPost["status"]) => {
    setPosts((current) =>
      current.map((post) =>
        post.id === postId && post.authorId === demoTeacher.id
          ? { ...post, status }
          : post,
      ),
    );
    notify("Estat de la publicació actualitzat.");
  };

  const createPost = (input: NewPostInput) => {
    const post: TeachingPost = {
      ...input,
      id: `post-${Date.now()}`,
      authorId: demoTeacher.id,
      author: demoTeacher,
      status: "looking_for_review",
      version: 1,
      createdAt: new Date().toISOString(),
      versions: [
        {
          version: 1,
          createdAt: new Date().toISOString(),
          changeNote: "Primera versió publicada",
          contentMarkdown: input.contentMarkdown,
          categoryDetails: input.categoryDetails,
          attachments: input.attachments,
        },
      ],
      reviews: [],
    };
    setPosts((current) => [post, ...current]);
    setActiveView("explore");
    setFilters({ area: "", category: "", noReviews: false });
    setSearch("");
    setNewPostOpen(false);
    setSelectedPostId(post.id);
    notify("Publicació creada com a v1 i oberta a revisió.");
  };

  const switchView = (view: FeedView) => {
    setActiveView(view);
    setSelectedPostId(null);
  };

  const clearFilters = () => {
    setFilters({ area: "", category: "", noReviews: false });
    setSearch("");
  };

  const sendPortalMessage = (type: "logout" | "return-to-portals") => {
    window.parent.postMessage(
      { type: `intreramers:${type}` },
      window.location.origin,
    );
  };

  const navItems = [
    { id: "explore" as const, label: "Explorar", icon: Compass },
    { id: "mine" as const, label: "Les meves publicacions", icon: FileStack },
    { id: "reviews" as const, label: "Les meves revisions", icon: MessageSquareText },
  ];

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-stone-900">
      <header className="site-top-nav">
        <div className="site-nav-inner">
          <div className="nav-left-cluster">
            <a href="#" className="brand-link" aria-label="Intreramers, inici">
              <span className="brand-mark">
                <BookOpenCheck size={19} strokeWidth={1.8} />
              </span>
              <span className="brand-name">Intreramers</span>
            </a>
            <nav className="nav-pill nav-left" aria-label="Navegació docent">
              {navItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  title={label}
                  aria-label={label}
                  aria-current={activeView === id ? "page" : undefined}
                  onClick={() => switchView(id)}
                  className={`nav-icon-btn ${activeView === id ? "active" : ""}`}
                >
                  <Icon size={17} strokeWidth={1.8} />
                  <span className="nav-label">{label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="nav-center">
            {selectedPost ? (
              <p className="nav-context">
                {selectedPost.title}
              </p>
            ) : (
              <div className="search-pill">
                <Search size={16} className="search-icon" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cerca per tema, àrea o pregunta..."
                  aria-label="Cerca recursos docents"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="search-clear"
                    aria-label="Esborrar cerca"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="nav-pill nav-right">
            {!selectedPost && (
              <button
                type="button"
                onClick={() => setNewPostOpen(true)}
                className="create-pill-btn"
                aria-label="Nova publicació"
              >
                <Plus size={15} />
                <span>Nova publicació</span>
              </button>
            )}
            {canReturnToPortals && (
              <button
                type="button"
                className="portal-session-return"
                onClick={() => sendPortalMessage("return-to-portals")}
                aria-label="Tornar als portals"
                title="Tornar als portals"
              >
                <ArrowLeft size={15} />
                <span>Tornar als portals</span>
              </button>
            )}
            <span
              className="profile-trigger"
              title={`${demoTeacher.name} · Institució verificada`}
              aria-label={`${demoTeacher.name}, institució verificada`}
            >
              <span className="nav-avatar">{demoTeacher.initials}</span>
              <span className="profile-name">{demoTeacher.name}</span>
              <BadgeCheck size={13} className="profile-verified" />
            </span>
            {embeddedPortal && (
              <button
                type="button"
                className="portal-session-action"
                onClick={() => sendPortalMessage("logout")}
                aria-label="Tancar sessió"
                title="Tancar sessió"
              >
                <LogOut size={15} />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="min-w-0">
        {selectedPost ? (
          <PostDetail
            key={selectedPost.id}
            post={selectedPost}
            currentTeacher={demoTeacher}
            onBack={() => setSelectedPostId(null)}
            onAddReview={addReview}
            onMarkUseful={markReviewUseful}
            onStatusChange={changeStatus}
          />
        ) : (
          <>
            <Sidebar
              filters={filters}
              filteredCount={visiblePosts.length}
              onFilterChange={setFilters}
              onClearFilters={clearFilters}
            />
            <section className="mx-auto max-w-[1520px] px-4 pb-14 pt-7 sm:px-7 lg:px-10">
              <div className="mb-7">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-stone-500">
                  Xarxa de pràctica docent
                </p>
                <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.045em] text-stone-950 sm:text-[40px]">
                  {activeView === "explore"
                    ? "Idees que milloren l'aula."
                    : activeView === "mine"
                      ? "Les meves publicacions"
                      : "Les meves revisions"}
                </h1>
                <p className="mt-2 max-w-2xl text-[13px] leading-5 text-stone-600">
                  {activeView === "explore"
                    ? "Comparteix pràctiques, contrasta decisions i ajuda altres docents amb una crítica concreta."
                    : activeView === "mine"
                      ? "Segueix l'estat dels teus recursos i incorpora les revisions rebudes."
                      : "Recupera els fils on has aportat una mirada crítica."}
                </p>
              </div>

              <div className="mb-6 grid gap-2 sm:grid-cols-3">
                <StatCard
                  value={posts.length.toString()}
                  label="propostes compartides"
                  note="En cinc tipologies docents"
                />
                <StatCard
                  value={posts
                    .filter((post) => post.reviews.length === 0)
                    .length.toString()}
                  label="encara sense revisió"
                  note="Una primera mirada ja suma"
                  highlight
                />
                <StatCard
                  value={posts
                    .reduce((total, post) => total + post.reviews.length, 0)
                    .toString()}
                  label="crítiques estructurades"
                  note="Punts forts · millores · proposta"
                />
              </div>

              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11px] text-stone-600">
                  <span className="font-semibold text-stone-900">
                    {visiblePosts.length} resultats
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {filters.category
                      ? categoryLabels[filters.category]
                      : "Totes les tipologies"}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-stone-600">
                  <span className="hidden sm:inline">Ordenat per</span>
                  <span className="font-semibold text-stone-800">més recents</span>
                </div>
              </div>

              {visiblePosts.length ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                  {visiblePosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      onOpen={(item) => setSelectedPostId(item.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="grid min-h-64 place-items-center rounded-xl border border-dashed border-stone-300 bg-white px-6 text-center">
                  <div className="max-w-sm">
                    <Search size={20} className="mx-auto mb-3 text-stone-300" />
                    <h2 className="text-sm font-semibold text-stone-800">
                      No hi ha cap proposta amb aquests filtres
                    </h2>
                    <p className="mt-1.5 text-[11px] leading-5 text-stone-500">
                      Prova una altra àrea o tipologia, o neteja els filtres per
                      tornar a veure totes les publicacions.
                    </p>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-4 rounded-full border border-stone-300 px-4 py-2 text-[11px] font-semibold text-stone-700 hover:bg-stone-50"
                    >
                      Neteja filtres
                    </button>
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {newPostOpen && (
        <NewPostModal
          onClose={() => setNewPostOpen(false)}
          onCreate={createPost}
        />
      )}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-lg bg-stone-950 px-4 py-2.5 text-[11px] font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

function StatCard({
  value,
  label,
  note,
  highlight = false,
}: {
  value: string;
  label: string;
  note: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`stat-card rounded-xl border px-4 py-3.5 ${
        highlight
          ? "border-stone-200 bg-stone-100"
          : "border-stone-100 bg-white"
      }`}
    >
      <div className="flex items-baseline gap-2">
        <span className="text-xl font-semibold tracking-tight text-stone-900">
          {value}
        </span>
        <span className="text-[10px] font-medium text-stone-700">{label}</span>
      </div>
      <p className="mt-0.5 text-[9px] text-stone-500">{note}</p>
    </div>
  );
}

export default App;
