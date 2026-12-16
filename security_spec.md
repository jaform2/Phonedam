# PhoneDam BD Firestore Security Specification

## 1. Data Invariants
1. **Default-Deny Catch-All**: All Firestore paths are denied by default unless explicitly permitted by a specific match rule.
2. **Verified Admin Writes Only**: Public visitors can read `/phones/{phoneId}` (which stores strictly public product catalog fields with zero PII). Only authenticated, email-verified admins (`request.auth.token.email_verified == true` AND either bootstrapped super-admin `jafarislam329@gmail.com` or an existing record in `/admins/{uid}`) may create, update, or delete `/phones/{phoneId}` or read `/importLogs`.
3. **Strict PII & Role Isolation**: `/admins/{userId}` and `/importLogs/{logId}` are strictly restricted. Unauthenticated or non-admin users cannot list `/admins`, create admin records for themselves (preventing self-escalation), or read import audit logs.
4. **Validation Blueprints & Path Hardening**: All document IDs (`phoneId`, `userId`, `logId`) must match `^[a-zA-Z0-9_\-]+$` with `.size() <= 128`. Every string field enforces `.size()` upper bounds and bounded arrays (`variants.size() <= 40`, `colors.size() <= 20`, `gallery.size() <= 24`, `pros.size() <= 15`, `cons.size() <= 15`).
5. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on creation and remain immutable on updates; `updatedAt` must equal `request.time` on both creation and update. `performedByUid` on `/importLogs` must strictly match `request.auth.uid`.

## 2. Adversarial Test Matrix ("Dirty Dozen" Rejected Payloads)
1. **Unauthenticated Phone Create**: Anonymous request creates `/phones/test-phone` -> `PERMISSION_DENIED`.
2. **Non-Admin Signed-In Phone Update**: Verified non-admin Google account updates price on `/phones/samsung-galaxy-s25-ultra` -> `PERMISSION_DENIED`.
3. **Unverified Email Spoof Attack**: Token has admin email but `email_verified: false` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Phone**: Admin writes extra undeclared key `secretInternalNote: "leak"` -> `PERMISSION_DENIED` (`keys().hasOnly(...)`).
5. **ID Poisoning Attack**: Phone document ID exceeds 128 characters or contains invalid characters (`../etc`) -> `PERMISSION_DENIED` (`isValidId`).
6. **Client Timestamp Forgery**: Admin submits backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
7. **Immutable `createdAt` Tampering**: Admin modifies `createdAt` during phone update -> `PERMISSION_DENIED`.
8. **Self-Assigned Admin Escalation**: Non-admin user writes `/admins/$(request.auth.uid)` with `role: "super_admin"` -> `PERMISSION_DENIED`.
9. **Public Admin List Scraping**: Unauthenticated or non-admin client lists `/admins` -> `PERMISSION_DENIED`.
10. **Unbounded Array Exhaustion**: Admin attempts to push 100 variants (`variants.size() > 40`) -> `PERMISSION_DENIED`.
11. **Audit Log Spoofing**: Admin writes `/importLogs/log-1` with `performedByUid: "other-uid"` -> `PERMISSION_DENIED`.
12. **Audit Log Mutation**: Admin attempts to update or delete `/importLogs/log-1` -> `PERMISSION_DENIED`.
