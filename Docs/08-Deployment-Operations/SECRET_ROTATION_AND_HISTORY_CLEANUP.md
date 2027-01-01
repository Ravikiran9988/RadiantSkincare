# Secret Rotation and Git History Cleanup

## Treat the historical values as compromised

A previous commit included `Backend/.env`. Removing that file in a later commit does not revoke credentials or remove the old Git objects.

Before deploying:

1. Revoke the exposed Gmail app password and create a replacement.
2. Rotate the MongoDB database user password (and remove the old user if it is no longer needed).
3. Generate a new high-entropy JWT signing secret. Update every backend deployment and local secret store that still uses the old value. Existing sessions signed with the old secret should become invalid.
4. Review provider audit logs for unexpected use.
5. Never paste replacement credentials into issues, pull requests, chat, or source control.

## Purge the historical files

Do this only after rotating the credentials. Coordinate a maintenance window because rewriting Git history changes commit IDs and requires collaborators to re-clone or carefully reset their local branches.

From a fresh mirror clone:

```bash
git clone --mirror https://github.com/Ravikiran9988/RadiantSkincare.git RadiantSkincare-cleanup.git
cd RadiantSkincare-cleanup.git

git filter-repo --force \
  --path Backend/.env \
  --path model1/uploads/222.jpg \
  --invert-paths

git push --force --mirror
```

Then:

- Re-clone the rewritten repository on every workstation; do not merge old branches back into it.
- Check all branches and tags for old secrets or copies of the image.
- Ask GitHub Support to purge cached views and unreachable sensitive objects if necessary; a force push alone does not guarantee immediate removal from caches or forks.
- Review forks, release archives, Actions artifacts, deployment logs, and any copied environment files.
- Re-enable branch protections and verify required checks after the rewrite.

## Deployment verification

After rotation and history cleanup:

- Confirm `Backend/.env` is absent from the current tree and ignored.
- Confirm Render has only the newly rotated values.
- Verify the API starts, database health is green, registration rejects duplicate email addresses, OTPs expire after five minutes and stop after five failed attempts, and AI skin assessment returns a valid response.
- Do not deploy while any exposed credential remains active.
