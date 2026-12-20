type Translation = Record<'en' | 'nl', string>

type Project = {
  title: Translation
  category: Translation
  description: Translation
  tools: string[]
  github: string
  visual: { kind: 'load'; users: number } | { kind: 'infrastructure' }
}

export const projects: Project[] = [
  {
    title: { en: 'Performance testing on GCP', nl: 'Performancetests op GCP' },
    category: { en: 'Cloud infrastructure', nl: 'Cloudinfrastructuur' },
    description: {
      en: 'I set up a self-hosted GitHub Actions runner on Google Compute Engine to automate Gatling tests. My Black Friday scenario simulates 10,000 users arriving at once. Each run saves an HTML report with response times, throughput and error rates.',
      nl: 'Op Google Compute Engine heb ik een eigen GitHub Actions-runner ingericht voor automatische Gatling-tests. Mijn Black Friday-scenario simuleert 10.000 gelijktijdige bezoekers. Elke test levert een HTML-rapport op met responstijden, requests per seconde en het foutpercentage.',
    },
    tools: ['Google Cloud', 'Gatling', 'Java', 'Maven', 'GitHub Actions'],
    github: 'https://github.com/def-imran/pf-test-demo-BL-friday',
    visual: { kind: 'load', users: 10000 },
  },
  {
    title: { en: 'End-to-end DevSecOps', nl: 'End-to-end DevSecOps' },
    category: {
      en: 'Google Cloud · In progress',
      nl: 'Google Cloud · In ontwikkeling',
    },
    description: {
      en: 'I’m building Google Cloud infrastructure with Terraform and a CI/CD pipeline to deploy Docker containers to Google Kubernetes Engine. I also design the network, configure security and run performance tests. An AI-generated storefront and API serve as the test application.',
      nl: 'Met Terraform richt ik Google Cloud in. Ik bouw een CI/CD-pipeline die Docker-containers uitrolt op Google Kubernetes Engine. Ook het netwerk, de beveiliging en de performancetests verzorg ik zelf. Als testapplicatie gebruik ik een webshop en API die met AI zijn gegenereerd.',
    },
    tools: ['Terraform', 'Docker', 'GKE', 'GitHub Actions', 'Gatling'],
    github: 'https://github.com/def-imran/DevSecOps-PFProject',
    visual: { kind: 'infrastructure' },
  },
]
