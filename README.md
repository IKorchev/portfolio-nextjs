# Portfolio with some of my work 
## Built with Next.js, TypeScript, Tailwind CSS and shadcn/ui, hosted on [Vercel](https://vercel.com/)

</br>


### Powered by [Contentful CMS](https://contentful.com/)

### [See live - ikorchev.com](https://ikorchev.com/)

## Running locally
```bash
npm ci
cp .env.example .env.local   # then fill it in
npm run dev
```
With access to the Vercel project, `vercel env pull .env.local` can replace the copy step.

To create and seed the Contentful content types the site reads (needs `CONTENTFUL_CMA_TOKEN`):
```bash
node --env-file=.env.local scripts/contentful-setup.mjs
```
