import { Role } from '@prisma/client'
import 'next-auth'

declare module 'next-auth' {
  interface User {
    role: Role
    verified: boolean
  }

  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: Role
      verified: boolean
      image?: string
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: Role
    id: string
    verified: boolean
  }
}