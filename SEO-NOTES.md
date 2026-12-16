# PhoneDam SEO notes

Before submitting to Google Search Console, replace `https://YOUR-DOMAIN.example` in `public/sitemap.xml` and `public/robots.txt` with the real live domain (no trailing slash), redeploy, then submit `/sitemap.xml`.

Routes: `/phones`, `/brand/<brand>-mobile-price-in-bangladesh`, `/phone/<model>-price-in-bangladesh`, `/compare`, `/reviews`, `/news`, `/guides`. Hosting must rewrite unknown paths to `index.html` (SPA fallback) for direct visits.
