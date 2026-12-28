import { portfolioLive } from '../data/site'
import { getProjects } from './projects'

/** Each address on the server and what answers it. `live` is true only after a checked deployment. */
export async function getHosts() {
  const projects = await getProjects()
  const isLive = (id: string) => projects.find((entry) => entry.id === id)?.data.demoLive ?? false
  return [
    {
      host: 'alibekkerimov.dev',
      name: 'Portfolio',
      live: portfolioLive,
      boxes: [{ label: 'Astro portfolio', detail: 'Static files, read straight from disk' }],
    },
    {
      host: 'eventora.alibekkerimov.dev',
      name: 'Eventora',
      live: isLive('eventora'),
      boxes: [
        { label: 'Eventora', detail: 'Application containers' },
        { label: 'PostgreSQL', detail: 'Persistent storage' },
      ],
    },
    {
      host: 'eventwise.alibekkerimov.dev',
      name: 'EventWise AI',
      live: isLive('eventwise-ai'),
      boxes: [
        { label: 'EventWise AI', detail: 'Application containers' },
        { label: 'PostgreSQL with pgvector', detail: 'Persistent storage' },
      ],
    },
  ]
}
