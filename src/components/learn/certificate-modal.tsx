"use client";

import React, { useRef, useState } from "react";
import {
  Award,
  Share2,
  ShieldCheck,
  Calendar,
  Printer,
  X,
  BookOpen,
} from "lucide-react";

interface CertificateModalProps {
  courseTitle: string;
  studentName: string;
  isOpen: boolean;
  onClose: () => void;
}

export function CertificateModal({
  courseTitle,
  studentName,
  isOpen,
  onClose,
}: CertificateModalProps) {
  const certRef = useRef<HTMLDivElement | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [certificateId] = useState(
    () =>
      `MIAI-${studentName.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}-${new Date().getFullYear()}`,
  );

  if (!isOpen) return null;

  const issueDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handlePrint = () => {
    window.print();
  };

  const handleCopyVerification = () => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/dashboard/courses?cert=${certificateId}`;
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-white/20 overflow-hidden flex flex-col my-auto animate-in zoom-in-95 duration-200">
        {/* Top Control Bar */}
        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7A1F2B] to-[#9E2A3B] text-white flex items-center justify-center shadow-xs">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold">Verified Certificate of Completion</h3>
              <p className="text-[11px] text-slate-400">ID: {certificateId}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={handleCopyVerification}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#7A1F2B] hover:bg-[#621822] text-white text-xs font-bold transition-all cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? "Link Copied!" : "Share Link"}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Rendering Area */}
        <div className="p-6 sm:p-10 bg-slate-100 flex items-center justify-center overflow-x-auto">
          <div
            ref={certRef}
            className="w-[780px] min-h-[520px] bg-gradient-to-br from-[#FFFDF9] via-[#FAF6EE] to-[#F5EFE0] p-10 rounded-2xl shadow-xl border-8 border-double border-[#7A1F2B]/30 relative flex flex-col justify-between text-slate-900 select-none print:shadow-none print:border-4"
          >
            {/* Header */}
            <div className="text-center pt-2">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#7A1F2B]/10 text-[#7A1F2B] text-xs font-bold uppercase tracking-widest mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Executive Academic Credential</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-slate-950">
                Certificate of Completion
              </h2>
              <p className="text-xs uppercase tracking-[0.25em] text-[#7A1F2B] font-bold mt-1">
                Premium Digital Learning Academy
              </p>
            </div>

            {/* Recipient Body */}
            <div className="text-center my-6 space-y-3">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                This verified credential is proudly conferred upon
              </p>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 tracking-tight underline decoration-[#7A1F2B]/40 decoration-wavy underline-offset-8">
                {studentName}
              </h1>
              <p className="text-xs text-slate-600 max-w-xl mx-auto pt-2 leading-relaxed">
                For successfully mastering the comprehensive curriculum, completing all required video lectures, coursework modules, and demonstrating proficiency in:
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-[#7A1F2B] tracking-tight pt-1">
                {courseTitle}
              </h3>
            </div>

            {/* Footer with Signatures & Seal */}
            <div className="pt-6 border-t border-slate-300/70 flex items-end justify-between text-xs">
              <div className="text-left space-y-1">
                <div className="flex items-center space-x-1.5 text-slate-600">
                  <Calendar className="w-3.5 h-3.5 text-[#7A1F2B]" />
                  <span className="font-medium">Issued on:</span>
                  <span className="font-semibold text-slate-900">{issueDate}</span>
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  Credential ID: {certificateId}
                </div>
              </div>

              {/* Gold/Wine Verified Seal */}
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#7A1F2B] bg-[#7A1F2B]/10 flex items-center justify-center text-[#7A1F2B] shadow-inner mb-1">
                  <Award className="w-8 h-8" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A1F2B]">
                  Official Seal
                </span>
              </div>

              <div className="text-right space-y-1">
                <div className="w-36 border-b border-slate-400 pb-1 mb-1 font-serif italic text-sm text-slate-800">
                  Academic Director
                </div>
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  Curriculum Committee
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
