import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { prisma } from "./prisma";
import jwt from "jsonwebtoken";
import cloudinary from "./cloudinary";
import { customAlphabet } from 'nanoid'; // Install: npm install nanoid

// Generate short, unique codes
const nanoid = customAlphabet('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', 12);

export async function generateCertificate(
  studentId: string,
  courseId: string
): Promise<string> {
  const [student, course, enrollment, assets] = await Promise.all([
    prisma.user.findUnique({ where: { id: studentId } }),
    prisma.course.findUnique({
      where: { id: courseId },
      include: { teacher: { select: { name: true } } },
    }),
    prisma.enrollment.findUnique({
      where: { courseId_studentId: { courseId, studentId } },
    }),
    prisma.certificateAsset.findMany(),
  ]);

  if (!student || !course || !enrollment) {
    throw new Error("Certificate data not found");
  }

  // Check if certificate already exists
  const existing = await prisma.certificate.findUnique({
    where: { courseId_studentId: { courseId, studentId } },
  });

  if (existing) {
    return existing.pdfUrl;
  }

  // Create PDF (A4 landscape)
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([842, 595]);

  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Background
  if (course.certificateBackgroundUrl) {
    try {
      const bgResponse = await fetch(course.certificateBackgroundUrl);
      const bgBytes = await bgResponse.arrayBuffer();

      const bgImage = course.certificateBackgroundUrl.includes(".png")
        ? await pdfDoc.embedPng(bgBytes)
        : await pdfDoc.embedJpg(bgBytes);

      page.drawImage(bgImage, {
        x: 0,
        y: 0,
        width: 842,
        height: 595,
      });
    } catch (error) {
      console.error("Failed to embed background:", error);
      page.drawRectangle({
        x: 0,
        y: 0,
        width: 842,
        height: 595,
        color: rgb(0.95, 0.95, 0.98),
      });
    }
  } else {
    page.drawRectangle({
      x: 0,
      y: 0,
      width: 842,
      height: 595,
      color: rgb(0.95, 0.95, 0.98),
    });

    page.drawRectangle({
      x: 30,
      y: 30,
      width: 782,
      height: 535,
      borderColor: rgb(0.2, 0.4, 0.8),
      borderWidth: 3,
    });
  }

  // Title
  page.drawText("CERTIFICATE OF COMPLETION", {
    x: 150,
    y: 480,
    size: 36,
    font,
    color: rgb(0.2, 0.3, 0.5),
  });

  page.drawRectangle({
    x: 250,
    y: 465,
    width: 342,
    height: 3,
    color: rgb(0.8, 0.6, 0.2),
  });

  page.drawText("This is to certify that", {
    x: 320,
    y: 420,
    size: 16,
    font: regularFont,
    color: rgb(0.3, 0.3, 0.3),
  });

  // Student name
  page.drawText(student.name, {
    x: 421 - student.name.length * 8,
    y: 370,
    size: 32,
    font,
    color: rgb(0, 0, 0),
  });

  page.drawRectangle({
    x: 200,
    y: 365,
    width: 442,
    height: 2,
    color: rgb(0.2, 0.2, 0.2),
  });

  page.drawText("has successfully completed", {
    x: 310,
    y: 330,
    size: 16,
    font: regularFont,
    color: rgb(0.3, 0.3, 0.3),
  });

  const courseTitle =
    course.title.length > 50
      ? course.title.substring(0, 47) + "..."
      : course.title;

  page.drawText(courseTitle, {
    x: 421 - courseTitle.length * 6,
    y: 290,
    size: 22,
    font,
    color: rgb(0.1, 0.1, 0.1),
  });

  page.drawText(`Instructor: ${course.teacher.name}`, {
    x: 340,
    y: 250,
    size: 14,
    font: regularFont,
    color: rgb(0.4, 0.4, 0.4),
  });

  page.drawText(`Final Grade: ${enrollment.progressPercent}%`, {
    x: 360,
    y: 220,
    size: 16,
    font,
    color: rgb(0, 0.5, 0),
  });

  const issueDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  page.drawText(`Date of Completion: ${issueDate}`, {
    x: 315,
    y: 190,
    size: 14,
    font: regularFont,
    color: rgb(0.4, 0.4, 0.4),
  });

  // Admin signature
  const adminSig = assets.find((a) => a.type === "ADMIN_SIGNATURE");
  if (adminSig) {
    try {
      const sigResponse = await fetch(adminSig.url);
      const sigBytes = await sigResponse.arrayBuffer();

      const sigImage = adminSig.url.includes(".png")
        ? await pdfDoc.embedPng(sigBytes)
        : await pdfDoc.embedJpg(sigBytes);

      page.drawImage(sigImage, {
        x: 100,
        y: 80,
        width: 100,
        height: 60,
      });
    } catch (error) {
      console.error("Failed to embed signature:", error);
    }
  }

  // StudyBox logo
  const studyBoxLogo = assets.find((a) => a.type === "STUDYBOX_LOGO");
  if (studyBoxLogo) {
    try {
      const logoResponse = await fetch(studyBoxLogo.url);
      const logoBytes = await logoResponse.arrayBuffer();

      const logoImage = studyBoxLogo.url.includes(".png")
        ? await pdfDoc.embedPng(logoBytes)
        : await pdfDoc.embedJpg(logoBytes);

      page.drawImage(logoImage, {
        x: 650,
        y: 80,
        width: 100,
        height: 90,
      });
    } catch (error) {
      console.error("Failed to embed logo:", error);
    }
  } else {
    page.drawText("StudyBox", {
      x: 670,
      y: 90,
      size: 18,
      font,
      color: rgb(0.2, 0.4, 0.8),
    });
  }

  // Collaborator logos
  const collabLogos = assets.filter((a) => a.type === "COLLABORATOR_LOGO");
  let logoX = 370;
  for (const logo of collabLogos.slice(0, 2)) {
    try {
      const logoResponse = await fetch(logo.url);
      const logoBytes = await logoResponse.arrayBuffer();

      const logoImage = logo.url.includes(".png")
        ? await pdfDoc.embedPng(logoBytes)
        : await pdfDoc.embedJpg(logoBytes);

      page.drawImage(logoImage, {
        x: logoX,
        y: 85,
        width: 60,
        height: 60,
      });

      logoX += 80;
    } catch (error) {
      console.error("Failed to embed collaborator logo:", error);
    }
  }

  // Signature line
  page.drawRectangle({
    x: 100,
    y: 70,
    width: 100,
    height: 1,
    color: rgb(0.5, 0.5, 0.5),
  });

  page.drawText("Authorized Signature", {
    x: 105,
    y: 55,
    size: 9,
    font: regularFont,
    color: rgb(0.5, 0.5, 0.5),
  });

  // ✅ Generate BOTH tokens
  const verificationToken = jwt.sign(
    {
      studentId,
      courseId,
      studentName: student.name,
      issuedAt: new Date().toISOString(),
    },
    process.env.NEXTAUTH_SECRET!,
    { expiresIn: "10y" }
  );

  // ✅ Generate short code (12 characters - clean for URLs)
  const shortCode = nanoid();
  const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify/${shortCode}`;

  // Short, clean URL on certificate
  page.drawText(`Verify: ${verifyUrl}`, {
    x: 50,
    y: 30,
    size: 9,
    font: regularFont,
    color: rgb(0.5, 0.5, 0.5),
  });

  page.drawText(`Certificate ID: ${shortCode}`, {
    x: 600,
    y: 30,
    size: 9,
    font: regularFont,
    color: rgb(0.5, 0.5, 0.5),
  });

  // Save PDF
  const pdfBytes = await pdfDoc.save();

  // Upload to Cloudinary
  const uploadResult = await new Promise<any>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "studybox/certificates",
          resource_type: "raw",
          public_id: `cert_${studentId}_${courseId}_${Date.now()}`,
          format: "pdf",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      )
      .end(Buffer.from(pdfBytes));
  });

  // ✅ Save certificate with BOTH tokens
  await prisma.certificate.create({
    data: {
      courseId,
      studentId,
      pdfUrl: uploadResult.secure_url,
      verificationToken, // Full JWT
      shortCode,         // Short code for URLs
      grade: enrollment.progressPercent,
    },
  });

  return uploadResult.secure_url;
}