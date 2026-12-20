# My Shelf Specification

**Status:** Implemented on `feat/prompt-6-7-core-modules-ecosystem`  
**Route:** `/shelf` (protected deep link into `RoutineHub` `shelf` tab) & `/routines?tab=shelf`

## Capabilities
- Private personal product inventory separate from the public Product Explorer reference catalog.
- Add catalogue-linked items directly from `/products/:productId` (**Add to My Shelf**) or add custom personal items.
- Edit, archive, restore, and delete inventory entries (`GET/POST/PUT/DELETE /api/routine-hub/shelf`).
- Expiry & PAO overview (`GET /api/routine-hub/shelf/expiry-overview`) calculated strictly from user-supplied dates.
- Personal patch-test recordkeeping (`GET/POST/PUT/DELETE /api/routine-hub/patch-tests`) framed as recordkeeping, not medical clearance.

## Guardrails
- Never infers expiry dates, brands, or prices.
- Enforces `req.user.id` ownership on every endpoint.
