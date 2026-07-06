# Security Specification for Eggcelent

## Data Invariants
1. A user can only access their own profile.
2. An incubator state can only be read/written by its owner (UID matching path).
3. Incubation cycles and camera logs must belong to a valid incubator owned by the user.
4. Target temperature must be between 20 and 45 degrees.
5. Target humidity must be between 20 and 100 percent.
6. The component states (Boolean) and mode (Enum) must be valid.

## The Dirty Dozen Payloads

1. **Identity Spoofing**: Attempt to create an incubator for another user UID.
2. **Path Injection**: Attempt to create a document with a 2KB junk string as ID.
3. **Ghost Field**: Attempt to update incubator with `isAdmin: true`.
4. **Invalid Type**: Attempt to set `targetTemp` to "hot".
5. **Boundary Break**: Attempt to set `currentHumidity` to 150.
6. **Self-Promotion**: Attempt to set `setupComplete` to `true` on another user's profile.
7. **Orphaned Write**: Create a cycle for an incubator that doesn't exist (using a fake UID).
8. **PII Leak**: Unauthenticated user attempting to list all `users`.
9. **Update Gap**: Contributor trying to change `ownerId` during update.
10. **Terminal Bypass**: Trying to change `startDate` of a completed cycle.
11. **Resource Exhaustion**: Set `name` to a 500KB string.
12. **Anonymous Squatting**: Anonymous user trying to write to `incubators`.

## Test Runner (Simplified logic)
- `tests/firestore.rules.test.ts` will verify these rejections.
