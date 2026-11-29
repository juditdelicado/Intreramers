import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Clock3,
  FileText,
  MessageSquareText,
  Paperclip,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ReviewCard } from "./ReviewCard";
import {
  categoryLabels,
  reviewFocusLabels,
  statusLabels,
} from "../types";
import type {
  CategoryDetails,
  NewReviewInput,
  PostStatus,
  PostVersion,
  TeachingPost,
  TeacherProfile,
} from "../types";
import { getStudyCourse, studyPrograms } from "../studyCatalog";

interface PostDetailProps {
  post: TeachingPost;
  currentTeacher: TeacherProfile;
  onBack: () => void;
  onAddReview: (postId: string, review: NewReviewInput) => void;
  onMarkUseful: (postId: string, reviewId: string, useful: boolean) => void;
  onStatusChange: (postId: string, status: PostStatus) => void;
}

const focusOptions = Object.entries(reviewFocusLabels) as [
  NewReviewInput["focus"],
  string,
][];

export function PostDetail({
  post,
  currentTeacher,
  onBack,
  onAddReview,
  onMarkUseful,
  onStatusChange,
}: PostDetailProps) {
  const [selectedVersion, setSelectedVersion] = useState(post.version);
  const [selectedAttachmentId, setSelectedAttachmentId] = useState<string | null>(
    null,
  );
  const [focus, setFocus] = useState<NewReviewInput["focus"]>(
    post.category === "assessment_calibration"
      ? "grade_calibration"
      : "pedagogical_coherence",
  );
  const [strengths, setStrengths] = useState("");
  const [risks, setRisks] = useState("");
  const [proposal, setProposal] = useState("");
  const [formError, setFormError] = useState("");

  const versions = useMemo<PostVersion[]>(() => {
    if (post.versions.length > 0) return post.versions;
    return [
      {
        version: post.version,
        createdAt: post.createdAt,
        changeNote: "Versió publicada",
        contentMarkdown: post.contentMarkdown,
        categoryDetails: post.categoryDetails,
        attachments: post.attachments,
      },
    ];
  }, [post]);
  const activeVersion =
    versions.find((version) => version.version === selectedVersion) ??
    versions[versions.length - 1];
  const activeAttachment = post.attachments.find(
    (attachment) => attachment.id === selectedAttachmentId,
  );
  const isAuthor = post.authorId === currentTeacher.id;

  const submitReview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      strengths.trim().length < 12 ||
      risks.trim().length < 12 ||
      proposal.trim().length < 12
    ) {
      setFormError("Cada apartat necessita una aportació concreta (12 caràcters com a mínim).");
      return;
    }
    onAddReview(post.id, {
      focus,
      strengths: strengths.trim(),
      risksOrImprovements: risks.trim(),
      concreteProposal: proposal.trim(),
    });
    setStrengths("");
    setRisks("");
    setProposal("");
    setFormError("");
  };

  return (
    <div className="mx-auto max-w-[1480px] px-4 pb-16 pt-6 sm:px-7 lg:px-10">
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-stone-500 transition hover:text-stone-950"
      >
        <ArrowLeft size={15} />
        Tornar a explorar
      </button>

      <div className="mb-6 flex flex-col gap-4 border-b border-stone-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-4xl">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-stone-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-stone-600">
              {categoryLabels[post.category]}
            </span>
            <span className="rounded-full border border-stone-200 bg-stone-100 px-2.5 py-1 text-[10px] font-medium text-stone-700">
              {getStudyCourse(post.studyProgramId, post.studyCourseId).name}
              {" · "}
              {studyPrograms[post.studyProgramId].shortName}
            </span>
            <span className="rounded-md bg-stone-100 px-2.5 py-1 text-[10px] font-medium text-stone-600">
              {post.educationalLevel} · {post.groupSize} alumnes · {post.creditsDuration} ECTS
            </span>
            {post.anonymizationConfirmed && (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-700">
                <ShieldCheck size={12} />
                Declaració d'anonimització
              </span>
            )}
          </div>
          <h1 className="text-2xl font-semibold leading-tight tracking-[-0.035em] text-stone-950 sm:text-3xl">
            {post.title}
          </h1>
          <p className="mt-2 text-xs text-stone-500">
            Publicat per <strong className="font-semibold text-stone-700">{post.author.name}</strong>
            {" · "}
            {post.author.institution}
          </p>
        </div>

        {isAuthor && (
          <label className="flex items-center gap-2 self-start text-[11px] font-medium text-stone-600 lg:self-auto">
            <span>Estat</span>
            <span className="relative">
              <select
                value={post.status}
                onChange={(event) =>
                  onStatusChange(post.id, event.target.value as PostStatus)
                }
                className="appearance-none rounded-lg border border-stone-200 bg-white py-2 pl-3 pr-8 text-[11px] text-stone-700 outline-none focus:border-stone-400"
              >
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500"
              />
            </span>
          </label>
        )}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.85fr)_minmax(350px,1fr)]">
        <main className="min-w-0 space-y-5">
          <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
            <header className="flex flex-col gap-3 border-b border-stone-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-stone-900">
                  Document de treball
                </h2>
                <p className="mt-0.5 text-[10px] text-stone-500">
                  Consulta el contingut i compara els canvis entre versions.
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-stone-100 p-1">
                {versions.map((version) => (
                  <button
                    key={version.version}
                    type="button"
                    onClick={() => setSelectedVersion(version.version)}
                    className={`rounded-md px-3 py-1.5 text-[10px] font-semibold transition ${
                      selectedVersion === version.version
                        ? "bg-white text-stone-900 shadow-sm"
                        : "text-stone-500 hover:text-stone-800"
                    }`}
                    aria-pressed={selectedVersion === version.version}
                  >
                    v{version.version}
                    {version.version === post.version && (
                      <span className="ml-1.5 font-normal text-stone-400">actual</span>
                    )}
                  </button>
                ))}
              </div>
            </header>

            <div className="px-5 py-5 sm:px-7">
              {activeVersion.changeNote && (
                <div className="mb-5 flex items-start gap-2 rounded-lg bg-stone-50 px-3 py-2.5 text-[10px] leading-4 text-stone-600">
                  <Sparkles size={13} className="mt-0.5 shrink-0 text-stone-500" />
                  <span>{activeVersion.changeNote}</span>
                </div>
              )}
              {post.category === "assessment_calibration" && (
                <div className="mb-5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[10px] leading-4 text-amber-900">
                  <ShieldAlert size={14} className="mt-0.5 shrink-0" />
                  <span>
                    Exemple de treball compartit sota declaració d'anonimització. No hi
                    afegeixis dades que permetin identificar l'estudiant.
                  </span>
                </div>
              )}
              <article className="markdown-body">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {activeVersion.contentMarkdown}
                </ReactMarkdown>
              </article>
              <CategoryDetailsPanel
                category={post.category}
                details={activeVersion.categoryDetails}
              />
            </div>
          </section>

          <section className="rounded-xl border border-stone-200 bg-white">
            <header className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-stone-900">
                  Materials de suport
                </h2>
                <p className="mt-0.5 text-[10px] text-stone-500">
                  Vista de mostra; els fitxers no es pugen en aquest prototip.
                </p>
              </div>
              <Paperclip size={15} className="text-stone-400" />
            </header>
            {activeVersion.attachments.length ? (
              <div className="grid gap-3 p-4 sm:grid-cols-2">
                {activeVersion.attachments.map((attachment) => (
                  <button
                    type="button"
                    key={attachment.id}
                    onClick={() =>
                      setSelectedAttachmentId(
                        selectedAttachmentId === attachment.id
                          ? null
                          : attachment.id,
                      )
                    }
                    className={`flex items-center gap-3 rounded-lg border p-3 text-left transition ${
                      selectedAttachmentId === attachment.id
                        ? "border-stone-400 bg-stone-50"
                        : "border-stone-200 hover:border-stone-300"
                    }`}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-rose-50 text-rose-700">
                      <FileText size={17} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[11px] font-semibold text-stone-800">
                        {attachment.fileName}
                      </span>
                      <span className="mt-0.5 block text-[9px] text-stone-500">
                        {attachment.fileType} · {attachment.sizeLabel}
                      </span>
                    </span>
                  </button>
                ))}
                {activeAttachment && (
                  <div className="sm:col-span-2">
                    <AttachmentPreview attachment={activeAttachment} />
                  </div>
                )}
              </div>
            ) : (
              <p className="px-5 py-6 text-xs text-stone-500">
                Aquesta publicació no inclou fitxers adjunts.
              </p>
            )}
          </section>
        </main>

        <aside className="min-w-0 space-y-4 xl:sticky xl:top-5">
          <section className="rounded-xl border border-stone-200 border-l-2 border-l-stone-900 bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-stone-700">
              <span className="grid size-7 place-items-center rounded-full bg-stone-100">
                <MessageSquareText size={14} />
              </span>
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-stone-500">
                Pregunta clau de l'autor
              </p>
            </div>
            <p className="text-[14px] font-medium leading-6 text-stone-900">
              {post.authorQuestion}
            </p>
            <div className="mt-4 flex items-center gap-2 border-t border-stone-100 pt-3">
              <span
                className="post-author-avatar grid size-7 place-items-center rounded-full text-[9px] font-bold"
              >
                {post.author.initials}
              </span>
              <span className="text-[10px] text-stone-600">
                {post.author.name}
                <span className="block text-stone-400">{post.author.experienceLevel}</span>
              </span>
            </div>
          </section>

          <section className="rounded-xl border border-stone-200 bg-stone-50/80 p-4">
            <div className="flex items-center gap-2">
              <BookOpen size={14} className="text-stone-500" />
              <h2 className="text-xs font-semibold text-stone-800">Com revisar</h2>
            </div>
            <p className="mt-2 text-[10px] leading-[1.55] text-stone-500">
              Centra't en la pregunta de l'autor. Explica què funciona, assenyala un
              risc concret i proposa un següent pas aplicable.
            </p>
          </section>

          <section className="rounded-xl border border-stone-200 bg-white p-4">
            <header className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-stone-900">
                Revisions constructives
              </h2>
              <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[9px] font-semibold text-stone-600">
                {post.reviews.length}
              </span>
            </header>

            {post.reviews.length ? (
              <div className="space-y-3">
                {post.reviews.map((review) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    canMarkUseful={isAuthor}
                    onMarkUseful={(reviewId, useful) =>
                      onMarkUseful(post.id, reviewId, useful)
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-stone-300 px-4 py-6 text-center">
                <MessageSquareText
                  size={19}
                  className="mx-auto mb-2 text-stone-300"
                />
                <p className="text-[11px] font-medium text-stone-700">
                  Encara no hi ha revisions
                </p>
                <p className="mt-1 text-[10px] text-stone-500">
                  Pots iniciar una conversa útil amb una primera crítica.
                </p>
              </div>
            )}
          </section>

          {isAuthor ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-[10px] leading-4 text-emerald-800">
              <BadgeCheck size={14} className="mr-1 inline align-[-3px]" />
              Aquesta és la teva publicació. Pots valorar la utilitat de les revisions rebudes.
            </div>
          ) : (
            <form
              onSubmit={submitReview}
              className="rounded-xl border border-stone-200 bg-white p-4"
            >
              <div className="mb-3 flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-xs font-semibold text-stone-900">
                    Escriu una revisió
                  </h2>
                  <p className="mt-1 text-[10px] text-stone-500">
                    Tres blocs breus, una proposta concreta.
                  </p>
                </div>
                <span className="grid size-7 place-items-center rounded-lg bg-stone-100 text-stone-600">
                  <Send size={13} />
                </span>
              </div>

              <label className="mb-3 block">
                <span className="mb-1.5 block text-[10px] font-semibold text-stone-600">
                  Etiqueta de focus
                </span>
                <span className="relative block">
                  <select
                    value={focus}
                    onChange={(event) =>
                      setFocus(event.target.value as NewReviewInput["focus"])
                    }
                    className="w-full appearance-none rounded-lg border border-stone-200 bg-white px-3 py-2.5 pr-8 text-[10px] text-stone-700 outline-none focus:border-stone-400"
                  >
                    {focusOptions.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={13}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500"
                  />
                </span>
              </label>

              <ReviewTextarea
                label="Punts forts"
                value={strengths}
                onChange={setStrengths}
                placeholder="Quina decisió està ben resolta i per què?"
              />
              <ReviewTextarea
                label="Riscos o millores"
                value={risks}
                onChange={setRisks}
                placeholder="On pot aparèixer una dificultat concreta?"
              />
              <ReviewTextarea
                label="Proposta concreta"
                value={proposal}
                onChange={setProposal}
                placeholder="Quin canvi petit podria provar l'autor?"
              />

              {formError && (
                <p
                  role="alert"
                  className="mb-3 rounded-md bg-rose-50 px-3 py-2 text-[10px] text-rose-700"
                >
                  {formError}
                </p>
              )}
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-stone-950 px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-stone-700"
              >
                Enviar revisió
                <Send size={13} />
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}

function ReviewTextarea({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="mb-3 block">
      <span className="mb-1.5 block text-[10px] font-semibold text-stone-600">
        {label} *
      </span>
      <textarea
        required
        minLength={12}
        maxLength={1200}
        rows={3}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full resize-y rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-[10px] leading-4 text-stone-800 outline-none placeholder:text-stone-400 focus:border-stone-400"
      />
    </label>
  );
}

function CategoryDetailsPanel({
  category,
  details,
}: {
  category: TeachingPost["category"];
  details: CategoryDetails;
}) {
  let content: React.ReactNode = null;
  switch (category) {
    case "class_design":
      if ("schedule" in details) {
        content = (
          <>
            <DetailSection title="Metodologia">
              <p>{details.methodology}</p>
            </DetailSection>
            <DetailSection title="Temporització de la sessió">
              <ol className="divide-y divide-stone-100">
                {details.schedule.map((block, index) => (
                  <li
                    key={`${block.activity}-${index}`}
                    className="grid grid-cols-[48px_1fr] gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-stone-500">
                      <Clock3 size={11} />
                      {block.minutes}′
                    </span>
                    <span className="text-[11px] text-stone-800">
                      {block.activity}
                      <span className="mt-0.5 block text-[10px] text-stone-500">
                        {block.purpose}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </DetailSection>
            <DetailSection title="Materials">
              <TagList items={details.materials} />
            </DetailSection>
          </>
        );
      }
      break;
    case "exercise_briefing":
      if ("learningOutcomes" in details) {
        content = (
          <>
            <DetailSection title="Resultats d'aprenentatge">
              <ul className="list-disc space-y-1 pl-4">
                {details.learningOutcomes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </DetailSection>
            <DetailSection title="Lliurables esperats">
              <p>{details.deliverables}</p>
            </DetailSection>
            <DetailSection title="Rúbrica">
              <p>{details.rubric}</p>
            </DetailSection>
            <div className="grid gap-3 sm:grid-cols-2">
              <Metric icon={<Clock3 size={13} />} label="Hores estimades">
                {details.estimatedStudentHours} h
              </Metric>
              <Metric icon={<Sparkles size={13} />} label="Disseny de l'activitat">
                {details.aiResistance}
              </Metric>
            </div>
          </>
        );
      }
      break;
    case "course_syllabus":
      if ("semesterSequence" in details) {
        content = (
          <>
            <DetailSection title="Seqüenciació del semestre">
              <ol className="space-y-2">
                {details.semesterSequence.map((item, index) => (
                  <li key={item} className="flex gap-2.5">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-stone-100 text-[9px] font-semibold text-stone-600">
                      {index + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </DetailSection>
            <DetailSection title="Bibliografia">
              <ul className="list-disc space-y-1 pl-4">
                {details.bibliography.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </DetailSection>
            <DetailSection title="Pesos d'avaluació">
              <TagList items={details.assessmentWeights} />
            </DetailSection>
          </>
        );
      }
      break;
    case "assessment_calibration":
      if ("provisionalGrade" in details) {
        content = (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Metric icon={<BadgeCheck size={13} />} label="Nota provisional">
                {details.provisionalGrade}
              </Metric>
              <Metric icon={<CalendarDays size={13} />} label="Revisió">
                Calibratge entre iguals
              </Metric>
            </div>
            <DetailSection title="Fragment de treball anonimitzat">
              <blockquote className="border-l-2 border-stone-300 pl-3 italic text-stone-600">
                {details.anonymizedWorkMarkdown}
              </blockquote>
            </DetailSection>
            <DetailSection title="Rúbrica aplicada">
              <p>{details.rubric}</p>
            </DetailSection>
            <DetailSection title="Comentari provisional del professor">
              <p>{details.professorCommentary}</p>
            </DetailSection>
          </>
        );
      }
      break;
    case "teaching_innovation":
      if ("proposalSummary" in details) {
        content = (
          <>
            <DetailSection title="Resum de la proposta">
              <p>{details.proposalSummary}</p>
            </DetailSection>
            <DetailSection title="Convocatòria o format">
              <p>{details.intendedCall}</p>
            </DetailSection>
            <DetailSection title="Estat de l'esborrany">
              <p>{details.currentStage}</p>
            </DetailSection>
          </>
        );
      }
      break;
  }

  return (
    <section className="mt-7 border-t border-stone-100 pt-6">
      <header className="mb-4 flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-lg bg-stone-100 text-stone-600">
          <FileText size={14} />
        </span>
        <h3 className="text-xs font-semibold text-stone-900">
          Detalls de la tipologia
        </h3>
      </header>
      <div className="space-y-5">{content}</div>
    </section>
  );
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h4 className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-stone-500">
        {title}
      </h4>
      <div className="text-[11px] leading-[1.6] text-stone-700">{children}</div>
    </section>
  );
}

function TagList({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className="rounded-md bg-stone-100 px-2.5 py-1.5 text-[10px] text-stone-700"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function Metric({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-stone-200 bg-stone-50 p-3">
      <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wide text-stone-500">
        {icon}
        {label}
      </p>
      <p className="mt-1.5 text-[11px] leading-4 text-stone-800">{children}</p>
    </div>
  );
}

function AttachmentPreview({
  attachment,
}: {
  attachment: TeachingPost["attachments"][number];
}) {
  return (
    <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="truncate text-[10px] font-semibold text-stone-700">
          Vista prèvia · {attachment.fileName}
        </p>
        <span className="rounded bg-white px-2 py-1 text-[9px] text-stone-500">
          SIMULACIÓ
        </span>
      </div>
      <div className="mx-auto max-w-sm rounded-md border border-stone-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2 border-b border-stone-100 pb-3">
          <FileText size={16} className="text-rose-600" />
          <p className="text-[10px] font-semibold text-stone-800">
            {attachment.description}
          </p>
        </div>
        <div className="space-y-2.5" aria-hidden="true">
          <span className="block h-2 w-3/4 rounded bg-stone-200" />
          <span className="block h-1.5 w-full rounded bg-stone-100" />
          <span className="block h-1.5 w-5/6 rounded bg-stone-100" />
          <span className="mt-4 block h-8 rounded border border-dashed border-stone-200 bg-stone-50" />
          <span className="block h-1.5 w-4/5 rounded bg-stone-100" />
          <span className="block h-1.5 w-full rounded bg-stone-100" />
        </div>
      </div>
    </div>
  );
}
