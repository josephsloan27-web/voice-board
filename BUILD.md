Offline copy = talk-board/index.html + CSP (no outside hosts), self-hosted Atkinson Hyperlegible font, icons at every size, manifest with screenshots, service worker.
Build: python3 build.py <cache-version> (script kept in thread scratch /tmp/w/build.py; logic: strip Google Fonts links, add CSP + head links + @font-face, add SW registration, update sw.js cache name and FILES).
Then push main and main:gh-pages.
