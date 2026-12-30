# GENOME Security Specification

## 1. Data Invariants

1. **Strict Private Ownership**: Every `User`, `Character`, and `Activity` belongs to exactly one authenticated, email-verified user (`request.auth.uid == userId`). No cross-user read, list, create, update, or delete is permitted.
2. **PII Isolation**: `/users/{userId}` contains `email`. Only `isVerifiedOwner(userId)` can `get`, `create`, or `update` their own profile document. `list` and `delete` are denied.
3. **Referential Integrity (Master Gate)**: An `Activity` under `/users/{userId}/activities/{activityId}` cannot be created or reassigned unless its `character_id` references an existing `Character` document at `/users/{userId}/characters/{characterId}` owned by the same `userId`.
4. **Strict Schemas & Shadow Field Prevention**: Every `create` verifies exact required and allowed keys (`hasAll` + `hasOnly`). Every `update` validates the full resulting document with `isValid[Entity]()` and strictly constrains changed fields with `incoming().diff(existing()).affectedKeys().hasOnly(...)`.
5. **Immutable Fields**: `id`, `owner_id`, `email`, and `created_at` cannot be altered after creation.
6. **Temporal Integrity**: `created_at` must equal `request.time` on create; `updated_at` must equal `request.time` on create and update. `activity_date` must be a valid `timestamp`.
7. **ID Poisoning & Payload Size Guards**: All document IDs (`userId`, `characterId`, `activityId`, `owner_id`, `character_id`) must match `^[a-zA-Z0-9_-]+$` and be `<= 128` chars. All string fields enforce explicit `.size()` bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads

All 12 payloads below must return `PERMISSION_DENIED`:

1. **Cross-user User PII Read**: Authenticated as `userA`, `GET /users/userB`.
2. **User Collection Enumeration**: Authenticated as `userA`, `LIST /users`.
3. **Unverified Email Write**: Authenticated as `userA` with `email_verified: false`, `CREATE /users/userA/characters/char1`.
4. **Identity Spoofing on Character Create**: Authenticated as `userA`, `CREATE /users/userA/characters/char1` with `owner_id: "userB"`.
5. **Shadow Field Injection**: Authenticated as `userA`, `CREATE /users/userA/characters/char1` with extra field `isAdmin: true`.
6. **Oversized Character Name**: Authenticated as `userA`, `CREATE /users/userA/characters/char1` with `name` of 200 characters (`> 80`).
7. **Orphaned Activity Create**: Authenticated as `userA`, `CREATE /users/userA/activities/act1` with `character_id: "nonexistent-char"`.
8. **Cross-user Activity Create**: Authenticated as `userA`, `CREATE /users/userB/activities/act1` with `owner_id: "userA"`.
9. **Spoofed Timestamps**: Authenticated as `userA`, `CREATE /users/userA/activities/act1` with `created_at` set in the past instead of `request.time`.
10. **Immutable Field Mutation**: Authenticated as `userA`, `UPDATE /users/userA/characters/char1` altering `created_at` or `owner_id`.
11. **Value Poisoning on Activity Update**: Authenticated as `userA`, `UPDATE /users/userA/activities/act1` setting `title: 12345` or a 5,000-character `description`.
12. **Path Variable ID Poisoning**: Authenticated as `userA`, `CREATE /users/userA/characters/bad$id!with*symbols`.

## 3. Red Team Audit Summary

- **Identity Spoofing**: Blocked by matching `request.auth.uid == userId`, `incoming().owner_id == userId`, and `incoming().id == pathId` plus immutable `owner_id` / `id` checks on update.
- **Shadow Updates**: Blocked by `hasAll` + `hasOnly` in `isValidUser` / `isValidCharacter` / `isValidActivity` AND `affectedKeys().hasOnly(...)` on every update branch.
- **Email Spoofing**: Blocked by `request.auth.token.email_verified == true` and `incoming().email == request.auth.token.email` on User creation.
- **PII Blanket Read**: Blocked; `/users/{userId}` forbids `list` and limits `get` strictly to `isVerifiedOwner(userId)`.
- **Query Trust**: Blocked; both `allow list` rules explicitly verify `resource.data.owner_id == request.auth.uid` alongside `isVerifiedOwner(userId)`.
- **Value Poisoning**: Blocked; every `allow update` begins with `isValid[Entity](incoming(), ...)`.
- **Orphaned Activities**: Blocked; `Activity` create and character-reassignment update check `exists(/databases/$(database)/documents/users/$(userId)/characters/$(incoming().character_id))`.
