# Security Specification: TSPL Corporate Website & Admin CMS

## 1. Data Invariants
1. **RBAC Role Integrity**: A user registering on `/users/{userId}` can only receive `role: "user"` (except the bootstrapped initial admin email with verified email). Users can never escalate their own `role` to `"editor"` or `"admin"`. Only an existing verified `"admin"` can assign or modify roles.
2. **CMS Content Governance**: Public website visitors can only read `published == true` records across `heroSlides`, `corporatePages`, `productCategories`, `products`, `milestones`, `teamMembers`, `clients`, `networkLocations`, `newsEvents`, `awards`, `downloads` (`accessLevel == "public"`), and `jobs`. Only `"admin"` or `"editor"` can create, edit, publish, or delete CMS items.
3. **Protected Downloads Gate**: Documents in `/downloads/{downloadId}` with `accessLevel == "protected"` can only be read or listed by authenticated users (`request.auth != null`) or editors/admins.
4. **PII & Private Record Isolation**:
   - `/enquiries/{enquiryId}` and `/jobApplications/{applicationId}` contain customer PII and resumes. Only `"admin"` users or the owning authenticated user (`resource.data.userId == request.auth.uid`) can read them. `"editor"` users are strictly excluded from reading, listing, updating, or deleting enquiries, applications, and user lists.
   - Public creation of `/enquiries` and `/jobApplications` forces `status` to `"new"` / `"submitted"`, `internalNotes` to `""`, `createdAt == request.time`, and `userId` to `request.auth.uid` (when authenticated) or `""` (when guest).
5. **Relational & Path Hygiene**: All document IDs match `^[a-zA-Z0-9_\-]+$`, all strings enforce strict `.size()` upper bounds, all arrays enforce `.size()` bounds and first-element type validation, and `createdAt` / `uid` fields are immutable on update.
6. **Temporal Integrity**: All `createdAt` (on create) and `updatedAt` (on create/update) fields must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Privilege Escalation on Registration**: Creating `/users/{uid}` with `{ role: "admin", ... }` as a standard user -> `PERMISSION_DENIED`.
2. **Role Escalation on Profile Update**: Updating `/users/{uid}` to `{ role: "editor" }` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Enquiry**: Creating `/enquiries/{id}` with `{ ..., isApproved: true }` -> `PERMISSION_DENIED`.
4. **Status Shortcutting on Job Application**: Creating `/jobApplications/{id}` with `{ ..., status: "hired" }` -> `PERMISSION_DENIED`.
5. **Email Spoofing Admin Bypass**: Authenticating with admin email when `email_verified == false` -> `PERMISSION_DENIED`.
6. **Editor Reading Private Enquiries**: An `"editor"` attempting `list` or `get` on `/enquiries` -> `PERMISSION_DENIED`.
7. **Unauthenticated Protected Download**: An unauthenticated user attempting `get` or `list` on a `/downloads` doc with `accessLevel == "protected"` -> `PERMISSION_DENIED`.
8. **Unauthenticated Draft Scraping**: An unauthenticated user attempting `get` on a `/products` doc with `published == false` -> `PERMISSION_DENIED`.
9. **ID Poisoning**: Writing a document with ID exceeding 128 chars or containing invalid symbols (`../admin`) -> `PERMISSION_DENIED`.
10. **Cross-User Enquiry Snooping**: Signed-in user A attempting `get` on user B's `/enquiries/{id}` -> `PERMISSION_DENIED`.
11. **Value Poisoning / Oversized String**: Updating `/products/{id}` with a 50KB `name` string -> `PERMISSION_DENIED`.
12. **Client Timestamp Forgery**: Creating a `/products/{id}` or `/enquiries/{id}` with `createdAt` set to a past client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
