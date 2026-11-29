import {
  ArrowUpRight,
  Clock3,
  MessageSquareText,
  Paperclip,
  ShieldCheck,
} from "lucide-react";
import { categoryLabels, statusLabels } from "../types";
import type { TeachingPost } from "../types";
import { getStudyCourse, studyPrograms } from "../studyCatalog";

interface PostCardProps {
  post: TeachingPost;
  onOpen: (post: TeachingPost) => void;
}

const statusClass: Record<TeachingPost["status"], string> = {
  looking_for_review: "post-status--review",
  in_debate: "post-status--debate",
  finalized: "post-status--finalized",
};

const relativeDate = (date: string) => {
  const days = Math.max(
    0,
    Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000),
  );
  if (days === 0) return "Avui";
  if (days === 1) return "Ahir";
  return `Fa ${days} dies`;
};

export function PostCard({ post, onOpen }: PostCardProps) {
  return (
    <article className="post-card group rounded-xl border bg-white p-5 transition hover:-translate-y-0.5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="post-category-tag rounded-full border px-2.5 py-1 text-[10px] font-semibold">
          {categoryLabels[post.category]}
        </span>
        <span
          className={`post-status rounded-full border px-2.5 py-1 text-[10px] font-medium ${statusClass[post.status]}`}
        >
          {statusLabels[post.status]}
        </span>
        {post.category === "assessment_calibration" && (
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-medium text-stone-700">
            <ShieldCheck size={12} />
            Anonimitzat
          </span>
        )}
      </div>

      <p className="mb-1 line-clamp-1 text-[10px] font-medium text-stone-500">
        {getStudyCourse(post.studyProgramId, post.studyCourseId).name}
        {" · "}
        {studyPrograms[post.studyProgramId].shortName}
      </p>

      <button
        type="button"
        onClick={() => onOpen(post)}
        className="block w-full text-left"
      >
        <h2 className="text-[17px] font-semibold leading-6 tracking-[-0.02em] text-stone-900 decoration-stone-400 underline-offset-4 group-hover:underline">
          {post.title}
          <ArrowUpRight
            size={15}
            className="ml-1 inline-block align-[-2px] text-stone-400 opacity-0 transition group-hover:opacity-100"
          />
        </h2>
        <p className="mt-2 line-clamp-2 text-[12px] leading-5 text-stone-600">
          {post.contentMarkdown
            .replace(/[#>*`-]/g, "")
            .replace(/\n+/g, " ")
            .slice(0, 190)}
          …
        </p>
      </button>

      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-stone-500">
        <span>{post.educationalLevel}</span>
        <span aria-hidden="true">·</span>
        <span>{post.groupSize} alumnes</span>
        <span aria-hidden="true">·</span>
        <span>{post.creditsDuration} ECTS</span>
      </div>

      <div className="post-question mt-4 rounded-lg border-l-2 px-3.5 py-3">
        <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-stone-500">
          Pregunta clau de l'autor
        </p>
        <p className="mt-1 text-[11px] leading-[1.55] text-stone-800">
          {post.authorQuestion}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="post-author-avatar grid size-7 shrink-0 place-items-center rounded-full text-[9px] font-bold"
          >
            {post.author.initials}
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1 truncate text-[11px] font-semibold text-stone-800">
              {post.author.name}
              {post.author.institutionVerified && (
                <ShieldCheck size={12} className="shrink-0 text-emerald-600" />
              )}
            </span>
            <span className="block truncate text-[10px] text-stone-500">
              {post.author.experienceLevel} · {post.author.departmentArea}
            </span>
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-3 text-[10px] text-stone-500">
          <span className="inline-flex items-center gap-1" title="Revisions">
            <MessageSquareText size={13} />
            {post.reviews.length}
          </span>
          {post.attachments.length > 0 && (
            <span className="inline-flex items-center gap-1" title="Adjunts">
              <Paperclip size={13} />
              {post.attachments.length}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock3 size={12} />
            {relativeDate(post.createdAt)}
          </span>
        </div>
      </div>
    </article>
  );
}
