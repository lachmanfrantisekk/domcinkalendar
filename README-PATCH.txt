DOMII'S CHRISTMAS – ADMIN API PATCH v3.5

This is a SURGICAL PATCH for the currently deployed repository.
It contains only two replacement files:

1) admin/admin.js
   - Removes X-GitHub-Api-Version from browser requests. GitHub's published CORS preflight allow-list does not include that custom header, so it can cause the browser to stop with Failed to fetch.
   - Uses fetch cache: no-store for GitHub API requests to avoid stale SHA reads.

2) service-worker.js
   - Bumps the cache name to domii-christmas-v3-5.
   - Retains network-first handling for content-data.json and the existing app assets, so the browser installs the updated admin script.

INSTALL:
- In GitHub Desktop choose Repository > Show in Explorer.
- Copy ONLY the admin folder's admin.js into the existing admin folder, replacing the old admin.js.
- Copy service-worker.js into the repository root, replacing the old one.
- Do not copy README-PATCH.txt into the repository unless you want it there.
- Do not delete .git, content-data.json, calendar-data.js, CNAME, or any other existing files.
- Commit: Fix admin GitHub API CORS and refresh service worker
- Push origin and wait for Pages deployment.
- In Edge open the site, press Ctrl+Shift+R, then open /admin/ and reconnect the token.

IMPORTANT:
- This patch intentionally does not include a second copy of the full app. It avoids overwriting content-data.json and other files that may have changed through the admin editor.
- Do not paste the GitHub token into any repository file or commit.
