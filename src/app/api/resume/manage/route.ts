import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

import { getOrCreatePrismaUser } from "@/lib/auth/clerk";
import { prisma } from "@/lib/db/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function getUserId() {
  const user = await getOrCreatePrismaUser();
  return user?.id ?? null;
}

async function readBody(
  request: NextRequest,
): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return null;
    }

    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

// Duplicate a builder resume
export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Please log in to continue." },
        { status: 401 },
      );
    }

    const body = await readBody(request);
    const resumeId =
      typeof body?.resumeId === "string" ? body.resumeId.trim() : "";

    if (!resumeId) {
      return NextResponse.json(
        { success: false, error: "Resume ID is required." },
        { status: 400 },
      );
    }

    const original = await prisma.resume.findFirst({
      where: {
        id: resumeId,
        userId,
        type: "BUILDER",
      },
    });

    if (!original) {
      return NextResponse.json(
        { success: false, error: "Builder resume not found." },
        { status: 404 },
      );
    }

    const duplicate = await prisma.resume.create({
      data: {
        userId,
        title: `${original.title} (Copy)`.slice(0, 120),
        type: "BUILDER",
        template: original.template,
        status: "DRAFT",
        data: original.data ?? {},
      },
      select: {
        id: true,
        title: true,
      },
    });

    return NextResponse.json({
      success: true,
      resume: duplicate,
    });
  } catch (error) {
    console.error("[Revio] Resume duplication failed:", error);

    return NextResponse.json(
      { success: false, error: "Failed to duplicate resume." },
      { status: 500 },
    );
  }
}

// Rename a resume
export async function PATCH(request: NextRequest) {
  try {
    const userId = await getUserId();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Please log in to continue." },
        { status: 401 },
      );
    }

    const body = await readBody(request);

    const resumeId =
      typeof body?.resumeId === "string" ? body.resumeId.trim() : "";

    const title = typeof body?.title === "string" ? body.title.trim() : "";

    if (!resumeId) {
      return NextResponse.json(
        { success: false, error: "Resume ID is required." },
        { status: 400 },
      );
    }

    if (!title) {
      return NextResponse.json(
        { success: false, error: "Resume title cannot be empty." },
        { status: 400 },
      );
    }

    if (title.length > 120) {
      return NextResponse.json(
        { success: false, error: "Resume title cannot exceed 120 characters." },
        { status: 400 },
      );
    }

    const existingResume = await prisma.resume.findFirst({
      where: {
        id: resumeId,
        userId,
      },
      select: {
        id: true,
      },
    });

    if (!existingResume) {
      return NextResponse.json(
        { success: false, error: "Resume not found." },
        { status: 404 },
      );
    }

    const updatedResume = await prisma.resume.update({
      where: {
        id: existingResume.id,
      },
      data: {
        title,
      },
      select: {
        id: true,
        title: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Resume renamed successfully.",
      resume: updatedResume,
    });
  } catch (error) {
    console.error("[Revio] Resume renaming failed:", error);

    return NextResponse.json(
      { success: false, error: "Failed to rename resume." },
      { status: 500 },
    );
  }
}

// Delete a resume
export async function DELETE(request: NextRequest) {
  try {
    const userId = await getUserId();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Please log in to continue." },
        { status: 401 },
      );
    }

    const body = await readBody(request);
    const resumeId =
      typeof body?.resumeId === "string" ? body.resumeId.trim() : "";

    if (!resumeId) {
      return NextResponse.json(
        { success: false, error: "Resume ID is required." },
        { status: 400 },
      );
    }

    const resume = await prisma.resume.findFirst({
      where: {
        id: resumeId,
        userId,
      },
      select: {
        id: true,
        type: true,
        cloudinaryId: true,
      },
    });

    if (!resume) {
      return NextResponse.json(
        { success: false, error: "Resume not found." },
        { status: 404 },
      );
    }

    if (resume.type === "ATS_UPLOAD" && resume.cloudinaryId) {
      await cloudinary.uploader.destroy(resume.cloudinaryId, {
        resource_type: "raw",
      });
    }

    await prisma.resume.delete({
      where: {
        id: resume.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Resume deleted successfully.",
    });
  } catch (error) {
    console.error("[Revio] Resume deletion failed:", error);

    return NextResponse.json(
      { success: false, error: "Failed to delete resume." },
      { status: 500 },
    );
  }
}
