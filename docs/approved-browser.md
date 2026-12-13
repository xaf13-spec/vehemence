# Approved page reader

Authenticated GET-only reader for exact approved public HTTPS pages. The default demonstration page is https://example.com/. Administrators may configure VEHEMENCE_APPROVED_PAGES as a comma-separated list of exact URLs they have permission to serve, subject to applicable network policies. No query strings, credentials, redirects, downloads, remote scripts, media or login forwarding. The server returns bounded text only. Private/reserved IPv4 destinations are rejected and the validated address is pinned for each request. No arbitrary URL relay. No database changes.
