'use client'

import { signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import { useState } from 'react'
import {
  LayoutDashboard,
  BookOpen,
  DollarSign,
  Menu,
  X,
  LogOut,
  User,
  ChevronDown,
  Settings,
  PlusCircle,
} from 'lucide-react'

interface TeacherNavProps {
  user: {
    name: string
    email: string
    image?: string
  }
}

export default function TeacherNav({ user }: TeacherNavProps) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const links = [
    { href: '/teacher', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/teacher/courses', label: 'My Courses', icon: BookOpen },
    { href: '/teacher/earnings', label: 'Earnings', icon: DollarSign },
  ]

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Desktop Links */}
          <div className="flex items-center space-x-8">
            <Link 
              href="/teacher" 
              className="flex items-center group"
            >
              <div className="relative w-28 h-28 transition-all duration-300 group-hover:scale-105">
                <Image 
                  src="/images/logo.png" 
                  alt="StudyBox Logo" 
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              {links.map((link) => {
                const Icon = link.icon
                const isActive = pathname === link.href
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`
                      group relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
                      ${isActive
                        ? 'text-orange-600'
                        : 'text-gray-600 hover:text-orange-600'
                      }
                    `}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? 'text-orange-600' : ''}`} />
                      <span>{link.label}</span>
                    </div>
                    {isActive && (
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-0.5 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full" />
                    )}
                    {!isActive && (
                      <div className="absolute inset-0 bg-gray-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
                    )}
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Right Side - Create Course & User Menu */}
          <div className="flex items-center space-x-3">
            {/* Create Course Button (Desktop) */}
            <Link
              href="/teacher/courses/create"
              className="hidden md:flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl hover:from-orange-600 hover:to-amber-600 transition-all duration-200 shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:scale-105 font-medium text-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Course</span>
            </Link>

            {/* User Dropdown */}
            <div className="hidden md:block relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center space-x-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-all duration-200 group"
              >
                {user.image ? (
                  <Image 
                    src={user.image} 
                    alt={user.name} 
                    width={40} 
                    height={40} 
                    className="rounded-xl ring-2 ring-gray-100 group-hover:ring-orange-200 transition-all" 
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center text-white font-semibold shadow-lg shadow-orange-500/20 group-hover:shadow-orange-500/30 transition-all">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="hidden lg:flex flex-col items-start">
                  <span className="text-sm font-semibold text-gray-900">{user.name}</span>
                  <span className="text-xs text-orange-600 font-medium">Teacher</span>
                </div>
                <ChevronDown className={`hidden lg:block w-4 h-4 text-gray-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {userMenuOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <div className="flex items-center space-x-3">
                        {user.image ? (
                          <Image 
                            src={user.image} 
                            alt={user.name} 
                            width={48} 
                            height={48} 
                            className="rounded-xl" 
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center text-white font-semibold text-lg">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{user.email}</p>
                          <span className="inline-block mt-1 px-2 py-0.5 bg-orange-50 text-orange-600 text-xs font-medium rounded-full">
                            Teacher
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="py-2">
                      <Link
                        href="/teacher/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <User className="w-4 h-4" />
                        <span className="font-medium">My Profile</span>
                      </Link>
                      <Link
                        href="/teacher/settings"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                        <span className="font-medium">Settings</span>
                      </Link>
                    </div>

                    <div className="border-t border-gray-100 pt-2">
                      <button
                        onClick={() => signOut({ callbackUrl: '/auth/login' })}
                        className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span className="font-medium">Logout</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-gray-600" />
              ) : (
                <Menu className="w-6 h-6 text-gray-600" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white/95 backdrop-blur-xl animate-in slide-in-from-top duration-200">
          <div className="px-4 py-4 space-y-1">
            {/* Create Course Button (Mobile) */}
            <Link
              href="/teacher/courses/create"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl font-medium text-sm shadow-lg shadow-orange-500/30 mb-3"
            >
              <PlusCircle className="w-5 h-5" />
              <span>Create New Course</span>
            </Link>

            {/* Mobile Navigation Links */}
            {links.map((link) => {
              const Icon = link.icon
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                    ${isActive
                      ? 'bg-orange-50 text-orange-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-orange-600'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span>{link.label}</span>
                </Link>
              )
            })}
            
            {/* Mobile User Section */}
            <div className="pt-4 mt-4 border-t border-gray-200 space-y-1">
              <div className="flex items-center space-x-3 px-4 py-2 mb-3">
                {user.image ? (
                  <Image 
                    src={user.image} 
                    alt={user.name} 
                    width={48} 
                    height={48} 
                    className="rounded-xl" 
                  />
                ) : (
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center text-white font-semibold text-lg">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-gray-900">{user.name}</span>
                  <span className="text-xs text-gray-500">{user.email}</span>
                  <span className="inline-block mt-1 px-2 py-0.5 bg-orange-50 text-orange-600 text-xs font-medium rounded-full w-fit">
                    Teacher
                  </span>
                </div>
              </div>

              <Link
                href="/teacher/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-orange-600 transition-all"
              >
                <User className="w-5 h-5" />
                <span>My Profile</span>
              </Link>

              <Link
                href="/teacher/settings"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-orange-600 transition-all"
              >
                <Settings className="w-5 h-5" />
                <span>Settings</span>
              </Link>

              <button
                onClick={() => signOut({ callbackUrl: '/auth/login' })}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}