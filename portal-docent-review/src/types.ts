export type PublicationCategory =
  | "class_design"
  | "exercise_briefing"
  | "course_syllabus"
  | "assessment_calibration"
  | "teaching_innovation";

export type PostStatus = "looking_for_review" | "in_debate" | "finalized";
export type EducationalLevel = "Grau" | "Màster" | "Postgrau";
export type GroupSize = "Menys de 20" | "20–60" | "Més de 60";
export type ExperienceLevel = "Novell" | "Consolidat" | "Sènior";
export type ERAMStudyProgramId = "gcam" | "fashion" | "performing_arts";

export interface ERAMCourse {
  id: string;
  name: string;
  year: 1 | 2 | 3 | 4 | null;
}

export interface ERAMStudyProgram {
  id: ERAMStudyProgramId;
  name: string;
  shortName: string;
  studyPlanUrl: string;
  courses: ERAMCourse[];
}

export type ReviewFocus =
  | "pedagogical_coherence"
  | "student_clarity"
  | "workload_time"
  | "alternative_resource"
  | "grade_calibration";

export const categoryLabels: Record<PublicationCategory, string> = {
  class_design: "Disseny de classe / dinàmica d'aula",
  exercise_briefing: "Briefing d'exercici o pràctica",
  course_syllabus: "Pla docent / síl·labus",
  assessment_calibration: "Segona opinió d'avaluació",
  teaching_innovation: "Projecte d'innovació docent",
};

export const reviewFocusLabels: Record<ReviewFocus, string> = {
  pedagogical_coherence: "Coherència pedagògica",
  student_clarity: "Claredat per a l'alumnat",
  workload_time: "Càrrega de treball / temps",
  alternative_resource: "Recurs alternatiu",
  grade_calibration: "Calibratge de nota",
};

export const statusLabels: Record<PostStatus, string> = {
  looking_for_review: "Buscant revisió",
  in_debate: "En debat",
  finalized: "Versió finalitzada",
};

export interface TeacherProfile {
  id: string;
  name: string;
  institution: string;
  institutionVerified: boolean;
  departmentArea: string;
  experienceLevel: ExperienceLevel;
  specialties: string[];
  reviewerReputation: number;
  initials: string;
  color: string;
}

export interface PostAttachment {
  id: string;
  fileName: string;
  fileType: "PDF" | "DOCX" | "XLSX";
  sizeLabel: string;
  description: string;
}

export interface SessionBlock {
  minutes: number;
  activity: string;
  purpose: string;
}

export interface ClassDesignDetails {
  methodology: string;
  schedule: SessionBlock[];
  materials: string[];
}

export interface ExerciseBriefingDetails {
  learningOutcomes: string[];
  deliverables: string;
  rubric: string;
  estimatedStudentHours: number;
  aiResistance: string;
}

export interface CourseSyllabusDetails {
  semesterSequence: string[];
  bibliography: string[];
  assessmentWeights: string[];
}

export interface AssessmentCalibrationDetails {
  anonymizedWorkMarkdown: string;
  provisionalGrade: string;
  rubric: string;
  professorCommentary: string;
}

export interface TeachingInnovationDetails {
  proposalSummary: string;
  intendedCall: string;
  currentStage: string;
}

export type CategoryDetails =
  | ClassDesignDetails
  | ExerciseBriefingDetails
  | CourseSyllabusDetails
  | AssessmentCalibrationDetails
  | TeachingInnovationDetails;

export interface PostVersion {
  version: number;
  createdAt: string;
  changeNote: string;
  contentMarkdown: string;
  categoryDetails: CategoryDetails;
  attachments: PostAttachment[];
}

export interface ConstructiveReview {
  id: string;
  postId: string;
  reviewer: TeacherProfile;
  focus: ReviewFocus;
  strengths: string;
  risksOrImprovements: string;
  concreteProposal: string;
  isUseful: boolean | null;
  createdAt: string;
}

export interface TeachingPost {
  id: string;
  title: string;
  studyProgramId: ERAMStudyProgramId;
  studyCourseId: string;
  authorId: string;
  author: TeacherProfile;
  category: PublicationCategory;
  status: PostStatus;
  educationalLevel: EducationalLevel;
  groupSize: GroupSize;
  creditsDuration: number;
  contentMarkdown: string;
  attachments: PostAttachment[];
  authorQuestion: string;
  version: number;
  anonymizationConfirmed: boolean;
  categoryDetails: CategoryDetails;
  createdAt: string;
  versions: PostVersion[];
  reviews: ConstructiveReview[];
}

export interface NewReviewInput {
  focus: ReviewFocus;
  strengths: string;
  risksOrImprovements: string;
  concreteProposal: string;
}

export interface NewPostInput {
  category: PublicationCategory;
  title: string;
  studyProgramId: ERAMStudyProgramId;
  studyCourseId: string;
  educationalLevel: EducationalLevel;
  groupSize: GroupSize;
  creditsDuration: number;
  contentMarkdown: string;
  attachments: PostAttachment[];
  authorQuestion: string;
  categoryDetails: CategoryDetails;
  anonymizationConfirmed: boolean;
}
