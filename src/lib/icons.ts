// Brand logos from Simple Icons (CC0 1.0). Named imports keep only the icons used.
import {
  siPython, siGo, siCplusplus, siPostgresql, siRedis, siTypescript, siFastapi, siGin, siCelery, siDocker,
  siGithubactions, siLinux, siLangchain, siLanggraph, siModelcontextprotocol, siClaude, siGooglegemini,
  siGooglecloud, siNumpy, siOpencv, siReact, siNextdotjs, siThreedotjs, siGit, siSupabase, siTailwindcss,
  siOpenid, siPrometheus, siNodedotjs, siSqlalchemy, siVercel, siPydantic, siUv, siCmake, siSentry, siCrewai, siGoogle,
} from 'simple-icons'

type SimpleIcon = { title: string; path: string; hex: string }
export const icons: Record<string, SimpleIcon> = {
  siPython, siGo, siCplusplus, siPostgresql, siRedis, siTypescript, siFastapi, siGin, siCelery, siDocker,
  siGithubactions, siLinux, siLangchain, siLanggraph, siModelcontextprotocol, siClaude, siGooglegemini,
  siGooglecloud, siNumpy, siOpencv, siReact, siNextdotjs, siThreedotjs, siGit, siSupabase, siTailwindcss,
  siOpenid, siPrometheus, siNodedotjs, siSqlalchemy, siVercel, siPydantic, siUv, siCmake, siSentry, siCrewai, siGoogle,
}

// Stack labels used in project data -> icon key. Labels with no logo show as text only.
export const stackIcon: Record<string, string> = {
  Python: 'siPython', FastAPI: 'siFastapi', LangGraph: 'siLanggraph', LangChain: 'siLangchain', Celery: 'siCelery',
  Redis: 'siRedis', 'Supabase Postgres': 'siSupabase', 'Next.js': 'siNextdotjs', Tailwind: 'siTailwindcss', Go: 'siGo',
  Gin: 'siGin', PostgreSQL: 'siPostgresql', BuildKit: 'siDocker', OIDC: 'siOpenid', Prometheus: 'siPrometheus',
  React: 'siReact', 'Node.js CLI': 'siNodedotjs', SQLAlchemy: 'siSqlalchemy', Vercel: 'siVercel', 'Three.js': 'siThreedotjs',
  'Gemini 2.5 Pro': 'siGooglegemini', TypeScript: 'siTypescript', Claude: 'siClaude', Pydantic: 'siPydantic', uv: 'siUv',
  'Claude Desktop': 'siClaude', 'C++17': 'siCplusplus', OpenCV: 'siOpencv', CMake: 'siCmake', Sentry: 'siSentry', CrewAI: 'siCrewai', 'Google ADK': 'siGoogle', MCP: 'siModelcontextprotocol',
  Gemini: 'siGooglegemini', Docker: 'siDocker', 'GitHub Actions': 'siGithubactions', 'Google Cloud': 'siGooglecloud',
}
