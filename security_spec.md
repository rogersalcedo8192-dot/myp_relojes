# M&P Haute Horlogerie - Firebase Security Specification

## Data Invariants

1. **Owner Integrity Constraint**: A profile (`/profiles/{userId}`) can only be read or written if the requester isauthenticated and their UID matches the `{userId}` node.
2. **Sub-resource Attachment**: Any session log (`/profiles/{userId}/sessions/{sessionId}`) or alarm (`/profiles/{userId}/alarms/{alarmId}`) can only be modified if the parent user matches the authenticated user's UID (Zero-Trust Master Gate).
3. **Immutability of Genesis Values**: Fields like `createdAt` and user `email` cannot be modified after initial creation.
4. **Time Sync Anchoring**: Update dates must match server-time synchronously (`request.time`).
5. **No Spoofing**: Users cannot self-escalate or change key credentials of other individuals.

---

## The "Dirty Dozen" Vulnerability Payloads (PERMISSION_DENIED expected)

1. **Self-Registration Identity Spoofing**: Creating a profile node for UID `other_user_id` when authenticated as `my_uid`.
2. **PII Privacy Breach**: Anonymous read attempt on another user's private email.
3. **Ghost Profile Injection**: Attempting to create a profile containing unrecognized fields that can manipulate administrative flags.
4. **Altering Creation History**: Authenticated user trying to update their `createdAt` timestamp to lock or shift billing.
5. **Session Hijacking**: Attempting to post a Pomodoro session log under another user's UID path.
6. **Relational Sync Poisoning**: Attempting to post an alarm with a negative size or excessive text length (over 100 characters).
7. **Cross-Tenant Alarm Deletion**: Authenticated user trying to delete an alarm from another user's subcollection.
8. **Malicious Email Updation**: Attempting to rewrite the profile email field to someone else's email.
9. **Fake Timestamps**: Creating a session log with a client-forged timestamp dated in the year 2030 instead of `request.time`.
10. **Admin Room Forgery**: Creating an entry inside a hypothetical admin group without being recognized by the secure database.
11. **Boundary Abuse**: Trying to write a list or array of favorites containing over 50 options (size limit injection).
12. **Malicious UUID Poisoning**: Trying to write string IDs with unapproved characters like SQL injection or extremely long strings.
