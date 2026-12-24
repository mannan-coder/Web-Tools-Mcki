const value = process.env.SITE_URL;
if (value !== 'https://mcki.site') {
  console.error('Production build requires SITE_URL=https://mcki.site. Set it in your shell or Cloudflare build environment.');
  process.exitCode = 1;
} else console.log('Production origin checks passed');
