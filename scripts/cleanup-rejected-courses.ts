import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function cleanupRejectedCourses() {
  const now = new Date()

  // Find courses marked for deletion
  const coursesToDelete = await prisma.course.findMany({
    where: {
      rejectedAt: {
        lte: now,
      },
    },
    include: {
      videos: true,
    },
  })

  console.log(`Found ${coursesToDelete.length} courses to delete`)

  for (const course of coursesToDelete) {
    try {
      // Delete related data first (cascade should handle this, but being explicit)
      await prisma.video.deleteMany({
        where: { courseId: course.id },
      })

      await prisma.course.delete({
        where: { id: course.id },
      })

      console.log(`Deleted course: ${course.title}`)

      // TODO: Delete from Cloudinary/Mux
      // Use cloudinary.uploader.destroy() and mux.video.assets.delete()
    } catch (error) {
      console.error(`Failed to delete course ${course.id}:`, error)
    }
  }

  console.log('Cleanup complete')
}

cleanupRejectedCourses()
  .catch(console.error)
  .finally(() => prisma.$disconnect())