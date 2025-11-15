"use client";

import Link from "next/link";
import Image from "next/image";

export default function CertificateCard({ certificate }: { certificate: any }) {
  const verifyUrl = `${
    process.env.NEXT_PUBLIC_APP_URL || window.location.origin
  }/verify/${certificate.shortCode}`;
  
  const shareOnLinkedIn = () => {
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(verifyUrl)}`;
    window.open(linkedInUrl, "_blank", "width=600,height=400");
  };

  const copyVerifyLink = () => {
    navigator.clipboard.writeText(verifyUrl);
    alert("Verification link copied to clipboard!");
  };
  
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300">
      {/* Course Thumbnail Header */}
      <div className="relative h-48 bg-gradient-to-br from-primary-100 to-purple-100">
        <Image
          src={certificate.course.thumbnailUrl}
          alt={certificate.course.title}
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
        
        {/* Certificate Badge */}
        <div className="absolute top-4 right-4 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full p-3 shadow-lg">
          <svg
            className="w-8 h-8 text-white"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9 2a2 2 0 00-2 2v8a2 2 0 002 2h6a2 2 0 002-2V6.414A2 2 0 0016.414 5L14 2.586A2 2 0 0012.586 2H9z" />
            <path d="M3 8a2 2 0 012-2v10h8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
          </svg>
        </div>

        {/* Course Title Overlay */}
        <div className="absolute bottom-4 left-4 right-4">
          <h3 className="font-bold text-xl text-white mb-1 line-clamp-2 drop-shadow-lg">
            {certificate.course.title}
          </h3>
          <p className="text-sm text-white/90 drop-shadow">
            Instructor: {certificate.course.teacher.name}
          </p>
        </div>
      </div>

      {/* Certificate Details */}
      <div className="p-6">
        <div className="space-y-3 mb-6 text-sm">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-gray-600 font-medium">Grade:</span>
            <span className="font-bold text-green-600 text-lg">
              {certificate.grade}%
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-gray-600 font-medium">Issued:</span>
            <span className="font-semibold text-gray-900">
              {new Date(certificate.issuedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-gray-600 font-medium">Certificate ID:</span>
            <span className="font-mono text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {certificate.shortCode}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <a
            href={certificate.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all font-semibold shadow-lg hover:shadow-xl"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Download PDF
          </a>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={shareOnLinkedIn}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0077B5] text-white rounded-xl hover:bg-[#006399] transition-all text-sm font-semibold shadow-md hover:shadow-lg"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              Share
            </button>

            <Link
              href={`/verify/${certificate.shortCode}`}
              target="_blank"
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all text-sm font-semibold shadow-md hover:shadow-lg"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Verify
            </Link>
          </div>

          <button
            onClick={copyVerifyLink}
            className="w-full px-4 py-2.5 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-primary-300 transition-all text-sm font-semibold"
          >
            Copy Verification Link
          </button>
        </div>
      </div>
    </div>
  );
}