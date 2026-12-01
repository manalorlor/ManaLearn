import React, { useState } from 'react';
import { Award, CheckCircle2, Printer, Search } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { CertificateRecord } from '../types/lms';
import { BrandLogo } from './BrandLogo';

export const CertificatesView: React.FC = () => {
  const {
    certificates,
    enrollments,
    courses,
    issueCertificate,
    verifyCertificateById,
    firebaseUser,
    showToast,
  } = useLms();

  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(null);
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<CertificateRecord | 'not-found' | null>(null);
  const [verifying, setVerifying] = useState(false);

  const eligibleUnclaimed = enrollments
    .filter((e) => e.progressPercent === 100 && !certificates.some((c) => c.courseId === e.courseId))
    .map((e) => courses.find((c) => c.id === e.courseId))
    .filter(Boolean);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyInput.trim()) {
      showToast('error', 'Missing Certificate ID', 'Enter a Certificate ID to verify.');
      return;
    }
    setVerifying(true);
    setVerifyResult(null);
    try {
      const found = await verifyCertificateById(verifyInput);
      setVerifyResult(found || 'not-found');
    } catch {
      setVerifyResult('not-found');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Certificates & Verification
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Download verified ManaLearn completion certificates (powered by MANATECH) or verify any Certificate ID.
        </p>
      </div>

      {/* Claim Eligible Certificates */}
      {eligibleUnclaimed.length > 0 && (
        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 rounded-xl p-5 space-y-3">
          <div className="font-display font-bold text-sm text-emerald-800 dark:text-emerald-200">
            Ready to Claim ({eligibleUnclaimed.length})
          </div>
          <div className="flex flex-wrap gap-3">
            {eligibleUnclaimed.map((course) => (
              <button
                key={course!.id}
                onClick={async () => {
                  try {
                    const cert = await issueCertificate(course!.id, course!.title, course!.instructorName);
                    if (cert) setSelectedCert(cert);
                  } catch {
                    // error toast handled in LmsContext
                  }
                }}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg"
              >
                Claim Certificate: {course!.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Earned Certificates */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold">My Earned Certificates</h2>
        {certificates.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
            <Award className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {firebaseUser
                ? 'Complete 100% of lessons in any enrolled course to unlock your verifiable certificate.'
                : 'Sign in and complete a course to earn and download your official certificate.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {certificates.map((cert) => (
              <div
                key={cert.certificateId}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-mono text-blue-700 dark:text-blue-400 mb-1">
                    ID: {cert.certificateId}
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {cert.courseTitle}
                  </h3>
                  <div className="text-xs text-slate-500 mt-1">
                    Awarded to {cert.learnerName} · Instructor: {cert.instructorName} · {cert.issuedAtLabel}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedCert(cert)}
                    className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg"
                  >
                    Preview & Print PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Printable Certificate Preview */}
      {selectedCert && (
        <div className="bg-white text-slate-900 border-2 border-blue-900 rounded-2xl p-8 sm:p-12 space-y-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <BrandLogo />
            <button
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg"
            >
              <Printer className="w-4 h-4" />
              <span>Save / Print as PDF</span>
            </button>
          </div>

          <div className="text-center space-y-3 py-4">
            <div className="text-xs font-semibold tracking-widest uppercase text-blue-700">
              Certificate of Completion
            </div>
            <p className="text-sm text-slate-600">This certifies that</p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              {selectedCert.learnerName}
            </h2>
            <p className="text-sm text-slate-600">has successfully completed all requirements for</p>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-blue-800">
              {selectedCert.courseTitle}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200 text-xs text-slate-600">
            <div>
              <div className="font-semibold text-slate-900">{selectedCert.instructorName}</div>
              <div>Lead Course Instructor</div>
            </div>
            <div className="sm:text-center">
              <div className="font-semibold text-slate-900">{selectedCert.issuedAtLabel}</div>
              <div>Completion Date</div>
            </div>
            <div className="sm:text-right font-mono">
              <div className="font-semibold text-slate-900">{selectedCert.certificateId}</div>
              <div>Verified Certificate ID</div>
            </div>
          </div>
        </div>
      )}

      {/* Public Certificate Verification */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">Verify a Certificate ID</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Enter any ManaLearn Certificate ID (for example, <code className="font-mono text-xs">MANA-2026-...</code>) to verify authenticity directly from Firestore.
        </p>

        <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-3 max-w-xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={verifyInput}
              onChange={(e) => setVerifyInput(e.target.value)}
              placeholder="Enter Certificate ID..."
              className="w-full pl-9 pr-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
          <button
            type="submit"
            disabled={verifying}
            className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg"
          >
            {verifying ? 'Checking...' : 'Verify'}
          </button>
        </form>

        {verifyResult === 'not-found' && (
          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-800 dark:text-amber-200">
            No certificate record found matching that ID.
          </div>
        )}

        {verifyResult && verifyResult !== 'not-found' && (
          <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-sm space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
              <span>Valid ManaLearn Certificate · powered by MANATECH</span>
            </div>
            <div>Learner: <strong>{verifyResult.learnerName}</strong></div>
            <div>Course: <strong>{verifyResult.courseTitle}</strong></div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              Issued {verifyResult.issuedAtLabel} · Instructor: {verifyResult.instructorName}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
