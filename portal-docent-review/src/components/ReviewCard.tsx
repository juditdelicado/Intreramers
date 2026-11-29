import { Check, CheckCheck, CircleHelp, UserRound } from "lucide-react";
import { reviewFocusLabels } from "../types";
import type { ConstructiveReview } from "../types";

interface ReviewCardProps {
  review: ConstructiveReview;
  canMarkUseful: boolean;
  onMarkUseful: (reviewId: string, value: boolean) => void;
}

export function ReviewCard({
  review,
  canMarkUseful,
  onMarkUseful,
}: ReviewCardProps) {
  return (
    <article className="rounded-xl border border-stone-200 bg-white p-4">
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="post-author-avatar grid size-8 shrink-0 place-items-center rounded-full text-[10px] font-bold"
          >
            {review.reviewer.initials || <UserRound size={14} />}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold text-stone-900">
              {review.reviewer.name}
            </p>
            <p className="truncate text-[10px] text-stone-500">
              {review.reviewer.experienceLevel} ·{" "}
              {review.reviewer.reviewerReputation.toFixed(1)} reputació
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-[9px] font-semibold text-stone-700">
          <CircleHelp size={11} />
          {reviewFocusLabels[review.focus]}
        </span>
      </header>

      <div className="mt-4 space-y-3">
        <ReviewBlock label="Punts forts" text={review.strengths} tone="green" />
        <ReviewBlock
          label="Riscos o millores"
          text={review.risksOrImprovements}
          tone="amber"
        />
        <ReviewBlock
          label="Proposta concreta"
          text={review.concreteProposal}
          tone="blue"
        />
      </div>

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
        <span className="text-[10px] text-stone-400">
          {new Intl.DateTimeFormat("ca-ES", {
            day: "numeric",
            month: "short",
          }).format(new Date(review.createdAt))}
        </span>
        {canMarkUseful ? (
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-[9px] text-stone-500">
              T'ha estat útil?
            </span>
            <button
              type="button"
              onClick={() => onMarkUseful(review.id, true)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[9px] font-semibold transition ${
                review.isUseful === true
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-stone-100 text-stone-600 hover:bg-emerald-50 hover:text-emerald-800"
              }`}
              aria-pressed={review.isUseful === true}
            >
              <CheckCheck size={12} />
              Sí
            </button>
            <button
              type="button"
              onClick={() => onMarkUseful(review.id, false)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[9px] font-semibold transition ${
                review.isUseful === false
                  ? "bg-stone-200 text-stone-800"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
              aria-pressed={review.isUseful === false}
            >
              <Check size={12} />
              No
            </button>
          </div>
        ) : review.isUseful !== null ? (
          <span className="inline-flex items-center gap-1 text-[9px] font-medium text-emerald-700">
            <CheckCheck size={12} />
            {review.isUseful ? "Crítica útil" : "No marcada com a útil"}
          </span>
        ) : null}
      </footer>
    </article>
  );
}

function ReviewBlock({
  label,
  text,
  tone,
}: {
  label: string;
  text: string;
  tone: "green" | "amber" | "blue";
}) {
  const tones = {
    green: "border-l-stone-300",
    amber: "border-l-stone-300",
    blue: "border-l-stone-300",
  };
  return (
    <section className={`border-l-2 pl-3 ${tones[tone]}`}>
      <h4 className="text-[9px] font-bold uppercase tracking-[0.12em] text-stone-500">
        {label}
      </h4>
      <p className="mt-1 text-[11px] leading-[1.55] text-stone-700">{text}</p>
    </section>
  );
}
