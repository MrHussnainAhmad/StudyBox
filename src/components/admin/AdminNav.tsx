'use client'

import { signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import { useState, useRef, useEffect } from 'react'
import {
  LayoutDashboard,
  GraduationCap,
  BookCheck,
  BarChart3,
  Award,
  UserPlus,
  Menu,
  X,
  LogOut,
  ChevronDown,
  FileCheck,
  DollarSign,
  Trash2,
} from 'lucide-react'

interface AdminNavProps {
  user: {
    name: string
    email: string
  }
}

export default function AdminNav({ user }: AdminNavProps) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [teachersDropdownOpen, setTeachersDropdownOpen] = useState(false)
  const [coursesDropdownOpen, setCoursesDropdownOpen] = useState(false)

  const teachersRef = useRef<HTMLDivElement>(null)
  const coursesRef = useRef<HTMLDivElement>(null)

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (teachersRef.current && !teachersRef.current.contains(event.target as Node)) {
        setTeachersDropdownOpen(false)
      }
      if (coursesRef.current && !coursesRef.current.contains(event.target as Node)) {
        setCoursesDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const simpleLinks = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/admin/certificates', label: 'Certificates', icon: Award },
    { href: '/admin/create-admin', label: 'Create Admin', icon: UserPlus },
  ]

  const teachersLinks = [
    { href: '/admin/teachers', label: 'Applications', icon: FileCheck },
    { href: '/admin/payouts', label: 'Payouts', icon: DollarSign },
  ]

  const coursesLinks = [
    { href: '/admin/courses', label: 'Approvals', icon: BookCheck },
    { href: '/admin/courses/deletion-requests', label: 'Deletions', icon: Trash2 },
  ]

  const isTeachersActive = teachersLinks.some(link => pathname === link.href)
  const isCoursesActive = coursesLinks.some(link => pathname === link.href)

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Desktop Links */}
          <div className="flex items-center space-x-8">
            <Link 
              href="/admin" 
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
            <div className="hidden lg:flex items-center space-x-1">
              {/* Simple Links */}
              {simpleLinks.map((link) => {
                const Icon = link.icon
                const isActive = pathname === link.href
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`
                      group relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
                      ${isActive
                        ? 'text-primary-600'
                        : 'text-gray-600 hover:text-primary-600'
                      }
                    `}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? 'text-primary-600' : ''}`} />
                      <span>{link.label}</span>
                    </div>
                    {isActive && (
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-0.5 bg-gradient-to-r from-primary-600 to-primary-700 rounded-full" />
                    )}
                    {!isActive && (
                      <div className="absolute inset-0 bg-gray-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
                    )}
                  </Link>
                )
              })}

              {/* Teachers Dropdown */}
              <div className="relative" ref={teachersRef}>
                <button
                  onClick={() => setTeachersDropdownOpen(!teachersDropdownOpen)}
                  className={`
                    group relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex items-center space-x-2
                    ${isTeachersActive
                      ? 'text-primary-600'
                      : 'text-gray-600 hover:text-primary-600'
                    }
                  `}
                >
                  <GraduationCap className={`w-4 h-4 transition-transform group-hover:scale-110 ${isTeachersActive ? 'text-primary-600' : ''}`} />
                  <span>Teachers</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${teachersDropdownOpen ? 'rotate-180' : ''}`} />
                  {isTeachersActive && (
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-0.5 bg-gradient-to-r from-primary-600 to-primary-700 rounded-full" />
                  )}
                  {!isTeachersActive && (
                    <div className="absolute inset-0 bg-gray-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
                  )}
                </button>

                {teachersDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    {teachersLinks.map((link) => {
                      const Icon = link.icon
                      const isActive = pathname === link.href
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setTeachersDropdownOpen(false)}
                          className={`flex items-center space-x-3 px-4 py-2.5 text-sm transition-colors ${
                            isActive
                              ? 'bg-primary-50 text-primary-600'
                              : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="font-medium">{link.label}</span>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Courses Dropdown */}
              <div className="relative" ref={coursesRef}>
                <button
                  onClick={() => setCoursesDropdownOpen(!coursesDropdownOpen)}
                  className={`
                    group relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex items-center space-x-2
                    ${isCoursesActive
                      ? 'text-primary-600'
                      : 'text-gray-600 hover:text-primary-600'
                    }
                  `}
                >
                  <BookCheck className={`w-4 h-4 transition-transform group-hover:scale-110 ${isCoursesActive ? 'text-primary-600' : ''}`} />
                  <span>Courses</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${coursesDropdownOpen ? 'rotate-180' : ''}`} />
                  {isCoursesActive && (
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-0.5 bg-gradient-to-r from-primary-600 to-primary-700 rounded-full" />
                  )}
                  {!isCoursesActive && (
                    <div className="absolute inset-0 bg-gray-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
                  )}
                </button>

                {coursesDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    {coursesLinks.map((link) => {
                      const Icon = link.icon
                      const isActive = pathname === link.href
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setCoursesDropdownOpen(false)}
                          className={`flex items-center space-x-3 px-4 py-2.5 text-sm transition-colors ${
                            isActive
                              ? 'bg-primary-50 text-primary-600'
                              : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="font-medium">{link.label}</span>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* User Menu & Mobile Toggle */}
          <div className="flex items-center space-x-4">
            {/* User Dropdown */}
            <div className="hidden md:block relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center space-x-3 px-4 py-2 rounded-xl hover:bg-gray-50 transition-all duration-200 group"
              >
                <div className="flex flex-col items-end">
                  <span className="text-sm font-semibold text-gray-900">{user.name}</span>
                  <span className="text-xs text-gray-500">{user.email}</span>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center text-white font-semibold shadow-lg shadow-primary-600/20">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {userMenuOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{user.email}</p>
                    </div>
                    <button
                      onClick={() => signOut({ callbackUrl: '/auth/login' })}
                      className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="font-medium">Logout</span>
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors"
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
        <div className="lg:hidden border-t border-gray-200 bg-white/95 backdrop-blur-xl animate-in slide-in-from-top duration-200">
          <div className="px-4 py-4 space-y-1">
            {/* Simple Links */}
            {simpleLinks.map((link) => {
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
                      ? 'bg-primary-50 text-primary-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-primary-600'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span>{link.label}</span>
                </Link>
              )
            })}

            {/* Teachers Section */}
            <div className="pt-2">
              <div className="flex items-center space-x-2 px-4 py-2 text-xs font-bold text-gray-500 uppercase">
                <GraduationCap className="w-4 h-4" />
                <span>Teachers</span>
              </div>
              {teachersLinks.map((link) => {
                const Icon = link.icon
                const isActive = pathname === link.href
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`
                      flex items-center space-x-3 px-8 py-3 rounded-xl text-sm font-medium transition-all
                      ${isActive
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-primary-600'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{link.label}</span>
                  </Link>
                )
              })}
            </div>

            {/* Courses Section */}
            <div className="pt-2">
              <div className="flex items-center space-x-2 px-4 py-2 text-xs font-bold text-gray-500 uppercase">
                <BookCheck className="w-4 h-4" />
                <span>Courses</span>
              </div>
              {coursesLinks.map((link) => {
                const Icon = link.icon
                const isActive = pathname === link.href
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`
                      flex items-center space-x-3 px-8 py-3 rounded-xl text-sm font-medium transition-all
                      ${isActive
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-primary-600'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{link.label}</span>
                  </Link>
                )
              })}
            </div>
            
            {/* Mobile User Info & Logout */}
            <div className="pt-4 mt-4 border-t border-gray-200">
              <div className="flex items-center space-x-3 px-4 py-2 mb-2">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center text-white font-semibold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-gray-900">{user.name}</span>
                  <span className="text-xs text-gray-500">{user.email}</span>
                </div>
              </div>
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