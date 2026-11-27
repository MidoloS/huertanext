This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Mediciones de rendimiento (Lighthouse)

`scripts/medir.mjs` corre Lighthouse 5 veces sobre una URL y reporta mediana,
mínimo y máximo de FCP, LCP, TBT, Speed Index, Performance score y
Accessibility score. Modo Navigation, dispositivo Desktop, con un perfil de
Chrome limpio en cada corrida.

```bash
npm run build
npm run start
node scripts/medir.mjs http://localhost:3000/panel
```

Opciones: `--headed` (Chrome visible) y `--corridas=N`.

Las métricas temporales son sensibles a la carga de la máquina, así que la
medición se hace con la notebook enchufada, el resto de las aplicaciones
cerradas y contra el build de producción (nunca `npm run dev`). El detalle de
las condiciones está en el encabezado del script.
