import voltora from '../assets/voltora-hero.png'

type Translation = Record<'en' | 'nl', string>

type Project = {
  title: Translation
  category: Translation
  description: Translation
  tools: string[]
  github: string
  visual: { kind: 'load'; users: number } | { kind: 'image'; src: string }
}

export const projects: Project[] = [
  {
    title: { en: 'Black Friday Load Test', nl: 'Black Friday-loadtest' },
    category: { en: 'Performance testing', nl: 'Performancetest' },
    description: {
      en: 'What happens when 10,000 shoppers arrive at once? My Gatling simulation takes each virtual visitor from the homepage to a product page. I use GitHub Actions to run the test and save the report.',
      nl: 'Wat gebeurt er als 10.000 bezoekers tegelijk een webshop openen? In mijn Gatling-simulatie gaat elke bezoeker via het productoverzicht naar een productpagina. Met GitHub Actions start ik de test en sla ik het rapport op.',
    },
    tools: ['Gatling', 'Java', 'Maven', 'GitHub Actions'],
    github: 'https://github.com/def-imran/pf-test-demo-BL-friday',
    visual: { kind: 'load', users: 10000 },
  },
  {
    title: { en: 'Voltora', nl: 'Voltora' },
    category: {
      en: 'DevSecOps · In development',
      nl: 'DevSecOps · In ontwikkeling',
    },
    description: {
      en: 'Voltora is an electronics store I’m building as a test environment for DevSecOps. The React storefront talks to a Node.js API. Visitors can filter products, manage a cart and place a demo order.',
      nl: 'Voltora is een elektronicawinkel die ik bouw als testomgeving voor DevSecOps. De React-frontend praat met een Node.js-API. Bezoekers kunnen producten filteren, hun winkelmandje beheren en een proefbestelling plaatsen.',
    },
    tools: ['React', 'Node.js', 'Express', 'Vite'],
    github: 'https://github.com/def-imran/DevSecOps-PFProject',
    visual: { kind: 'image', src: voltora },
  },
]
