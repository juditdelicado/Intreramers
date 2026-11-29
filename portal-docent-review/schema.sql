CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE teacher_experience_level AS ENUM ('novell', 'consolidat', 'senior');
CREATE TYPE teaching_post_category AS ENUM (
  'class_design',
  'exercise_briefing',
  'course_syllabus',
  'assessment_calibration',
  'teaching_innovation'
);
CREATE TYPE teaching_post_status AS ENUM ('looking_for_review', 'in_debate', 'finalized');
CREATE TYPE educational_level AS ENUM ('grau', 'master', 'postgrau');
CREATE TYPE teaching_group_size AS ENUM ('under_20', 'between_20_60', 'over_60');
CREATE TYPE review_focus AS ENUM (
  'pedagogical_coherence',
  'student_clarity',
  'workload_time',
  'alternative_resource',
  'grade_calibration'
);

CREATE TABLE study_programs (
  id text PRIMARY KEY,
  name text NOT NULL UNIQUE,
  study_plan_url text NOT NULL
);

CREATE TABLE study_courses (
  id text PRIMARY KEY,
  study_program_id text NOT NULL REFERENCES study_programs(id) ON DELETE RESTRICT,
  name text NOT NULL,
  study_year smallint CHECK (study_year IS NULL OR study_year BETWEEN 1 AND 4),
  is_elective boolean NOT NULL DEFAULT false,
  UNIQUE (study_program_id, id),
  UNIQUE (study_program_id, name)
);

CREATE TABLE teacher_profiles (
  id uuid PRIMARY KEY,
  name text NOT NULL CHECK (length(trim(name)) > 0),
  institution text NOT NULL CHECK (length(trim(institution)) > 0),
  institution_verified boolean NOT NULL DEFAULT false,
  department_area text NOT NULL,
  experience_level teacher_experience_level NOT NULL DEFAULT 'novell',
  specialties text[] NOT NULL DEFAULT '{}',
  reviewer_reputation numeric(5, 2) NOT NULL DEFAULT 0 CHECK (reviewer_reputation >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE teaching_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES teacher_profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(trim(title)) > 0),
  study_program_id text NOT NULL,
  study_course_id text NOT NULL,
  category teaching_post_category NOT NULL,
  status teaching_post_status NOT NULL DEFAULT 'looking_for_review',
  educational_level educational_level NOT NULL,
  group_size teaching_group_size NOT NULL,
  credits_duration numeric(5, 2) CHECK (credits_duration IS NULL OR credits_duration >= 0),
  content_markdown text NOT NULL CHECK (length(trim(content_markdown)) > 0),
  author_question text NOT NULL CHECK (length(trim(author_question)) > 0),
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  anonymization_confirmed boolean NOT NULL DEFAULT false,
  category_details jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(category_details) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT teaching_post_course_matches_program
    FOREIGN KEY (study_program_id, study_course_id)
    REFERENCES study_courses(study_program_id, id)
    ON DELETE RESTRICT,
  CONSTRAINT class_design_has_session_plan CHECK (
    category <> 'class_design'
    OR category_details ?& ARRAY['methodology', 'schedule', 'materials']
  ),
  CONSTRAINT exercise_briefing_has_learning_design CHECK (
    category <> 'exercise_briefing'
    OR category_details ?& ARRAY['learning_outcomes', 'deliverables', 'rubric', 'estimated_student_hours', 'ai_resistance']
  ),
  CONSTRAINT syllabus_has_semester_plan CHECK (
    category <> 'course_syllabus'
    OR category_details ?& ARRAY['semester_sequence', 'bibliography', 'assessment_weights']
  ),
  CONSTRAINT calibration_is_anonymized CHECK (
    category <> 'assessment_calibration'
    OR (
      anonymization_confirmed
      AND category_details ?& ARRAY['anonymized_work_markdown', 'rubric', 'provisional_grade', 'professor_commentary']
    )
  ),
  CONSTRAINT innovation_has_proposal CHECK (
    category <> 'teaching_innovation'
    OR category_details ?& ARRAY['proposal_summary', 'intended_call']
  )
);

CREATE TABLE teaching_post_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES teaching_posts(id) ON DELETE CASCADE,
  version integer NOT NULL CHECK (version > 0),
  content_markdown text NOT NULL CHECK (length(trim(content_markdown)) > 0),
  category_details jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(category_details) = 'object'),
  change_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (post_id, version)
);

CREATE TABLE teaching_post_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES teaching_posts(id) ON DELETE CASCADE,
  version_id uuid REFERENCES teaching_post_versions(id) ON DELETE SET NULL,
  file_name text NOT NULL,
  storage_key text NOT NULL,
  mime_type text NOT NULL,
  byte_size bigint NOT NULL CHECK (byte_size >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE constructive_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES teaching_posts(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES teacher_profiles(id) ON DELETE CASCADE,
  focus review_focus NOT NULL,
  strengths text NOT NULL CHECK (length(trim(strengths)) > 0),
  risks_or_improvements text NOT NULL CHECK (length(trim(risks_or_improvements)) > 0),
  concrete_proposal text NOT NULL CHECK (length(trim(concrete_proposal)) > 0),
  is_useful boolean,
  usefulness_marked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX teaching_posts_feed_idx ON teaching_posts (status, category, created_at DESC);
CREATE INDEX teaching_posts_author_idx ON teaching_posts (author_id, created_at DESC);
CREATE INDEX teaching_posts_course_idx ON teaching_posts (study_program_id, study_course_id);
CREATE INDEX constructive_reviews_post_idx ON constructive_reviews (post_id, created_at);
CREATE INDEX constructive_reviews_reviewer_idx ON constructive_reviews (reviewer_id, created_at DESC);

COMMENT ON COLUMN teaching_posts.anonymization_confirmed IS
  'Author attestation only; the application must not claim this automatically removes identifying information.';
COMMENT ON COLUMN teacher_profiles.institution_verified IS
  'Set only by a trusted verification process, never by public registration.';
COMMENT ON TABLE study_courses IS
  'Seed from the ERAM study plans; the demo catalog is maintained in src/studyCatalog.ts.';
COMMENT ON COLUMN constructive_reviews.is_useful IS
  'Only the original post author may mark a review useful or accepted.';
