# Cappadocia Guide

A small Hugo site for `www.capadocia.info.tr`.

## Work locally

Run `hugo server -D` and open the address Hugo prints (normally `http://localhost:1313`). Run `hugo --minify` to create the production site in `public/`.

## Publish with GitHub Pages

1. Create an empty GitHub repository, add it as this folder's `origin`, then push the `main` branch.
2. In the GitHub repository, open **Settings → Pages** and select **GitHub Actions** as the source.
3. The included workflow publishes every push to `main`.
4. In **Settings → Pages**, set the custom domain to `www.capadocia.info.tr`. The included `static/CNAME` file keeps the setting in the deployed artifact.
5. At the domain's DNS provider, point `www` to GitHub Pages with the CNAME value GitHub shows, then wait for DNS to update and enable HTTPS in GitHub Pages.

The root `capadocia.info.tr` needs its own DNS redirect or GitHub Pages apex-domain records if you want it to reach the same site.
