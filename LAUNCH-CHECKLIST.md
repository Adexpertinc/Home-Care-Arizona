# Homecare Arizona – GitHub Pages launch checklist

Folder is ready to push as the repo root. Nothing has been pushed; live homecarearizona.com (WordPress) is untouched.

## Already done in this folder
- GA4 `G-PZCEGRQETV` and CallRail swap script in all 179 pages
- robots.txt open, sitemap-index.xml listed; no noindex headers (only 404 and thank-you pages carry noindex)
- 160 redirect stub pages for old WordPress URLs (meta refresh + canonical + JS)
- CNAME = homecarearizona.com, .nojekyll
- Form thank-you redirect now points to homecarearizona.com (was the preview address)

## Before switching DNS
1. Create the GitHub repo, push this folder, enable Pages (Settings > Pages), set custom domain homecarearizona.com
2. Test on the github.io address (GA4 Realtime, CallRail number swap, form to inbox + thank-you page)
3. Large files: 7 videos of 29-43 MB (about 250 MB). Fine for GitHub (100 MB per file limit), but consider compressing
4. Lower DNS TTL a day ahead

## Cutover
5. DNS: A records 185.199.108.153 / .109.153 / .110.153 / .111.153 for the apex, CNAME www -> <org>.github.io
6. Enable Enforce HTTPS once the certificate is issued
7. Check www, http and https all land on https://homecarearizona.com

## After launch
8. Search Console: confirm property still verified, submit sitemap-index.xml, inspect homepage + top pages, watch Pages report 2-4 weeks
9. Check GA4 Realtime and CallRail
10. Old WordPress leftovers not covered: /feed/, /author/, /wp-content/uploads/ image URLs, old sitemap names (page-sitemap.xml, post-sitemap.xml)
11. Update Google Business Profile, directories, social links if needed
Optional: Cloudflare (free) in front of GitHub Pages for true 301s.
