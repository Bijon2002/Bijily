# Deploying Bijily to Cloudflare Pages

## Cloudflare Pages Settings
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Production branch:** `main`
- **Environment variables:** None required

## Steps for the Owner
1. Push your local `main` branch to GitHub (`https://github.com/Bijon2002/Bijily.git`).
2. Log in to the Cloudflare Dashboard and go to **Workers & Pages > Create > Pages > Connect to Git**.
3. Select the `Bijily` repository.
4. Set the build command to `npm run build` and output directory to `dist`.
5. Click **Save and Deploy**.
6. Add your custom domain in **Custom domains** and verify HTTPS is active.
7. Run the post-launch SEO checklist in `docs/seo.md`.

## Manual Device Test Checklist
- [ ] Desktop Chrome
- [ ] Desktop Firefox
- [ ] Desktop Safari
- [ ] Android Chrome
- [ ] iPhone Safari
- [ ] Low-end Android phone
