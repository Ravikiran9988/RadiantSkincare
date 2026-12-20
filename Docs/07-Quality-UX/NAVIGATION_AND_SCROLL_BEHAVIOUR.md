# Navigation & Scroll Behaviour

**Component:** `Frontend/src/components/ScrollManager.jsx`  
**Error recovery:** `Frontend/src/components/RouteErrorBoundary.jsx`

## Rules
- Normal navigation (`PUSH` / `REPLACE`) to a different `pathname` resets scroll to `(0, 0)`.
- Browser back/forward (`POP`) preserves native browser scroll restoration.
- Hash fragments (`#section-id`) scroll to the matching DOM element.
- Re-renders, tabs, modals, and query-param updates on the same `pathname` do **not** reset scroll.
- `scroll-padding-top: 96px` accounts for the sticky navbar height on anchor links.
- Unexpected route render errors are caught by `RouteErrorBoundary` with Reload and Return Home controls.
