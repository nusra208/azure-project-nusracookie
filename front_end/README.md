# Nusra's Cookie 🍪

A beautiful static website for Nusra's Cookie business, built with Next.js and Tailwind CSS.

## Features

- 🍪 Beautiful cookie-themed design
- 📱 Fully responsive layout
- ⚡ Fast static site generation
- 🎨 Modern UI with Tailwind CSS
- 📄 Multiple sections: Home, Menu, About, Contact

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Building for Production

To create a static export:

```bash
npm run export
```

This will create an `out` folder with the static files ready for deployment.

## Deployment

The static files in the `out` folder can be deployed to any static hosting service like:
- Vercel
- Netlify
- GitHub Pages
- AWS S3
- Any web server

## Technologies Used

- **Next.js 14** - React framework for static site generation
- **TypeScript** - Type safety and better development experience
- **Tailwind CSS** - Utility-first CSS framework
- **React** - UI library

## Project Structure

```
Nusra/
├── pages/
│   ├── _app.tsx          # App wrapper
│   └── index.tsx         # Main page
├── styles/
│   └── globals.css       # Global styles
├── next.config.js        # Next.js configuration
├── tailwind.config.js    # Tailwind configuration
├── tsconfig.json         # TypeScript configuration
└── package.json          # Dependencies
```

Enjoy your delicious cookie website! 🍪✨