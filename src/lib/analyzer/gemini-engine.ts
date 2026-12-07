import { generateGeminiJson } from "./gemini";
import { resumeAnalysisSchema } from "./gemini-schema";

import type { ResumeAnalysisResult } from "./types";

type GeminiAnalysisResponse = {
  candidate: {
    name: string | null;
    email: string | null;
    phone: string | null;
    location: string | null;
    linkedin: string | null;
    github: string | null;
    portfolio: string | null;
    headline: string | null;
  };
  summary: string;
  education: Array<Record<string, unknown>>;
  experience: Array<Record<string, unknown>>;
  projects: Array<Record<string, unknown>>;
  skills: string[];
  skillCategories: Array<Record<string, unknown>>;
  certifications: string[];
  languages: string[];
  achievements: string[];
  ats: {
    score: number;
    keywordOptimization: number;
    sectionStructure: number;
    formatting: number;
    readability: number;
    contentQuality: number;
    experienceQuality: number;
    skillsQuality: number;
    educationQuality: number;
    issues: Array<Record<string, unknown>>;
    missingSections: string[];
    detectedSections: string[];
    keywordStrength: string[];
    weakKeywords: string[];
  };
  scores: {
    overall: number;
    ats: number;
    skills: number;
    experience: number;
    education: number;
    projects: number;
    content: number;
  };
  roles: Array<Record<string, unknown>>;
  skillGaps: Array<Record<string, unknown>>;
  careerMove: Record<string, unknown>;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
};

function clampScore(value: unknown): number {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(number)));
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (item): item is string =>
        typeof item === "string" && item.trim().length > 0,
    )
    .map((item) => item.trim());
}

function normalizeAnalysis(
  data: GeminiAnalysisResponse,
  rawText: string,
): ResumeAnalysisResult {
  const ats = {
    ...data.ats,
    score: clampScore(data.ats.score),
    keywordOptimization: clampScore(data.ats.keywordOptimization),
    sectionStructure: clampScore(data.ats.sectionStructure),
    formatting: clampScore(data.ats.formatting),
    readability: clampScore(data.ats.readability),
    contentQuality: clampScore(data.ats.contentQuality),
    experienceQuality: clampScore(data.ats.experienceQuality),
    skillsQuality: clampScore(data.ats.skillsQuality),
    educationQuality: clampScore(data.ats.educationQuality),
    issues: Array.isArray(data.ats.issues) ? data.ats.issues : [],
    missingSections: cleanStringArray(data.ats.missingSections),
    detectedSections: cleanStringArray(data.ats.detectedSections),
    keywordStrength: cleanStringArray(data.ats.keywordStrength),
    weakKeywords: cleanStringArray(data.ats.weakKeywords),
  };

  const scores = {
    overall: clampScore(data.scores.overall),
    ats: clampScore(data.scores.ats),
    skills: clampScore(data.scores.skills),
    experience: clampScore(data.scores.experience),
    education: clampScore(data.scores.education),
    projects: clampScore(data.scores.projects),
    content: clampScore(data.scores.content),
  };

  const resume = {
    candidate: {
      name: data.candidate.name ?? "",
      email: data.candidate.email ?? "",
      phone: data.candidate.phone ?? "",
      location: data.candidate.location ?? "",
      linkedin: data.candidate.linkedin ?? "",
      github: data.candidate.github ?? "",
      portfolio: data.candidate.portfolio ?? "",
      headline: data.candidate.headline ?? "",
    },
    summary: data.summary ?? "",
    education: Array.isArray(data.education) ? data.education : [],
    experience: Array.isArray(data.experience) ? data.experience : [],
    projects: Array.isArray(data.projects) ? data.projects : [],
    skills: cleanStringArray(data.skills),
    skillCategories: Array.isArray(data.skillCategories)
      ? data.skillCategories
      : [],
    certifications: cleanStringArray(data.certifications),
    languages: cleanStringArray(data.languages),
    achievements: cleanStringArray(data.achievements),
    sections: [],
    rawText,
    cleanText: rawText,
    metadata: {},
  };

  return {
    resume,
    ats,
    scores,
    roles: Array.isArray(data.roles) ? data.roles : [],
    skillGaps: Array.isArray(data.skillGaps) ? data.skillGaps : [],
    careerMove: data.careerMove,
    strengths: cleanStringArray(data.strengths),
    weaknesses: cleanStringArray(data.weaknesses),
    suggestions: cleanStringArray(data.suggestions),
  } as unknown as ResumeAnalysisResult;
}

export async function analyzeResumeWithGemini(
  extractedText: string,
): Promise<ResumeAnalysisResult> {
  const text = extractedText.trim();

  if (!text) {
    throw new Error("Resume text is empty.");
  }

  if (text.length < 50) {
    throw new Error(
      "Not enough readable resume text was extracted for analysis.",
    );
  }

  if (text.length > 60000) {
    throw new Error(
      "Resume text is too long to analyze. Please upload a shorter resume.",
    );
  }

  const prompt = `
You are Revio, a professional resume analysis and career intelligence engine.

Analyze the following resume carefully. All analysis must be grounded in the
actual resume content.

IMPORTANT RULES:

1. Never invent candidate details, employers, qualifications, degrees,
   certifications, skills, projects, dates, achievements or experience.
2. If information is missing, return an empty string, empty array or null
   according to the requested schema.
3. Do not assume a skill simply because it is commonly associated with a role.
4. Distinguish professional experience, internships, academic projects and
   personal projects.
5. Extract technologies only when they are supported by the resume.
6. Do not fabricate measurable achievements or numerical results.
7. Do not treat missing information as proof that the candidate lacks a skill.
8. Recommendations must be practical and relevant to the candidate's
   demonstrated experience.
9. Return scores as integers from 0 to 100.
10. Evaluate ATS compatibility as an estimate, not a guarantee of performance
    in any specific employer's ATS.

SCORING GUIDELINES:

- Overall: overall quality and completeness of the resume.
- ATS: estimated ATS compatibility, including structure, readability,
  formatting and relevant terminology.
- Skills: relevance, clarity and evidence of listed skills.
- Experience: relevance, descriptions, responsibilities and demonstrated
  impact.
- Education: clarity and completeness of educational information.
- Projects: project descriptions, technologies and demonstrated contribution.
- Content: clarity, relevance, grammar and quality of written content.

For every score, use professional judgment and evidence from the resume.
Do not automatically give high scores.

ATS EVALUATION:

Identify:
- Missing or unclear resume sections.
- Formatting and readability concerns visible in extracted text.
- Weak or vague descriptions.
- Unsupported or poorly explained keywords.
- Opportunities to improve action verbs and measurable impact.


PROJECT EXTRACTION RULES:

1. Extract every distinct project explicitly mentioned in the resume.
2. Preserve the original project name whenever available.
3. Extract technologies only when explicitly supported by the resume.
4. Separate project descriptions from the candidate's personal contribution.
5. Identify whether the project is personal, academic, professional,
   open source or unknown based on the resume.
6. Extract GitHub repository URLs into githubUrl.
7. Extract deployed application URLs into liveUrl only when the resume
   explicitly identifies them as live demos, deployed applications,
   hosted websites or equivalent.
8. Do not assume that a GitHub repository is a live deployment.
9. Do not invent URLs or construct missing URLs.
10. If no GitHub URL or live URL is present, return an empty string.
11. Put other explicitly listed project-related URLs into otherUrls.
12. Do not claim that a project is currently accessible. URL availability
    must be verified separately by the application.


CAREER ANALYSIS:

Recommend roles that are reasonably supported by the candidate's actual
skills, education, projects and experience.

Skill gaps should be useful development opportunities, not claims that the
candidate definitely lacks a skill.

Return concise, specific strengths, weaknesses and improvement suggestions.

Return only the JSON object matching the provided schema.

RESUME TEXT:

${text}
`;

  const result = await generateGeminiJson<GeminiAnalysisResponse>(
    prompt,
    resumeAnalysisSchema as unknown as Record<string, unknown>,
  );

  if (!result || !result.candidate || !result.ats || !result.scores) {
    throw new Error("Gemini returned an incomplete resume analysis.");
  }

  return normalizeAnalysis(result, text);
}
