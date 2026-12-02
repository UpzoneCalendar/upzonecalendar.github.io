# Security Specification — Design Content Calendar

## 1. Data Invariants

1. **Admin-Only Mutations**: Only an authenticated, email-verified administrator (`asylumrozs@gmail.com` or an explicitly registered UID in `/admins/{uid}`) may create, update, or delete `/tasks/{taskId}` documents or read/write `/metadata/{docId}`.
2. **Public View-Only Read Boundary**: Non-admin visitors (unauthenticated or non-admin signed-in users) may read `/tasks/{taskId}` documents ONLY when `resource.data.isPublic == true`. No PII (`email`, `phone`, `address`) is ever stored inside `/tasks`.
3. **Strict Schema & Bounds**: Every string field in `DesignTask` enforces exact length bounds (`title` 1–200, `date` 10 matching `YYYY-MM-DD`, `description` <= 2000, `notes` <= 2000, `postUrl` <= 500 matching empty or `http(s)://...`, `createdBy` 1–128) and strict key allowlists (`hasAll` + `hasOnly`).
4. **Immutable Ownership & Server Timestamps**: `createdBy` must equal `request.auth.uid` on create and cannot be altered on update. `createdAt` must equal `request.time` on create and is immutable on update. `updatedAt` must equal `request.time` on create and update.
5. **Anti-Privilege Escalation**: Regular users can never create, modify, list, or delete documents in `/admins/{adminUid}`. Only the email-verified bootstrapped admin (`asylumrozs@gmail.com`) can manage `/admins/{adminUid}`.
6. **Path ID Hardening**: Single-document operations (`get`, `create`, `update`, `delete`) validate path variables via `isValidId()` (`^[a-zA-Z0-9_-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)

1. **Unauthenticated Task Creation**: Anonymous visitor attempts `create` on `/tasks/task-1` with valid `DesignTask` payload.
2. **Non-Admin Authenticated Task Creation**: Signed-in verified user `other@example.com` attempts `create` on `/tasks/task-2`.
3. **Email Spoofing Attack (Unverified Email)**: User with `email == 'asylumrozs@gmail.com'` and `email_verified == false` attempts `create` on `/tasks/task-3`.
4. **Shadow Field Injection on Create**: Admin attempts `create` on `/tasks/task-4` including extra field `{ "isApproved": true }`.
5. **Shadow Field Injection on Update**: Admin attempts `update` on `/tasks/task-1` adding ghost field `{ "adminNote": "secret" }`.
6. **Non-Admin Status Toggle**: Non-admin user attempts `update` on `/tasks/task-1` changing only `status` to `'Done'`.
7. **Non-Admin Task Deletion**: Non-admin user attempts `delete` on `/tasks/task-1`.
8. **Invalid Date Format Poisoning**: Admin attempts `create` on `/tasks/task-5` with `date: "2026/12/01"` or `date: "today"`.
9. **Resource Exhaustion / Oversized Payload**: Admin attempts `create` on `/tasks/task-6` with a 5000-character `description` or invalid 200-char `taskId`.
10. **Client-Forged Timestamp**: Admin attempts `create` on `/tasks/task-7` with a hardcoded past `createdAt` instead of `request.time`.
11. **Immutable Field Tampering**: Admin attempts `update` on `/tasks/task-1` modifying `createdBy` or `createdAt`.
12. **Self-Assigned Admin Escalation**: Non-admin user attempts `create` on `/admins/{theirUid}` with `{ "role": "admin", "addedBy": theirUid, "createdAt": request.time }`.
