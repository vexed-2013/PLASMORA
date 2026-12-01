# PLASMORA

**Molecular Analysis Platform**

PLASMORA is a web-based plasmid analysis project designed to make DNA sequence interpretation and restriction analysis clearer and more accessible.

## Features

- Plasmid overview and visualisation
- Restriction enzyme recognition and cleavage analysis
- DNA sequence inspection
- GenBank file support
- Gel simulation and fragment analysis
- Interactive scientific visualisations

The project is actively under development.

## Technology

- React
- TypeScript
- Vite
- Tailwind CSS
- Three.js
- React Three Fiber
- Motion

## Getting started

### Requirements

- Node.js
- npm

### Installation

```bash
git clone https://github.com/YOUR-GITHUB-USERNAME/PLASMORA.git
cd PLASMORA
npm install
```

### Development server

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Tests

```bash
npm test
```

## Project structure

```text
src/
  assets/       Application images and assets
  components/   Reusable interface and visualisation components
  context/      Application state and analysis context
  hooks/        Reusable React hooks
  layouts/      Application layouts
  lib/          Sequence, restriction and gel analysis logic
  pages/        Application pages
docs/           Design documentation
fixtures/       Test data and reference files
public/         Static assets
```

Some folders may evolve as development continues.

## Deployment

PLASMORA is a Vite application and can be deployed using Netlify or another static hosting provider.

Typical Netlify settings:

- Build command: `npm run build`
- Publish directory: `dist`

## Contributing

Issues, suggestions and contributions are welcome.

## License

No open-source license has been selected yet. All rights are reserved unless a license is added to this repository.