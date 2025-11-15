// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Hash password
  const hashedPassword = await bcrypt.hash('password123', 10)

  // 1. Create Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@studybox.com' },
    update: {},
    create: {
      email: 'admin@studybox.com',
      name: 'Admin User',
      password: hashedPassword,
      role: 'ADMIN',
      verified: true,
    },
  })
  console.log('✅ Admin created:', admin.email)

  // 2. Create Teacher User (Approved)
  const teacher = await prisma.user.upsert({
    where: { email: 'teacher@studybox.com' },
    update: {},
    create: {
      email: 'teacher@studybox.com',
      name: 'John Doe',
      password: hashedPassword,
      role: 'TEACHER',
      verified: true,
      bio: 'Experienced educator with 10+ years in web development',
    },
  })
  console.log('✅ Teacher created:', teacher.email)

  // 3. Create Teacher Application (Approved)
  await prisma.teacherApplication.upsert({
    where: { userId: teacher.id },
    update: {},
    create: {
      userId: teacher.id,
      cvUrl: 'https://res.cloudinary.com/demo/sample.pdf',
      certificateUrls: ['https://res.cloudinary.com/demo/cert1.pdf'],
      status: 'APPROVED',
      reviewedAt: new Date(),
    },
  })
  console.log('✅ Teacher application approved')

  // 4. Create Student User
  const student = await prisma.user.upsert({
    where: { email: 'student@studybox.com' },
    update: {},
    create: {
      email: 'student@studybox.com',
      name: 'Jane Smith',
      password: hashedPassword,
      role: 'STUDENT',
      dateOfBirth: new Date('2000-01-15'),
      fatherName: 'Robert Smith',
    },
  })
  console.log('✅ Student created:', student.email)

  // 5. Create Sample Free Course
  const freeCourse = await prisma.course.create({
    data: {
      title: 'Introduction to Web Development',
      description: 'Learn the basics of HTML, CSS, and JavaScript in this comprehensive beginner course.',
      thumbnailUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      type: 'FREE',
      price: 0,
      durationDays: 30,
      extraWarningDays: 7,
      published: true,
      adminApproved: true,
      teacherId: teacher.id,
      certificateBackgroundUrl: 'https://res.cloudinary.com/demo/image/upload/certificate-bg.jpg',
    },
  })
  console.log('✅ Free course created:', freeCourse.title)

  // 6. Create Sample Paid Course
  const paidCourse = await prisma.course.create({
    data: {
      title: 'Advanced Next.js & TypeScript',
      description: 'Master modern web development with Next.js 14, TypeScript, and best practices.',
      thumbnailUrl: 'https://res.cloudinary.com/demo/image/upload/nextjs.jpg',
      type: 'PAID',
      price: 3.99,
      discount: 0.5, // $0.50 discount
      durationDays: 60,
      extraWarningDays: 14,
      published: true,
      adminApproved: true,
      teacherId: teacher.id,
      certificateBackgroundUrl: 'https://res.cloudinary.com/demo/image/upload/certificate-bg-2.jpg',
    },
  })
  console.log('✅ Paid course created:', paidCourse.title)

  // 7. Create Sample Videos for Free Course
  const video1 = await prisma.video.create({
    data: {
      courseId: freeCourse.id,
      title: 'Welcome & Course Overview',
      description: 'Introduction to the course structure and what you will learn',
      order: 1,
      duration: 300, // 5 minutes
      provider: 'MUX',
      muxPlaybackId: 'sample-playback-id-1',
    },
  })

  const video2 = await prisma.video.create({
    data: {
      courseId: freeCourse.id,
      title: 'HTML Basics',
      description: 'Learn the fundamentals of HTML markup',
      order: 2,
      duration: 600, // 10 minutes
      provider: 'MUX',
      muxPlaybackId: 'sample-playback-id-2',
    },
  })
  console.log('✅ Sample videos created')

  // 8. Create Sample Quiz for Video 2
  await prisma.quiz.create({
    data: {
      videoId: video2.id,
      passingScore: 70,
      questions: [
        {
          id: '1',
          text: 'What does HTML stand for?',
          choices: [
            'Hyper Text Markup Language',
            'High Tech Modern Language',
            'Home Tool Markup Language',
            'Hyperlinks and Text Markup Language',
          ],
          correctAnswer: 0,
          points: 1,
        },
        {
          id: '2',
          text: 'Which HTML tag is used for the largest heading?',
          choices: ['<heading>', '<h6>', '<h1>', '<head>'],
          correctAnswer: 2,
          points: 1,
        },
      ],
    },
  })
  console.log('✅ Sample quiz created')

  // 9. Create Certificate Assets
  await prisma.certificateAsset.create({
    data: {
      type: 'STUDYBOX_LOGO',
      url: 'https://res.cloudinary.com/demo/image/upload/studybox-logo.png',
      name: 'StudyBox Logo',
    },
  })

  await prisma.certificateAsset.create({
    data: {
      type: 'ADMIN_SIGNATURE',
      url: 'https://res.cloudinary.com/demo/image/upload/admin-signature.png',
      name: 'Admin Signature',
    },
  })
  console.log('✅ Certificate assets created')

  console.log('🎉 Seeding completed!')
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })