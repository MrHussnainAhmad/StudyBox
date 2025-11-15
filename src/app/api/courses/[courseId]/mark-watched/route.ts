import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "STUDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { courseId } = await params;
    const { videoId } = await req.json();

    const enrollment = await prisma.enrollment.findUnique({
      where: {
        courseId_studentId: {
          courseId,
          studentId: session.user.id,
        },
      },
      include: {
        course: {
          include: {
            videos: true,
          },
        },
      },
    });

    if (!enrollment) {
      return NextResponse.json({ error: "Not enrolled" }, { status: 404 });
    }

    // Check if video belongs to course
    const videoExists = enrollment.course.videos.find(
      (v: any) => v.id === videoId
    );
    if (!videoExists) {
      return NextResponse.json(
        { error: "Video not found in course" },
        { status: 404 }
      );
    }

    // Add to completed videos if not already there
    const completedVideos = new Set(enrollment.completedVideos);
    completedVideos.add(videoId);

    // Calculate new progress
    const totalVideos = enrollment.course.videos.length;
    const progressPercent = Math.round(
      (completedVideos.size / totalVideos) * 100
    );

    await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: {
        completedVideos: Array.from(completedVideos),
        progressPercent,
      },
    });

    // If 100% complete, generate certificate
    if (progressPercent >= 100) {
      const existingCert = await prisma.certificate.findUnique({
        where: {
          courseId_studentId: {
            courseId,
            studentId: session.user.id,
          },
        },
      });

      if (!existingCert) {
        try {
          const { generateCertificate } = await import("@/lib/certificate");
          await generateCertificate(session.user.id, courseId);
          console.log("Certificate generated for student:", session.user.id);
        } catch (error) {
          console.error("Certificate generation failed:", error);
        }
      }
    }

    return NextResponse.json({
      success: true,
      progressPercent,
      completed: progressPercent >= 100,
    });
  } catch (error) {
    console.error("Mark watched error:", error);
    return NextResponse.json(
      { error: "Failed to mark video as watched" },
      { status: 500 }
    );
  }
}
