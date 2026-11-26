# MANATECH LearnAI — Firestore Security Specification

## 1. Data Invariants
1. A private `users/{userId}` document containing `email` (PII) can only be read or listed by its owner (`request.auth.uid == userId`) or a verified admin.
2. Users cannot self-assign `instructor` or `admin` roles during profile creation or update (`role` must remain `'student'` on self-create and immutable on self-update unless performed by an admin).
3. An `enrollments/{enrollmentId}` document can only be created, read, or updated by its `userId` owner (or read by verified admins/instructors via owner/admin rules without blanket reads).
4. A `submissions/{submissionId}` document with terminal `status == 'graded'` cannot be modified by the learner; only an instructor or admin can grade or return submissions.
5. A `discussions/{postId}/replies/{replyId}` document cannot exist without an existing parent `/discussions/{postId}` document (Master Gate relational check).
6. All timestamps (`createdAt`, `updatedAt`, `enrolledAt`, `completedAt`, `submittedAt`, `issuedAt`) must equal `request.time`.
7. All document IDs must satisfy `^[a-zA-Z0-9_-]+$` and length `<= 256` (or `<= 128`).
8. All `allow list` rules evaluate `resource.data` directly without invoking `get()` or `exists()`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Role Escalation on Registration**: Creating `/users/attacker1` with `{ uid: 'attacker1', role: 'admin', ... }` -> MUST fail with `PERMISSION_DENIED`.
2. **Role Escalation on Update**: Updating `/users/student1` to `{ role: 'instructor' }` as `student1` -> MUST fail with `PERMISSION_DENIED`.
3. **Ghost Field Shadow Write**: Creating `/enrollments/student1_excel` with extra field `{ isFreeBypass: true }` -> MUST fail with `PERMISSION_DENIED`.
4. **PII Snooping (`get`)**: User `student2` reading `/users/student1` -> MUST fail with `PERMISSION_DENIED`.
5. **PII Snooping (`list`)**: User `student2` listing `/users` without `where('uid', '==', 'student2')` -> MUST fail with `PERMISSION_DENIED`.
6. **Spoofed Authorship**: User `student2` creating `/discussions/post1` with `authorId: 'student1'` -> MUST fail with `PERMISSION_DENIED`.
7. **ID Poisoning**: Creating `/courses/` + 300-char ID or invalid characters `../admin` -> MUST fail with `PERMISSION_DENIED`.
8. **Client Timestamp Forgery**: Creating `/certificates/cert1` with `issuedAt` set to a backdated client timestamp instead of `request.time` -> MUST fail with `PERMISSION_DENIED`.
9. **Terminal State Tampering**: Student updating `/submissions/sub1` where existing `status == 'graded'` to `{ grade: 100 }` -> MUST fail with `PERMISSION_DENIED`.
10. **Orphaned Subcollection Write**: Creating `/discussions/nonexistent_post/replies/r1` -> MUST fail with `PERMISSION_DENIED`.
11. **Unverified Email Admin Spoof**: Token with `email: 'manassehlorlor@gmail.com'` and `email_verified: false` attempting admin write -> MUST fail with `PERMISSION_DENIED`.
12. **Oversized Array / String Exhaustion**: Updating `/enrollments/e1` with `completedLessons` exceeding 200 items or `content` > 8000 chars -> MUST fail with `PERMISSION_DENIED`.
