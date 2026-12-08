import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getOrCreatePrismaUser } from "@/lib/auth/clerk";
import { analyzeResumeWithGemini } from "@/lib/analyzer/gemini-engine";
import { verifyProjectUrl } from "@/lib/analyzer/project-url-verifier";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  try {
    return JSON.stringify(error);
  } catch {
    return "Unknown error";
  }
}

export async function POST(request: NextRequest) {
  let analysisId: string | null = null;

  try {
    /* =====================================================
       AUTHENTICATION - CLERK
    ===================================================== */

    const user = await getOrCreatePrismaUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized. Please sign in again.",
        },
        { status: 401 },
      );
    }

    /* =====================================================
       REQUEST BODY
    ===================================================== */

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid request body.",
        },
        { status: 400 },
      );
    }

    if (typeof body !== "object" || body === null || !("resumeId" in body)) {
      return NextResponse.json(
        {
          success: false,
          error: "resumeId is required.",
        },
        { status: 400 },
      );
    }

    const resumeId =
      typeof (body as { resumeId?: unknown }).resumeId === "string"
        ? (body as { resumeId: string }).resumeId.trim()
        : "";

    if (!resumeId) {
      return NextResponse.json(
        {
          success: false,
          error: "resumeId is required.",
        },
        { status: 400 },
      );
    }

    /* =====================================================
       FIND RESUME
       Users can only analyze their own resumes.
    ===================================================== */

    const resume = await prisma.resume.findFirst({
      where: {
        id: resumeId,
        userId: user.id,
      },
    });

    if (!resume) {
      return NextResponse.json(
        {
          success: false,
          error: "Resume not found.",
        },
        { status: 404 },
      );
    }

    /* =====================================================
       GET EXTRACTED TEXT
       Text was already extracted during PDF upload.
    ===================================================== */

    const extractedText = resume.extractedText?.trim();

    if (!extractedText) {
      return NextResponse.json(
        {
          success: false,
          error:
            "No extracted resume text was found. Please upload your resume again.",
        },
        { status: 400 },
      );
    }

    if (extractedText.length < 50) {
      return NextResponse.json(
        {
          success: false,
          error: "Not enough readable text was extracted from this resume.",
        },
        { status: 400 },
      );
    }

    /* =====================================================
       CREATE PROCESSING RECORD
    ===================================================== */

    const analysis = await prisma.resumeAnalysis.create({
      data: {
        userId: user.id,
        resumeId: resume.id,
        status: "PROCESSING",
      },
    });

    analysisId = analysis.id;

    /* =====================================================
       GEMINI ANALYSIS
    ===================================================== */

    console.log("==========================================");
    console.log("[Revio] GEMINI RESUME ANALYSIS");
    console.log("==========================================");
    console.log("[Revio] Resume ID:", resume.id);
    console.log("[Revio] Extracted characters:", extractedText.length);
    console.log("[Revio] Starting Gemini analysis...");

    const result = await analyzeResumeWithGemini(extractedText);

    /* =====================================================
       VALIDATE ANALYSIS RESULT
    ===================================================== */

    if (!result) {
      throw new Error("Gemini returned no analysis result.");
    }

    if (!result.resume || !result.resume.candidate) {
      throw new Error("Gemini did not return candidate information.");
    }

    if (!result.scores || !result.ats) {
      throw new Error("Gemini did not return score information.");
    }

    if (
      !Number.isFinite(result.scores.overall) ||
      !Number.isFinite(result.scores.ats)
    ) {
      throw new Error("Gemini returned invalid resume scores.");
    }

    /* =====================================================
       VERIFY PROJECT DEPLOYMENT URLS
    ===================================================== */

    console.log("[Revio] Verifying project deployment URLs...");

    const verifiedProjects = await Promise.all(
      result.resume.projects.map(async (project) => {
        const liveUrl = project.liveUrl?.trim() || "";

        const verification = await verifyProjectUrl(liveUrl);

        console.log("[Revio] Project URL verification:", {
          project: project.name,
          url: liveUrl || "Not provided",
          status: verification.status,
          httpStatus: verification.httpStatus,
        });

        return {
          ...project,
          deploymentStatus: verification.status,
          verifiedUrl:
            verification.status === "LIVE" ? verification.checkedUrl : "",
          verificationHttpStatus: verification.httpStatus,
        };
      }),
    );

    const verifiedResult = {
      ...result,
      resume: {
        ...result.resume,
        projects: verifiedProjects,
      },
    };

    /* =====================================================
       SAVE COMPLETED ANALYSIS
    ===================================================== */

    const updatedAnalysis = await prisma.resumeAnalysis.update({
      where: {
        id: analysis.id,
      },
      data: {
        status: "COMPLETED",

        overallScore: result.scores.overall,

        atsScore: result.scores.ats,

        contentScore: result.scores.content,

        skillsScore: result.scores.skills,

        experienceScore: result.scores.experience,

        strengths: result.strengths,

        weaknesses: result.weaknesses,

        suggestions: result.suggestions,

        skills: result.resume.skills,

        rawResult: verifiedResult as any,
      },
    });

    /* =====================================================
       UPDATE RESUME ATS SCORE
    ===================================================== */

    await prisma.resume.update({
      where: {
        id: resume.id,
      },
      data: {
        atsScore: result.scores.ats,
      },
    });

    /* =====================================================
       FRONTEND RESPONSE
       Preserve existing Analyzer page contract.
    ===================================================== */

    const responseResult = {
      id: updatedAnalysis.id,

      ...verifiedResult,

      overallScore: result.scores.overall,

      atsScore: result.scores.ats,

      contentScore: result.scores.content,

      skillsScore: result.scores.skills,

      experienceScore: result.scores.experience,

      educationScore: result.scores.education,

      candidate: result.resume.candidate,

      education: result.resume.education,

      experience: result.resume.experience,

      projects: verifiedResult.resume.projects,

      skills: result.resume.skills,

      skillCategories: result.resume.skillCategories,

      summary: result.resume.summary,

      recommendedRoles: result.roles,

      skillGaps: result.skillGaps,

      nextCareerMove: result.careerMove,
    };

    /* =====================================================
       LOGGING
    ===================================================== */

    console.log("==========================================");
    console.log("[Revio] GEMINI ANALYSIS COMPLETED");
    console.log("==========================================");
    console.log("[Revio] Resume ID:", resume.id);
    console.log("[Revio] Analysis ID:", updatedAnalysis.id);
    console.log("[Revio] Overall Score:", result.scores.overall);
    console.log("[Revio] ATS Score:", result.scores.ats);
    console.log("[Revio] Education:", result.resume.education.length);
    console.log("[Revio] Experience:", result.resume.experience.length);
    console.log("[Revio] Projects:", result.resume.projects.length);
    console.log("[Revio] Skills:", result.resume.skills.length);
    console.log("[Revio] Recommended Roles:", result.roles.length);
    console.log("==========================================");

    /* =====================================================
       RETURN
    ===================================================== */

    return NextResponse.json(
      {
        success: true,
        result: responseResult,
        analysis: responseResult,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("[Revio] Gemini resume analysis failed:", error);

    /* =====================================================
       MARK ANALYSIS AS FAILED
    ===================================================== */

    if (analysisId) {
      try {
        await prisma.resumeAnalysis.update({
          where: {
            id: analysisId,
          },
          data: {
            status: "FAILED",
            rawResult: {
              error: getErrorMessage(error),
            },
          },
        });
      } catch (dbError) {
        console.error("[Revio] Failed to update analysis status:", dbError);
      }
    }

    const message = getErrorMessage(error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to analyze the resume.",
        details: process.env.NODE_ENV === "development" ? message : undefined,
      },
      {
        status: 500,
      },
    );
  }
}
