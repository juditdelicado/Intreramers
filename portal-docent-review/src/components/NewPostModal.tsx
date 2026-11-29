import { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  FilePlus2,
  LockKeyhole,
  ShieldCheck,
  X,
} from "lucide-react";
import type {
  CategoryDetails,
  EducationalLevel,
  ERAMStudyProgramId,
  GroupSize,
  NewPostInput,
  PostAttachment,
  PublicationCategory,
} from "../types";
import { categoryLabels } from "../types";
import { studyProgramOrder, studyPrograms } from "../studyCatalog";

interface NewPostModalProps {
  onClose: () => void;
  onCreate: (post: NewPostInput) => void;
}

const categoryOrder: PublicationCategory[] = [
  "class_design",
  "exercise_briefing",
  "course_syllabus",
  "assessment_calibration",
  "teaching_innovation",
];

const descriptions: Record<PublicationCategory, string> = {
  class_design:
    "Comparteix una sessió i demana una mirada sobre el ritme, la metodologia o la participació.",
  exercise_briefing:
    "Contrasta l'enunciat, els lliurables, les competències i la càrrega de treball.",
  course_syllabus:
    "Revisa la coherència d'un semestre: seqüència, projectes, bibliografia i avaluació.",
  assessment_calibration:
    "Demana una segona opinió sobre una avaluació amb materials completament anonimitzats.",
  teaching_innovation:
    "Posa a prova una proposta de millora docent o un esborrany pedagògic abans de presentar-lo.",
};

const areaLabels: Record<PublicationCategory, string> = {
  class_design: "Disseny de classe",
  exercise_briefing: "Briefing d'exercici",
  course_syllabus: "Pla docent",
  assessment_calibration: "Calibratge d'avaluació",
  teaching_innovation: "Innovació docent",
};

const studyYearLabels: Record<1 | 2 | 3 | 4, string> = {
  1: "1r curs",
  2: "2n curs",
  3: "3r curs",
  4: "4t curs",
};

const toList = (value: string) =>
  value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

const parseSchedule = (value: string) =>
  value
    .split("\n")
    .map((line) => line.split("|").map((part) => part.trim()))
    .filter((parts) => parts.length >= 3 && parts[1] && parts[2])
    .map(([minutes, activity, purpose]) => ({
      minutes: Math.max(0, Number.parseInt(minutes, 10) || 0),
      activity,
      purpose,
    }));

interface SelectOption {
  value: string;
  label: string;
}

export function NewPostModal({ onClose, onCreate }: NewPostModalProps) {
  const [category, setCategory] = useState<PublicationCategory>("class_design");
  const [title, setTitle] = useState("");
  const [studyProgramId, setStudyProgramId] =
    useState<ERAMStudyProgramId>(studyProgramOrder[0]);
  const [studyCourseId, setStudyCourseId] = useState(
    studyPrograms[studyProgramOrder[0]].courses[0].id,
  );
  const [educationalLevel, setEducationalLevel] =
    useState<EducationalLevel>("Grau");
  const [groupSize, setGroupSize] = useState<GroupSize>("20–60");
  const [creditsDuration, setCreditsDuration] = useState("6");
  const [authorQuestion, setAuthorQuestion] = useState("");
  const [contentMarkdown, setContentMarkdown] = useState("");
  const [details, setDetails] = useState<Record<string, string>>({});
  const [attachments, setAttachments] = useState<PostAttachment[]>([]);
  const [anonymizationConfirmed, setAnonymizationConfirmed] = useState(false);
  const [error, setError] = useState("");

  const selectedProgram = studyPrograms[studyProgramId];
  const programOptions = studyProgramOrder.map((id) => ({
    value: id,
    label: studyPrograms[id].name,
  }));
  const courseOptions = selectedProgram.courses.map((course) => ({
    value: course.id,
    label: `${course.name} · ${course.year ? studyYearLabels[course.year] : "optativa"}`,
  }));

  const get = (key: string) => details[key] ?? "";
  const set = (key: string, value: string) =>
    setDetails((current) => ({ ...current, [key]: value }));

  const handleCategoryChange = (nextCategory: PublicationCategory) => {
    setCategory(nextCategory);
    setDetails({});
    setAnonymizationConfirmed(false);
    setError("");
  };

  const handleStudyProgramChange = (value: string) => {
    const nextProgramId = studyProgramOrder.find((id) => id === value);
    if (!nextProgramId) {
      throw new Error(`Unknown ERAM study program "${value}".`);
    }
    setStudyProgramId(nextProgramId);
    setStudyCourseId(studyPrograms[nextProgramId].courses[0].id);
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const acceptedExtensions = /\.(pdf|docx|xlsx)$/i;
    const nextAttachments = Array.from(files)
      .filter((file) => acceptedExtensions.test(file.name))
      .map((file) => {
        const extension = file.name.split(".").pop()?.toLowerCase() ?? "pdf";
        const fileType =
          extension === "docx" ? "DOCX" : extension === "xlsx" ? "XLSX" : "PDF";
        return {
          id: `attachment-${Date.now()}-${file.name}`,
          fileName: file.name,
          fileType,
          sizeLabel:
            file.size < 1024 * 1024
              ? `${Math.max(1, Math.round(file.size / 1024))} KB`
              : `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          description: "Adjunt de la publicació",
        } satisfies PostAttachment;
      });
    if (nextAttachments.length !== files.length) {
      setError("Només s'accepten fitxers PDF, DOCX o XLSX.");
    } else {
      setError("");
    }
    setAttachments((current) => [...current, ...nextAttachments]);
  };

  const buildDetails = (): CategoryDetails | null => {
    switch (category) {
      case "class_design": {
        const schedule = parseSchedule(get("schedule"));
        const materials = toList(get("materials"));
        if (!get("methodology").trim() || schedule.length === 0 || materials.length === 0) {
          return null;
        }
        return {
          methodology: get("methodology").trim(),
          schedule,
          materials,
        };
      }
      case "exercise_briefing": {
        const learningOutcomes = toList(get("learningOutcomes"));
        const estimatedStudentHours = Number(get("estimatedStudentHours"));
        if (
          learningOutcomes.length === 0 ||
          !get("deliverables").trim() ||
          !get("rubric").trim() ||
          !Number.isFinite(estimatedStudentHours) ||
          estimatedStudentHours <= 0 ||
          !get("aiResistance").trim()
        ) {
          return null;
        }
        return {
          learningOutcomes,
          deliverables: get("deliverables").trim(),
          rubric: get("rubric").trim(),
          estimatedStudentHours,
          aiResistance: get("aiResistance").trim(),
        };
      }
      case "course_syllabus": {
        const semesterSequence = toList(get("semesterSequence"));
        const bibliography = toList(get("bibliography"));
        const assessmentWeights = toList(get("assessmentWeights"));
        if (
          semesterSequence.length === 0 ||
          bibliography.length === 0 ||
          assessmentWeights.length === 0
        ) {
          return null;
        }
        return { semesterSequence, bibliography, assessmentWeights };
      }
      case "assessment_calibration":
        if (
          !anonymizationConfirmed ||
          !get("anonymizedWorkMarkdown").trim() ||
          !get("provisionalGrade").trim() ||
          !get("rubric").trim() ||
          !get("professorCommentary").trim()
        ) {
          return null;
        }
        return {
          anonymizedWorkMarkdown: get("anonymizedWorkMarkdown").trim(),
          provisionalGrade: get("provisionalGrade").trim(),
          rubric: get("rubric").trim(),
          professorCommentary: get("professorCommentary").trim(),
        };
      case "teaching_innovation":
        if (!get("proposalSummary").trim() || !get("intendedCall").trim()) {
          return null;
        }
        return {
          proposalSummary: get("proposalSummary").trim(),
          intendedCall: get("intendedCall").trim(),
          currentStage: get("currentStage").trim() || "Esborrany inicial",
        };
    }
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const categoryDetails = buildDetails();
    if (!categoryDetails) {
      setError(
        category === "assessment_calibration"
          ? "Completa les dades d'avaluació i confirma l'anonimització abans de continuar."
          : "Completa tots els camps específics d'aquesta tipologia.",
      );
      return;
    }
    if (contentMarkdown.trim().length < 30) {
      setError("Descriu el recurs amb una mica més de context (30 caràcters com a mínim).");
      return;
    }
    if (authorQuestion.trim().length < 12) {
      setError("Formula una pregunta concreta per orientar les revisions.");
      return;
    }
    const credits = Number(creditsDuration);
    if (!Number.isFinite(credits) || credits < 0) {
      setError("Indica una durada o càrrega ECTS vàlida.");
      return;
    }

    onCreate({
      category,
      title: title.trim(),
      studyProgramId,
      studyCourseId,
      educationalLevel,
      groupSize,
      creditsDuration: credits,
      contentMarkdown: contentMarkdown.trim(),
      attachments,
      authorQuestion: authorQuestion.trim(),
      categoryDetails,
      anonymizationConfirmed:
        category === "assessment_calibration" && anonymizationConfirmed,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 p-3 backdrop-blur-[2px] sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-post-title"
        className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl shadow-stone-950/20"
      >
        <header className="flex items-start justify-between gap-4 border-b border-stone-100 px-5 py-4 sm:px-7">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-stone-500">
              Nova publicació docent
            </p>
            <h2
              id="new-post-title"
              className="mt-1 text-lg font-semibold tracking-tight text-stone-950"
            >
              Comparteix una proposta per revisar
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
            aria-label="Tancar formulari"
          >
            <X size={17} />
          </button>
        </header>

        <form onSubmit={submit} className="min-h-0 flex-1 overflow-y-auto">
          <div className="space-y-6 px-5 py-5 sm:px-7">
            <fieldset>
              <legend className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-stone-500">
                1. Tria una tipologia
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {categoryOrder.map((item, index) => (
                  <label
                    key={item}
                    className={`flex cursor-pointer gap-3 rounded-lg border p-3 transition ${
                      category === item
                        ? "border-stone-800 bg-stone-50 ring-1 ring-stone-800"
                        : "border-stone-200 hover:border-stone-300"
                    } ${index === 4 ? "sm:col-span-2" : ""}`}
                  >
                    <input
                      type="radio"
                      name="new-post-category"
                      checked={category === item}
                      onChange={() => handleCategoryChange(item)}
                      className="mt-0.5 size-3.5 accent-stone-900"
                    />
                    <span>
                      <span className="block text-[11px] font-semibold text-stone-800">
                        {categoryLabels[item]}
                      </span>
                      <span className="mt-1 block text-[9px] leading-4 text-stone-500">
                        {descriptions[item]}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-stone-500">
                2. Context i pregunta
              </legend>
              <TextField
                label="Títol de la publicació *"
                required
                maxLength={140}
                value={title}
                onChange={setTitle}
                placeholder="Un títol clar per a la comunitat docent"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <SelectField
                  label="Grau de l'ERAM *"
                  value={studyProgramId}
                  onChange={handleStudyProgramChange}
                  options={programOptions}
                />
                <SelectField
                  label="Assignatura *"
                  value={studyCourseId}
                  onChange={setStudyCourseId}
                  options={courseOptions}
                />
              </div>
              <a
                href={selectedProgram.studyPlanUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex text-[9px] font-medium text-stone-500 underline decoration-stone-300 underline-offset-2 hover:text-stone-800"
              >
                Consulta el pla d'estudis oficial de {selectedProgram.shortName}
              </a>
              <div className="grid gap-3 sm:grid-cols-3">
                <SelectField
                  label="Nivell educatiu"
                  value={educationalLevel}
                  onChange={(value) => setEducationalLevel(value as EducationalLevel)}
                  options={["Grau", "Màster", "Postgrau"]}
                />
                <SelectField
                  label="Mida del grup"
                  value={groupSize}
                  onChange={(value) => setGroupSize(value as GroupSize)}
                  options={["Menys de 20", "20–60", "Més de 60"]}
                />
                <TextField
                  label="Crèdits ECTS"
                  required
                  type="number"
                  min="0"
                  step="0.5"
                  value={creditsDuration}
                  onChange={setCreditsDuration}
                />
              </div>
              <TextAreaField
                label="Pregunta clau de l'autor *"
                required
                minLength={12}
                maxLength={500}
                rows={2}
                value={authorQuestion}
                onChange={setAuthorQuestion}
                placeholder="Quin tipus de crítica necessites? Sigues tan específic/a com puguis."
              />
            </fieldset>

            <fieldset className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/60 p-4">
              <legend className="px-1 text-[10px] font-bold uppercase tracking-[0.12em] text-stone-600">
                {areaLabels[category]} · camps específics
              </legend>
              <CategoryFields
                category={category}
                get={get}
                set={set}
              />
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-stone-500">
                3. Contingut i materials
              </legend>
              <TextAreaField
                label="Descripció completa *"
                required
                minLength={30}
                maxLength={12000}
                rows={6}
                value={contentMarkdown}
                onChange={setContentMarkdown}
                placeholder="Descriu el context, les decisions pedagògiques i qualsevol informació necessària per entendre la proposta. Pots utilitzar Markdown."
              />
              <label className="block">
                <span className="mb-1.5 block text-[10px] font-semibold text-stone-600">
                  Arxius adjunts (opcional)
                </span>
                <span className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-stone-300 bg-white px-3 py-3 text-[10px] text-stone-600 transition hover:border-stone-500">
                  <FilePlus2 size={15} />
                  Selecciona PDF, DOCX o XLSX
                  <input
                    type="file"
                    accept=".pdf,.docx,.xlsx,application/pdf"
                    multiple
                    onChange={(event) => handleFiles(event.target.files)}
                    className="sr-only"
                  />
                </span>
                <span className="mt-1.5 block text-[9px] text-stone-400">
                  Prototip local: només es guarda el nom del fitxer, no se'n puja el contingut.
                </span>
              </label>
              {attachments.length > 0 && (
                <ul className="space-y-1.5">
                  {attachments.map((attachment) => (
                    <li
                      key={attachment.id}
                      className="flex items-center justify-between gap-2 rounded-md bg-stone-100 px-2.5 py-2 text-[10px] text-stone-700"
                    >
                      <span className="truncate">{attachment.fileName}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setAttachments((current) =>
                            current.filter((item) => item.id !== attachment.id),
                          )
                        }
                        className="shrink-0 rounded p-1 text-stone-400 hover:bg-white hover:text-rose-700"
                        aria-label={`Eliminar ${attachment.fileName}`}
                      >
                        <X size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>

            {category === "assessment_calibration" && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-4">
                <div className="flex items-start gap-2.5">
                  <LockKeyhole size={15} className="mt-0.5 shrink-0 text-amber-800" />
                  <div>
                    <h3 className="text-[11px] font-bold text-amber-950">
                      Protecció de dades: comprovació obligatòria
                    </h3>
                    <p className="mt-1 text-[10px] leading-[1.55] text-amber-900">
                      El prototip no anonimitza documents automàticament. Abans de
                      compartir, elimina noms, cares, veus identificables, metadades,
                      noms de fitxer personals, codis, grups i qualsevol detall que
                      permeti reidentificar l'estudiant. Comparteix només el fragment
                      mínim necessari i comprova les normes de protecció de dades de
                      la teva institució.
                    </p>
                    <label className="mt-3 flex cursor-pointer items-start gap-2 rounded-md bg-white/70 p-2.5 text-[10px] leading-4 text-amber-950">
                      <input
                        type="checkbox"
                        checked={anonymizationConfirmed}
                        onChange={(event) =>
                          setAnonymizationConfirmed(event.target.checked)
                        }
                        className="mt-0.5 size-3.5 accent-amber-800"
                        required
                      />
                      <span>
                        Confirmo que el treball, la rúbrica i els adjunts estan
                        anonimitzats i que tinc autorització per compartir-los.
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-[10px] text-rose-700"
              >
                {error}
              </p>
            )}
          </div>

          <footer className="flex flex-col-reverse gap-2 border-t border-stone-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <p className="inline-flex items-center gap-1.5 text-[9px] text-stone-400">
              <ShieldCheck size={12} />
              Es publicarà com a v1 i en estat «Buscant revisió».
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-stone-200 px-4 py-2 text-[10px] font-semibold text-stone-600 hover:bg-stone-50"
              >
                Cancel·la
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-stone-950 px-4 py-2 text-[10px] font-semibold text-white transition hover:bg-stone-700"
              >
                Publica la proposta
                <ArrowUpRight size={13} />
              </button>
            </div>
          </footer>
        </form>
      </section>
    </div>
  );
}

function CategoryFields({
  category,
  get,
  set,
}: {
  category: PublicationCategory;
  get: (key: string) => string;
  set: (key: string, value: string) => void;
}) {
  switch (category) {
    case "class_design":
      return (
        <>
          <SelectField
            label="Metodologia *"
            value={get("methodology")}
            onChange={(value) => set("methodology", value)}
            options={[
              "Classe invertida",
              "Estudi de cas",
              "Debat estructurat",
              "Aprenentatge basat en projectes",
              "Taller pràctic",
              "Altres",
            ]}
            placeholder="Tria o descriu una metodologia"
          />
          <TextAreaField
            label="Temporització minut a minut *"
            required
            rows={4}
            value={get("schedule")}
            onChange={(value) => set("schedule", value)}
            placeholder={"10 | Activació inicial | Recuperar idees prèvies\n25 | Treball en grup | Aplicar un concepte"}
            hint="Una activitat per línia: minuts | activitat | objectiu."
          />
          <TextAreaField
            label="Materials *"
            required
            rows={2}
            value={get("materials")}
            onChange={(value) => set("materials", value)}
            placeholder={"Lectura prèvia\nPissarra compartida"}
            hint="Un material per línia."
          />
        </>
      );
    case "exercise_briefing":
      return (
        <>
          <TextAreaField
            label="Resultats d'aprenentatge *"
            required
            rows={3}
            value={get("learningOutcomes")}
            onChange={(value) => set("learningOutcomes", value)}
            placeholder={"Analitzar un cas amb criteris explícits\nArgumentar les decisions de disseny"}
            hint="Un resultat per línia."
          />
          <TextAreaField
            label="Lliurables esperats *"
            required
            rows={2}
            value={get("deliverables")}
            onChange={(value) => set("deliverables", value)}
            placeholder="Què ha de lliurar l'alumnat?"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label="Hores estimades de l'alumne *"
              required
              type="number"
              min="1"
              step="0.5"
              value={get("estimatedStudentHours")}
              onChange={(value) => set("estimatedStudentHours", value)}
              placeholder="Ex. 18"
            />
            <div className="rounded-lg border border-stone-200 bg-white p-3">
              <p className="text-[9px] font-semibold uppercase tracking-wide text-stone-500">
                Càrrega estimada
              </p>
              <p className="mt-1 text-[10px] text-stone-700">
                Contrasta les hores amb els crèdits i la resta de lliuraments del curs.
              </p>
            </div>
          </div>
          <TextAreaField
            label="Rúbrica o criteris d'avaluació *"
            required
            rows={3}
            value={get("rubric")}
            onChange={(value) => set("rubric", value)}
            placeholder="Dimensions, pesos i descriptors de nivell"
          />
          <TextAreaField
            label="Autoria i ús d'IA generativa *"
            required
            rows={3}
            value={get("aiResistance")}
            onChange={(value) => set("aiResistance", value)}
            placeholder="Quines evidències de procés demanes? Com fas compatible la transparència amb un ús legítim d'eines?"
          />
        </>
      );
    case "course_syllabus":
      return (
        <>
          <TextAreaField
            label="Seqüenciació del semestre *"
            required
            rows={4}
            value={get("semesterSequence")}
            onChange={(value) => set("semesterSequence", value)}
            placeholder={"Setmanes 1–3 · Recerca i referents\nSetmanes 4–6 · Prototip i prova"}
            hint="Un bloc o fita per línia."
          />
          <TextAreaField
            label="Bibliografia i recursos *"
            required
            rows={3}
            value={get("bibliography")}
            onChange={(value) => set("bibliography", value)}
            placeholder={"Autor, títol, editorial o enllaç\nRecurs audiovisual"}
            hint="Un recurs per línia."
          />
          <TextAreaField
            label="Pesos d'avaluació *"
            required
            rows={3}
            value={get("assessmentWeights")}
            onChange={(value) => set("assessmentWeights", value)}
            placeholder={"Projecte final · 40%\nDiari de procés · 20%"}
            hint="Un instrument i el seu pes per línia."
          />
        </>
      );
    case "assessment_calibration":
      return (
        <>
          <TextAreaField
            label="Fragment del treball anonimitzat *"
            required
            rows={4}
            value={get("anonymizedWorkMarkdown")}
            onChange={(value) => set("anonymizedWorkMarkdown", value)}
            placeholder="Enganxa només el fragment imprescindible, després d'eliminar identificadors i metadades."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label="Nota provisional *"
              required
              value={get("provisionalGrade")}
              onChange={(value) => set("provisionalGrade", value)}
              placeholder="Ex. 7/10"
            />
            <TextField
              label="Rúbrica aplicada *"
              required
              value={get("rubric")}
              onChange={(value) => set("rubric", value)}
              placeholder="Criteris i pesos"
            />
          </div>
          <TextAreaField
            label="Comentari provisional del professor *"
            required
            rows={3}
            value={get("professorCommentary")}
            onChange={(value) => set("professorCommentary", value)}
            placeholder="Quin feedback i quina nota estàs pensant aplicar?"
          />
          <p className="flex items-center gap-1.5 text-[9px] text-amber-800">
            <AlertTriangle size={12} />
            La confirmació no verifica ni anonimitza el contingut automàticament.
          </p>
        </>
      );
    case "teaching_innovation":
      return (
        <>
          <TextAreaField
            label="Resum de la proposta *"
            required
            rows={4}
            value={get("proposalSummary")}
            onChange={(value) => set("proposalSummary", value)}
            placeholder="Quin problema docent vols abordar i quin canvi proposes?"
          />
          <TextField
            label="Convocatòria o format previst *"
            required
            value={get("intendedCall")}
            onChange={(value) => set("intendedCall", value)}
            placeholder="Ex. Convocatòria interna de millora docent"
          />
          <TextField
            label="Estat de l'esborrany"
            value={get("currentStage")}
            onChange={(value) => set("currentStage", value)}
            placeholder="Ex. Idea inicial"
          />
        </>
      );
  }
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  type = "text",
  maxLength,
  min,
  step,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: "text" | "number";
  maxLength?: number;
  min?: string;
  step?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-semibold text-stone-600">
        {label}
      </span>
      <input
        type={type}
        required={required}
        maxLength={maxLength}
        min={min}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-[10px] text-stone-800 outline-none placeholder:text-stone-400 focus:border-stone-400"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  minLength,
  maxLength = 4000,
  rows = 3,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  rows?: number;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-semibold text-stone-600">
        {label}
      </span>
      <textarea
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full resize-y rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-[10px] leading-4 text-stone-800 outline-none placeholder:text-stone-400 focus:border-stone-400"
      />
      {hint && <span className="mt-1 block text-[9px] text-stone-400">{hint}</span>}
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<string | SelectOption>;
  placeholder?: string;
}) {
  const normalizedOptions = options.map((option) =>
    typeof option === "string"
      ? { value: option, label: option }
      : option,
  );

  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-semibold text-stone-600">
        {label}
      </span>
      <select
        required={label.includes("*")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-[10px] text-stone-800 outline-none focus:border-stone-400"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {normalizedOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
