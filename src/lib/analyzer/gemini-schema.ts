export const resumeAnalysisSchema = {
  type: "OBJECT",
  properties: {
    candidate: {
      type: "OBJECT",
      properties: {
        name: { type: "STRING", nullable: true },
        email: { type: "STRING", nullable: true },
        phone: { type: "STRING", nullable: true },
        location: { type: "STRING", nullable: true },
        linkedin: { type: "STRING", nullable: true },
        github: { type: "STRING", nullable: true },
        portfolio: { type: "STRING", nullable: true },
        headline: { type: "STRING", nullable: true },
      },
      required: [
        "name",
        "email",
        "phone",
        "location",
        "linkedin",
        "github",
        "portfolio",
        "headline",
      ],
    },

    summary: { type: "STRING" },

    education: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          institution: { type: "STRING" },
          degree: { type: "STRING" },
          field: { type: "STRING" },
          startDate: { type: "STRING" },
          endDate: { type: "STRING" },
          grade: { type: "STRING" },
          description: { type: "STRING" },
        },
        required: [
          "institution",
          "degree",
          "field",
          "startDate",
          "endDate",
          "grade",
          "description",
        ],
      },
    },

    experience: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          company: { type: "STRING" },
          position: { type: "STRING" },
          location: { type: "STRING" },
          startDate: { type: "STRING" },
          endDate: { type: "STRING" },
          description: { type: "ARRAY", items: { type: "STRING" } },
        },
        required: [
          "company",
          "position",
          "location",
          "startDate",
          "endDate",
          "description",
        ],
      },
    },

    projects: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          description: { type: "STRING" },

          technologies: {
            type: "ARRAY",
            items: { type: "STRING" },
          },

          contribution: { type: "STRING" },

          projectType: {
            type: "STRING",
            enum: [
              "personal",
              "academic",
              "professional",
              "open_source",
              "unknown",
            ],
          },

          githubUrl: { type: "STRING" },

          liveUrl: { type: "STRING" },

          otherUrls: {
            type: "ARRAY",
            items: { type: "STRING" },
          },
        },

        required: [
          "name",
          "description",
          "technologies",
          "contribution",
          "projectType",
          "githubUrl",
          "liveUrl",
          "otherUrls",
        ],
      },
    },

    skills: {
      type: "ARRAY",
      items: { type: "STRING" },
    },

    skillCategories: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          skills: { type: "ARRAY", items: { type: "STRING" } },
        },
        required: ["name", "skills"],
      },
    },

    certifications: {
      type: "ARRAY",
      items: { type: "STRING" },
    },

    languages: {
      type: "ARRAY",
      items: { type: "STRING" },
    },

    achievements: {
      type: "ARRAY",
      items: { type: "STRING" },
    },

    ats: {
      type: "OBJECT",
      properties: {
        score: { type: "INTEGER" },
        keywordOptimization: { type: "INTEGER" },
        sectionStructure: { type: "INTEGER" },
        formatting: { type: "INTEGER" },
        readability: { type: "INTEGER" },
        contentQuality: { type: "INTEGER" },
        experienceQuality: { type: "INTEGER" },
        skillsQuality: { type: "INTEGER" },
        educationQuality: { type: "INTEGER" },
        issues: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              type: { type: "STRING" },
              severity: { type: "STRING" },
              message: { type: "STRING" },
              recommendation: { type: "STRING" },
            },
            required: ["type", "severity", "message", "recommendation"],
          },
        },
        missingSections: { type: "ARRAY", items: { type: "STRING" } },
        detectedSections: { type: "ARRAY", items: { type: "STRING" } },
        keywordStrength: { type: "ARRAY", items: { type: "STRING" } },
        weakKeywords: { type: "ARRAY", items: { type: "STRING" } },
      },
      required: [
        "score",
        "keywordOptimization",
        "sectionStructure",
        "formatting",
        "readability",
        "contentQuality",
        "experienceQuality",
        "skillsQuality",
        "educationQuality",
        "issues",
        "missingSections",
        "detectedSections",
        "keywordStrength",
        "weakKeywords",
      ],
    },

    scores: {
      type: "OBJECT",
      properties: {
        overall: { type: "INTEGER" },
        ats: { type: "INTEGER" },
        skills: { type: "INTEGER" },
        experience: { type: "INTEGER" },
        education: { type: "INTEGER" },
        projects: { type: "INTEGER" },
        content: { type: "INTEGER" },
      },
      required: [
        "overall",
        "ats",
        "skills",
        "experience",
        "education",
        "projects",
        "content",
      ],
    },

    roles: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          match: { type: "INTEGER" },
          reason: { type: "STRING" },
          missingSkills: { type: "ARRAY", items: { type: "STRING" } },
        },
        required: ["title", "match", "reason", "missingSkills"],
      },
    },

    skillGaps: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          skill: { type: "STRING" },
          importance: { type: "STRING" },
          reason: { type: "STRING" },
          learningRecommendation: { type: "STRING" },
        },
        required: ["skill", "importance", "reason", "learningRecommendation"],
      },
    },

    careerMove: {
      type: "OBJECT",
      properties: {
        currentLevel: { type: "STRING" },
        suggestedRole: { type: "STRING" },
        reasoning: { type: "STRING" },
        nextSteps: { type: "ARRAY", items: { type: "STRING" } },
      },
      required: ["currentLevel", "suggestedRole", "reasoning", "nextSteps"],
    },

    strengths: {
      type: "ARRAY",
      items: { type: "STRING" },
    },

    weaknesses: {
      type: "ARRAY",
      items: { type: "STRING" },
    },

    suggestions: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
  },

  required: [
    "candidate",
    "summary",
    "education",
    "experience",
    "projects",
    "skills",
    "skillCategories",
    "certifications",
    "languages",
    "achievements",
    "ats",
    "scores",
    "roles",
    "skillGaps",
    "careerMove",
    "strengths",
    "weaknesses",
    "suggestions",
  ],
} as const;
