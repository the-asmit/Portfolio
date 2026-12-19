// Schema.org JSON-LD for the home page. It only describes what the page itself shows.
import { profile, seo, projects, projectOrder, services, education } from './site'

// Length of each project film in seconds (ffprobe), for VideoObject.duration.
const filmSeconds: Record<string, number> = {
  trueai: 25, nook: 32, voxai: 17, rfp: 18, resume: 16, vibepro: 18, mcp: 15, ocean: 20, debate: 14, plate: 13,
}

export function homeGraph(site: URL) {
  const abs = (p: string) => new URL(p, site).href
  const home = abs('/')
  const personId = `${home}#person`
  const websiteId = `${home}#website`

  const person = {
    '@type': 'Person',
    '@id': personId,
    name: profile.name,
    givenName: 'Asmit',
    familyName: 'Nayan',
    alternateName: 'the-asmit',
    jobTitle: profile.role,
    description: `${profile.role} building agentic AI systems, LLMOps and MLOps pipelines and Go and Python backends.`,
    url: home,
    email: `mailto:${profile.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Delhi', addressCountry: 'IN' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: education.school },
    knowsAbout: seo.knowsAbout,
    sameAs: [profile.github, profile.linkedin, profile.leetcode],
    makesOffer: services.map((s) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: s.name, description: `${s.line} ${s.items.join(', ')}.`, provider: { '@id': personId } },
    })),
  }

  const website = {
    '@type': 'WebSite',
    '@id': websiteId,
    url: home,
    name: profile.name,
    description: seo.description,
    inLanguage: 'en',
    publisher: { '@id': personId },
  }

  const page = {
    '@type': 'ProfilePage',
    '@id': `${home}#profile`,
    url: home,
    name: seo.title,
    description: seo.description,
    isPartOf: { '@id': websiteId },
    mainEntity: { '@id': personId },
    dateModified: `${seo.updated}T00:00:00+05:30`,
    inLanguage: 'en',
    primaryImageOfPage: { '@type': 'ImageObject', url: abs('/og.png'), width: 1600, height: 840 },
  }

  const work = {
    '@type': 'ItemList',
    '@id': `${home}#projects`,
    name: `Projects by ${profile.name}`,
    itemListElement: projectOrder.map((slug) => projects.find((p) => p.slug === slug)!).map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'SoftwareSourceCode',
        name: p.name,
        description: `${p.kind}. ${p.summary}`,
        codeRepository: p.repo,
        ...(p.live ? { url: p.live } : {}),
        keywords: p.stack.join(', '),
        author: { '@id': personId },
        video: {
          '@type': 'VideoObject',
          name: `${p.name}: ${p.kind}`,
          description: p.pitch,
          thumbnailUrl: abs(`/posters/${p.slug}.webp`),
          contentUrl: abs(`/videos/${p.slug}.mp4`),
          uploadDate: `${seo.updated}T00:00:00+05:30`,
          ...(filmSeconds[p.slug] ? { duration: `PT${filmSeconds[p.slug]}S` } : {}),
        },
      },
    })),
  }

  return { '@context': 'https://schema.org', '@graph': [person, website, page, work] }
}
