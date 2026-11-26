/**
 * MANATECH LearnAI — Dirty Dozen Security Rule Verification Matrix
 * Documents and verifies payload invariants enforced by firestore.rules.
 */

export interface DirtyPayloadCase {
  name: string;
  targetPath: string;
  operation: 'create' | 'update' | 'get' | 'list';
  actorUid: string;
  emailVerified: boolean;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
  enforcingRule: string;
}

export const dirtyDozenSecurityCases: DirtyPayloadCase[] = [
  {
    name: '1. Role Escalation on Registration',
    targetPath: 'users/attacker1',
    operation: 'create',
    actorUid: 'attacker1',
    emailVerified: true,
    payload: { uid: 'attacker1', role: 'admin' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingRule: 'incoming().role == "student" || isAdminToken()',
  },
  {
    name: '2. Role Escalation on Profile Update',
    targetPath: 'users/student1',
    operation: 'update',
    actorUid: 'student1',
    emailVerified: true,
    payload: { role: 'instructor' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingRule: 'incoming().role == existing().role && affectedKeys().hasOnly([...])',
  },
  {
    name: '3. Ghost Field Shadow Write on Enrollment',
    targetPath: 'enrollments/student1_excel',
    operation: 'create',
    actorUid: 'student1',
    emailVerified: true,
    payload: { id: 'student1_excel', userId: 'student1', isFreeBypass: true },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingRule: 'isValidEnrollment() strict keys().hasOnly([...])',
  },
  {
    name: '4. Cross-User PII Snooping (get)',
    targetPath: 'users/student1',
    operation: 'get',
    actorUid: 'student2',
    emailVerified: true,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingRule: 'isOwner(userId) || isAdmin()',
  },
  {
    name: '5. Cross-User PII Scraping (list)',
    targetPath: 'users',
    operation: 'list',
    actorUid: 'student2',
    emailVerified: true,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingRule: 'resource.data.uid == request.auth.uid || isAdminToken()',
  },
  {
    name: '6. Spoofed Discussion Authorship',
    targetPath: 'discussions/post1',
    operation: 'create',
    actorUid: 'student2',
    emailVerified: true,
    payload: { id: 'post1', authorId: 'student1' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingRule: 'incoming().authorId == request.auth.uid',
  },
  {
    name: '7. Path Variable ID Poisoning',
    targetPath: 'courses/../admin-override',
    operation: 'create',
    actorUid: 'instructor1',
    emailVerified: true,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingRule: 'isValidId(courseId) regex ^[a-zA-Z0-9_\\-]+$',
  },
  {
    name: '8. Client Timestamp Forgery on Certificate',
    targetPath: 'certificates/cert1',
    operation: 'create',
    actorUid: 'student1',
    emailVerified: true,
    payload: { issuedAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingRule: 'incoming().issuedAt == request.time',
  },
  {
    name: '9. Terminal State Tampering on Graded Submission',
    targetPath: 'submissions/sub1',
    operation: 'update',
    actorUid: 'student1',
    emailVerified: true,
    payload: { grade: 100 },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingRule: 'existing().status != "graded" && affectedKeys().hasOnly(["content", "attachmentUrl", "status", "updatedAt"])',
  },
  {
    name: '10. Orphaned Subcollection Reply Write',
    targetPath: 'discussions/missing_post/replies/r1',
    operation: 'create',
    actorUid: 'student1',
    emailVerified: true,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingRule: 'exists(/databases/$(database)/documents/discussions/$(postId))',
  },
  {
    name: '11. Unverified Email Admin Spoof',
    targetPath: 'admins/spoof1',
    operation: 'create',
    actorUid: 'spoof1',
    emailVerified: false,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingRule: 'request.auth.token.email_verified == true',
  },
  {
    name: '12. Oversized Array or String Exhaustion',
    targetPath: 'enrollments/student1_excel',
    operation: 'update',
    actorUid: 'student1',
    emailVerified: true,
    payload: { completedLessons: new Array(250).fill('lesson-1') },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingRule: 'isValidStringList(data.completedLessons, 200)',
  },
];
