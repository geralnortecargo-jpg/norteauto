# Security Specification — A Casa das Retomas

## 1. Data Invariants & Relationship Mapping

- **Master Source of Truth for Authorization**:
  - Verified dealership administrator (`isAdmin()`): authenticated user with `request.auth.token.email_verified == true` AND either:
    1. Bootstrapped owner email (`request.auth.token.email == 'ivoecmendes@gmail.com'`), OR
    2. An existing admin record at `/admins/$(request.auth.uid)` with `role == 'admin'`.
- **Vehicles (`/vehicles/{vehicleId}`)**:
  - Public catalog items containing zero PII. Publicly readable (`get` and `list`).
  - Only `isAdmin()` can `create`, `update`, or `delete`.
  - Every `vehicleId` must pass `isValidId(vehicleId)` on single-doc operations.
  - `createdBy` must equal `request.auth.uid` on `create` and is immutable on `update`.
  - `createdAt` must equal `request.time` on `create` and is immutable on `update`.
  - `updatedAt` must equal `request.time` on both `create` and `update`.
  - Strict field allowlist (`hasAll` + `hasOnly`) and volumetric boundaries on every string and number.
- **Inquiries (`/inquiries/{inquiryId}`)**:
  - Contains customer PII (`name`, `phone`, `email`).
  - Strictly isolated: ONLY `isAdmin()` can `get`, `list`, `update`, or `delete`. Public users and non-admin authenticated users cannot read any inquiry.
  - Lead creation (`create`): Validated strictly via `isValidInquiryCreate(incoming())` requiring initial `status == 'Novo'`, server timestamps `createdAt == request.time && updatedAt == request.time`, valid `inquiryId`, and strict length caps on all fields to prevent abuse/DoW.
  - Updates by `isAdmin()` only allow modifying `status` and `updatedAt` (with `updatedAt == request.time`), preserving customer-submitted fields (`name`, `phone`, `email`, `message`, `createdAt`) immutably.
- **Storefront Settings (`/settings/{settingId}`)**:
  - Only `settingId == 'storefront'` is allowed. Publicly readable (`get`) for catalog initialization check (contains no PII). Writable only by `isAdmin()`.
- **Admins (`/admins/{adminId}`)**:
  - Strictly isolated to `isAdmin()` for all operations. Prevents self-assigned privilege escalation.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Non-Admin Vehicle Creation**: Regular authenticated user attempts to create `/vehicles/car_1`. Must be `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoofing**: User with `email: 'ivoecmendes@gmail.com'` and `email_verified: false` attempts to create `/vehicles/car_1`. Must be `PERMISSION_DENIED`.
3. **Shadow Field Injection on Vehicle Create**: Admin attempts to create a vehicle with extra ghost key `isVerified: true`. Must be `PERMISSION_DENIED`.
4. **Vehicle ID Poisoning**: Admin attempts to create `/vehicles/../../../bad$id` or 200-char ID. Must be `PERMISSION_DENIED`.
5. **Vehicle Value Poisoning (Oversized Description / Negative Price)**: Admin sends `price: -500` or 3000-char `description`. Must be `PERMISSION_DENIED`.
6. **Immutable Field Tampering (`createdAt` / `createdBy`)**: Admin updates a vehicle while changing `createdBy` or `createdAt`. Must be `PERMISSION_DENIED`.
7. **Client Timestamp Forgery**: Admin creates a vehicle with backdated `createdAt` instead of `serverTimestamp()`. Must be `PERMISSION_DENIED`.
8. **PII Leak via Inquiry Get**: Authenticated non-admin user attempts `get` on `/inquiries/inq_1`. Must be `PERMISSION_DENIED`.
9. **PII Leak via Inquiry List**: Authenticated non-admin user attempts `list` on `/inquiries`. Must be `PERMISSION_DENIED`.
10. **Inquiry State Shortcutting on Create**: Caller creates `/inquiries/inq_2` with `status: 'Fechado'` instead of `'Novo'`. Must be `PERMISSION_DENIED`.
11. **Self-Assigned Admin Escalation**: Non-admin user attempts to create `/admins/{theirUid}` with `role: 'admin'`. Must be `PERMISSION_DENIED`.
12. **Shadow Update on Inquiry**: Admin updates `/inquiries/inq_1` attempting to alter customer `phone` or inject `ghostField: true`. Must be `PERMISSION_DENIED`.
