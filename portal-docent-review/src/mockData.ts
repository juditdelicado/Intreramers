import type {
  ConstructiveReview,
  TeachingPost,
  TeacherProfile,
} from "./types";

export const demoTeacher: TeacherProfile = {
  id: "teacher-laia",
  name: "Dra. Laia Serra",
  institution: "Centre Universitari de les Arts ERAM",
  institutionVerified: true,
  departmentArea: "Comunicació i Multimèdia",
  experienceLevel: "Consolidat",
  specialties: ["Disseny d'aprenentatge", "Narrativa audiovisual"],
  reviewerReputation: 4.8,
  initials: "LS",
  color: "bg-violet-100 text-violet-800",
};

const teachers: TeacherProfile[] = [
  demoTeacher,
  {
    id: "teacher-marc",
    name: "Dr. Marc Vidal",
    institution: "Centre Universitari de les Arts ERAM",
    institutionVerified: true,
    departmentArea: "Humanitats",
    experienceLevel: "Sènior",
    specialties: ["Història del cinema", "Pensament crític"],
    reviewerReputation: 4.9,
    initials: "MV",
    color: "bg-sky-100 text-sky-800",
  },
  {
    id: "teacher-aina",
    name: "Dra. Aina Solé",
    institution: "Centre Universitari de les Arts ERAM",
    institutionVerified: true,
    departmentArea: "Arts i Disseny",
    experienceLevel: "Consolidat",
    specialties: ["Disseny editorial", "Avaluació formativa"],
    reviewerReputation: 4.7,
    initials: "AS",
    color: "bg-rose-100 text-rose-800",
  },
  {
    id: "teacher-pau",
    name: "Pau Ferrer",
    institution: "Centre Universitari de les Arts ERAM",
    institutionVerified: true,
    departmentArea: "Ciències Socials",
    experienceLevel: "Novell",
    specialties: ["Aprenentatge basat en projectes"],
    reviewerReputation: 4.5,
    initials: "PF",
    color: "bg-amber-100 text-amber-800",
  },
  {
    id: "teacher-nuria",
    name: "Dra. Núria Costa",
    institution: "Centre Universitari de les Arts ERAM",
    institutionVerified: true,
    departmentArea: "Enginyeria",
    experienceLevel: "Sènior",
    specialties: ["Innovació educativa", "Dades d'aprenentatge"],
    reviewerReputation: 4.9,
    initials: "NC",
    color: "bg-emerald-100 text-emerald-800",
  },
];

const dateDaysAgo = (days: number) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

const feedback = (
  id: string,
  postId: string,
  reviewer: TeacherProfile,
  focus: ConstructiveReview["focus"],
  strengths: string,
  risksOrImprovements: string,
  concreteProposal: string,
  isUseful: boolean | null,
  daysAgo: number,
): ConstructiveReview => ({
  id,
  postId,
  reviewer,
  focus,
  strengths,
  risksOrImprovements,
  concreteProposal,
  isUseful,
  createdAt: dateDaysAgo(daysAgo),
});

export const initialPosts: TeachingPost[] = [
  {
    id: "post-class-design",
    title: "Qui mira i qui sap? Una sessió sobre punt de vista",
    studyProgramId: "gcam",
    studyCourseId: "gcam-llenguatge-cinematografic",
    authorId: demoTeacher.id,
    author: demoTeacher,
    category: "class_design",
    status: "in_debate",
    educationalLevel: "Grau",
    groupSize: "20–60",
    creditsDuration: 6,
    contentMarkdown: `## Objectiu de la sessió
Que l'alumnat identifiqui com el punt de vista transforma el sentit d'una escena documental.

## Abans de començar
Lectura breu sobre focalització i visionament d'un fragment de quatre minuts. No cal lliurar cap tasca prèvia.

## Seqüència
La classe alterna una activació individual, una anàlisi en grups petits i una posada en comú. La pregunta final connecta l'exercici amb el projecte de semestre.

## Evidència d'aprenentatge
Cada grup comparteix una decisió de muntatge i justifica quin efecte produeix en l'espectador.`,
    attachments: [
      {
        id: "att-class-plan",
        fileName: "guio_sessio_90min.pdf",
        fileType: "PDF",
        sizeLabel: "184 KB",
        description: "Guió docent amb la seqüència i les consignes",
      },
    ],
    authorQuestion:
      "El debat de vuit minuts dona prou espai perquè tothom argumenti, o és millor retallar l'anàlisi inicial?",
    version: 2,
    anonymizationConfirmed: false,
    categoryDetails: {
      methodology: "Estudi de cas + debat en grups de quatre",
      schedule: [
        { minutes: 8, activity: "Entrada i pregunta inicial", purpose: "Activar coneixements previs" },
        { minutes: 12, activity: "Visionament d'un fragment", purpose: "Recollir observacions individuals" },
        { minutes: 20, activity: "Anàlisi en grups", purpose: "Relacionar forma i punt de vista" },
        { minutes: 25, activity: "Debat estructurat", purpose: "Contrastar interpretacions" },
        { minutes: 15, activity: "Posada en comú", purpose: "Fer explícits els criteris d'anàlisi" },
        { minutes: 10, activity: "Sortida i síntesi", purpose: "Connectar amb el projecte del semestre" },
      ],
      materials: ["Fragment audiovisual", "Targetes de preguntes", "Pissarra compartida"],
    },
    createdAt: dateDaysAgo(1),
    versions: [
      {
        version: 1,
        createdAt: dateDaysAgo(4),
        changeNote: "Primera proposta per a una sessió de 90 minuts",
        contentMarkdown: `## Objectiu de la sessió
Analitzar com el punt de vista transforma una escena documental.

La proposta combina visionament, debat obert i posada en comú. La primera versió reservava quinze minuts al debat final.`,
        categoryDetails: {
          methodology: "Visionament + debat obert",
          schedule: [
            { minutes: 20, activity: "Visionament", purpose: "Identificar decisions formals" },
            { minutes: 15, activity: "Debat final", purpose: "Compartir interpretacions" },
          ],
          materials: ["Fragment audiovisual", "Pissarra"],
        },
        attachments: [],
      },
      {
        version: 2,
        createdAt: dateDaysAgo(1),
        changeNote: "He incorporat la crítica sobre participació i he estructurat els torns",
        contentMarkdown: `## Objectiu de la sessió
Que l'alumnat identifiqui com el punt de vista transforma el sentit d'una escena documental.

## Abans de començar
Lectura breu sobre focalització i visionament d'un fragment de quatre minuts. No cal lliurar cap tasca prèvia.

## Seqüència
La classe alterna una activació individual, una anàlisi en grups petits i una posada en comú. La pregunta final connecta l'exercici amb el projecte de semestre.

## Evidència d'aprenentatge
Cada grup comparteix una decisió de muntatge i justifica quin efecte produeix en l'espectador.`,
        categoryDetails: {
          methodology: "Estudi de cas + debat en grups de quatre",
          schedule: [
            { minutes: 8, activity: "Entrada i pregunta inicial", purpose: "Activar coneixements previs" },
            { minutes: 12, activity: "Visionament d'un fragment", purpose: "Recollir observacions individuals" },
            { minutes: 20, activity: "Anàlisi en grups", purpose: "Relacionar forma i punt de vista" },
            { minutes: 25, activity: "Debat estructurat", purpose: "Contrastar interpretacions" },
          ],
          materials: ["Fragment audiovisual", "Targetes de preguntes", "Pissarra compartida"],
        },
        attachments: [
          {
            id: "att-class-plan-v2",
            fileName: "guio_sessio_90min.pdf",
            fileType: "PDF",
            sizeLabel: "184 KB",
            description: "Guió docent amb la seqüència i les consignes",
          },
        ],
      },
    ],
    reviews: [
      feedback(
        "review-class-marc",
        "post-class-design",
        teachers[1],
        "workload_time",
        "La sessió alterna bé els moments d'escolta individual i conversa; això pot facilitar que hi entrin perfils menys espontanis.",
        "El debat de 25 minuts pot quedar curt si cada grup ha de presentar una decisió i justificar-ne l'efecte.",
        "Faria una ronda de portaveus de 45 segons i reservaria els últims cinc minuts per recollir una pregunta que hagi quedat oberta.",
        true,
        2,
      ),
      feedback(
        "review-class-aina",
        "post-class-design",
        teachers[2],
        "student_clarity",
        "La consigna connecta les decisions de muntatge amb l'experiència de l'espectador.",
        "«Punt de vista» pot ser massa ampli per a l'alumnat que encara no domina el vocabulari del llenguatge audiovisual.",
        "Afegiria dos exemples contrastats a la targeta: qui sap què en cada pla i quina informació queda fora.",
        null,
        1,
      ),
    ],
  },
  {
    id: "post-briefing",
    title: "Arxiu sonor del barri: peça editorial breu",
    studyProgramId: "fashion",
    studyCourseId: "fashion-projectes-disseny-i",
    authorId: teachers[2].id,
    author: teachers[2],
    category: "exercise_briefing",
    status: "looking_for_review",
    educationalLevel: "Grau",
    groupSize: "20–60",
    creditsDuration: 4,
    contentMarkdown: `## Repte
Dissenyar una peça editorial breu que faci accessible una història oral del territori sense convertir-la en una cronologia il·lustrada.

## Lliurables
- Peça final en format digital i una versió preparada per imprimir.
- Memòria visual d'una pàgina amb decisions tipogràfiques i de jerarquia.
- Registre de les fonts i dels permisos d'ús.

## Avaluació
Es valorarà la coherència entre contingut, sistema gràfic i públic destinatari, així com la capacitat de justificar les decisions.`,
    attachments: [
      {
        id: "att-rubric-editorial",
        fileName: "rubrica_projecte_editorial.pdf",
        fileType: "PDF",
        sizeLabel: "246 KB",
        description: "Rúbrica de quatre dimensions i tres nivells",
      },
    ],
    authorQuestion:
      "L'enunciat concreta prou els límits del projecte sense prescriure'n la solució? Quina evidència demanaries per fer visible el procés propi?",
    version: 1,
    anonymizationConfirmed: false,
    categoryDetails: {
      learningOutcomes: [
        "Traduir una recerca documental en una estructura editorial llegible.",
        "Justificar decisions de jerarquia i tipografia segons el públic.",
      ],
      deliverables: "Peça final, memòria visual i registre de fonts.",
      rubric: "Recerca 25% · coherència visual 30% · llegibilitat 25% · procés i justificació 20%.",
      estimatedStudentHours: 18,
      aiResistance:
        "Les fites inclouen una conversa breu de procés i una reflexió sobre dues decisions descartades, sense penalitzar l'ús transparent d'eines digitals.",
    },
    createdAt: dateDaysAgo(2),
    versions: [],
    reviews: [
      feedback(
        "review-briefing-pau",
        "post-briefing",
        teachers[3],
        "student_clarity",
        "Els lliurables són acotats i la justificació de decisions forma part de l'avaluació.",
        "La frase «història oral del territori» pot fer pensar que cal una entrevista original, però això no queda explícit.",
        "Especificaria si l'alumnat pot treballar amb un arxiu d'entrevistes ja existent i com ha de documentar-ne el consentiment.",
        false,
        1,
      ),
    ],
  },
  {
    id: "post-syllabus",
    title: "Narratives documentals: recerca, rodatge i muntatge",
    studyProgramId: "performing_arts",
    studyCourseId: "arts-ambit-creacio-iv",
    authorId: teachers[1].id,
    author: teachers[1],
    category: "course_syllabus",
    status: "in_debate",
    educationalLevel: "Grau",
    groupSize: "Menys de 20",
    creditsDuration: 6,
    contentMarkdown: `## Intenció docent
L'assignatura acompanya l'alumnat des de l'anàlisi de referents fins a una peça documental curta. La seqüència fa explícita la relació entre recerca, guió, rodatge i muntatge.

## Ritme del semestre
Cada bloc tanca amb una evidència parcial que alimenta el projecte final. Les sessions de taller es combinen amb seminaris de lectura i visionament.

## Avaluació
La proposta reparteix el pes entre procés, lliuraments parcials i peça final, amb una revisió entre iguals abans de la versió definitiva.`,
    attachments: [],
    authorQuestion:
      "La seqüència de fites permet revisar el projecte abans del rodatge, o hi veieu massa decisions concentrades a mig semestre?",
    version: 1,
    anonymizationConfirmed: false,
    categoryDetails: {
      semesterSequence: [
        "Setmanes 1–3 · Anàlisi de referents i pregunta de recerca",
        "Setmanes 4–6 · Proposta narrativa i guió",
        "Setmanes 7–9 · Prototip i prova de rodatge",
        "Setmanes 10–12 · Producció i muntatge",
        "Setmanes 13–15 · Mostra, revisió i memòria",
      ],
      bibliography: [
        "Nichols, Bill. Introduction to Documentary.",
        "Bordwell, David; Thompson, Kristin. Film Art: An Introduction.",
      ],
      assessmentWeights: [
        "Diari de procés · 20%",
        "Proposta i guió · 20%",
        "Peça final · 40%",
        "Revisió entre iguals i memòria · 20%",
      ],
    },
    createdAt: dateDaysAgo(3),
    versions: [],
    reviews: [
      feedback(
        "review-syllabus-nuria",
        "post-syllabus",
        teachers[4],
        "pedagogical_coherence",
        "La progressió de recerca a prototip crea punts de control abans de comprometre recursos de producció.",
        "La memòria i la revisió entre iguals comparteixen el mateix 20%; no queda clar si s'avaluen amb evidències diferents.",
        "Separaria els criteris: traçabilitat de decisions a la memòria i qualitat argumentativa de la revisió entre iguals.",
        null,
        2,
      ),
    ],
  },
  {
    id: "post-calibration",
    title: "Calibratge: prototipatge d'una interacció mòbil",
    studyProgramId: "gcam",
    studyCourseId: "gcam-disseny-interactiu",
    authorId: teachers[3].id,
    author: teachers[3],
    category: "assessment_calibration",
    status: "looking_for_review",
    educationalLevel: "Grau",
    groupSize: "20–60",
    creditsDuration: 3,
    contentMarkdown: `## Context d'avaluació
Exercici de prototipatge d'una interacció mòbil. El fragment compartit és sintètic i no conté dades, noms, captures ni metadades d'estudiants.

## Treball anonimitzat
> «La pantalla principal ofereix tres camins d'entrada. He prioritzat la cerca per paraula clau perquè el cas d'ús principal és recuperar una peça coneguda.»

## Comentari provisional
La solució és coherent amb el cas d'ús, però la jerarquia no fa prou visible l'alternativa per explorar per categoria.`,
    attachments: [
      {
        id: "att-calibration-rubric",
        fileName: "rubrica_prototipatge_anonima.pdf",
        fileType: "PDF",
        sizeLabel: "132 KB",
        description: "Rúbrica sense noms, identificadors ni anotacions personals",
      },
    ],
    authorQuestion:
      "La nota provisional de 7/10 és coherent amb la rúbrica? Veieu algun biaix en el pes que dono a la jerarquia visual?",
    version: 1,
    anonymizationConfirmed: true,
    categoryDetails: {
      anonymizedWorkMarkdown:
        "Fragment sintètic: «La pantalla principal ofereix tres camins d'entrada. He prioritzat la cerca per paraula clau perquè el cas d'ús principal és recuperar una peça coneguda.»",
      provisionalGrade: "7/10",
      rubric: "Claredat del flux 30% · jerarquia 30% · accessibilitat 20% · justificació 20%.",
      professorCommentary:
        "La solució respon al cas d'ús, però la jerarquia no fa prou visible l'alternativa d'exploració per categories.",
    },
    createdAt: dateDaysAgo(5),
    versions: [],
    reviews: [
      feedback(
        "review-calibration-marc",
        "post-calibration",
        teachers[1],
        "grade_calibration",
        "El comentari descriu una observació concreta i la vincula a una decisió del prototip.",
        "La rúbrica no diferencia prou entre trobar una jerarquia coherent i comprovar-la amb una tasca d'usuari.",
        "Consideraria mantenir el 7/10, però anotaria una evidència observable per a cada criteri abans de tancar l'avaluació.",
        null,
        3,
      ),
    ],
  },
  {
    id: "post-innovation",
    title: "Revisió entre iguals en projectes de curs",
    studyProgramId: "fashion",
    studyCourseId: "fashion-projecte-moda-ii",
    authorId: teachers[4].id,
    author: teachers[4],
    category: "teaching_innovation",
    status: "looking_for_review",
    educationalLevel: "Grau",
    groupSize: "Menys de 20",
    creditsDuration: 2,
    contentMarkdown: `## Idea de treball
Provar una pauta de revisió entre iguals en dues assignatures de projecte i observar si millora la qualitat de les justificacions, no només el resultat final.

## Què voldria contrastar
La proposta encara no té instrument de recollida de dades ni acord de calendari. Abans de preparar una convocatòria, voldria comprovar que la pregunta és prou acotada i que l'avaluació no augmenta la càrrega docent.

## Estat
Esborrany inicial per rebre comentaris sobre disseny, ètica i viabilitat.`,
    attachments: [],
    authorQuestion:
      "Quina evidència mínima seria prou sòlida per valorar el canvi sense convertir l'experiència en un projecte de recerca desproporcionat?",
    version: 1,
    anonymizationConfirmed: false,
    categoryDetails: {
      proposalSummary:
        "Pauta de revisió entre iguals per fer més explícites les justificacions en assignatures de projecte.",
      intendedCall: "Convocatòria interna de millora docent",
      currentStage: "Idea inicial; pendent de definir mostra, indicadors i calendari.",
    },
    createdAt: dateDaysAgo(6),
    versions: [],
    reviews: [],
  },
];

export const areas = [
  "Arts i Disseny",
  "Ciències Socials",
  "Comunicació i Multimèdia",
  "Enginyeria",
  "Humanitats",
];
