export interface SkillDomain {
  domain: { en: string; es: string }
  items: string[]
  display: 'badges' | 'text-grid'
}

export const skills: SkillDomain[] = [
  { domain: { en: 'Languages', es: 'Lenguajes' }, items: ['TypeScript', 'Python', 'C++'], display: 'badges' },
  { domain: { en: 'Web', es: 'Web' }, items: ['React', 'Next.js', 'Astro'], display: 'badges' },
  { domain: { en: 'Mobile', es: 'Móvil' }, items: ['Expo (React Native)'], display: 'badges' },
  { domain: { en: 'Games and art', es: 'Videojuegos y arte' }, items: ['Unity', 'Blender', 'Krita'], display: 'badges' },
  { domain: { en: 'Backend', es: 'Backend' }, items: ['Node.js', 'Bun', 'PostgreSQL'], display: 'badges' },
  { domain: { en: 'Deployment', es: 'Despliegue' }, items: ['Docker', 'Vercel', 'GitHub Actions'], display: 'badges' },
  { domain: { en: 'AI', es: 'IA' }, items: ['LangChain'], display: 'badges' },
]
