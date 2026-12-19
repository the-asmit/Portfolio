// Everything the page says lives here, so content changes never touch layout code.

export const profile = {
  name: 'Asmit Nayan',
  role: 'Backend & agentic AI engineer',
  location: 'Delhi, India',
  email: 'asmitnayan@gmail.com',
  github: 'https://github.com/the-asmit',
  linkedin: 'https://www.linkedin.com/in/asmit-nayan/',
  codeforces: 'https://codeforces.com/profile/the_asmit',
  leetcode: 'https://leetcode.com/u/not_asmit/',
  intro:
    'I build AI systems that hold up outside the demo: agents that fix production errors, voice bots that answer helplines, and the Go and Python backends underneath them.',
  availability: 'Open to internships (summer 2027 or sooner) and freelance projects.',
}

export const highlights = [
  { value: '1500+', label: 'Codeforces rating, Specialist' },
  { value: '200+', label: 'LeetCode problems solved' },
  { value: 'SIH 2025', label: 'Smart India Hackathon qualifier' },
  { value: 'Amazon', label: 'ML Summer School 2026' },
]

// keycaps on the 3-D keyboard, and the accessible skills list beside it
export type Skill = { name: string; group: string; note: string }
export const skills: Skill[] = [
  { name: 'Python', group: 'Languages', note: 'FastAPI services, agents, data work' },
  { name: 'Go', group: 'Languages', note: 'Control planes, gRPC, the Gin web framework' },
  { name: 'C++', group: 'Languages', note: 'Competitive programming, OpenCV' },
  { name: 'SQL', group: 'Languages', note: 'Postgres schemas, migrations, tuning' },
  { name: 'TypeScript', group: 'Languages', note: 'React dashboards and tooling' },
  { name: 'FastAPI', group: 'Backend', note: 'Async APIs, webhooks, background work' },
  { name: 'Gin', group: 'Backend', note: 'Go HTTP services with JWT auth' },
  { name: 'gRPC', group: 'Backend', note: 'Mutually authenticated streams' },
  { name: 'Celery', group: 'Backend', note: 'Queues and workers on Redis' },
  { name: 'Redis', group: 'Backend', note: 'Queues, caches, rate limits' },
  { name: 'PostgreSQL', group: 'Backend', note: 'Supabase, pgx, migrations' },
  { name: 'LangGraph', group: 'AI', note: 'Multi-step agent workflows' },
  { name: 'LangChain', group: 'AI', note: 'LLM tooling and integrations' },
  { name: 'MCP', group: 'AI', note: 'Model Context Protocol servers' },
  { name: 'RAG', group: 'AI', note: 'Retrieval pipelines over your data' },
  { name: 'Claude', group: 'AI', note: 'Anthropic models in production code' },
  { name: 'Gemini', group: 'AI', note: 'Google models for voice and debate agents' },
  { name: 'PyTorch', group: 'AI', note: 'Model training and experiments' },
  { name: 'Docker', group: 'DevOps', note: 'Containers, BuildKit, compose stacks' },
  { name: 'GitHub Actions', group: 'DevOps', note: 'CI/CD pipelines' },
  { name: 'Linux', group: 'DevOps', note: 'Servers and daily driver' },
  { name: 'React', group: 'Frontend', note: 'Dashboards and 3-D views' },
  { name: 'Three.js', group: 'Frontend', note: 'WebGL scenes like this one' },
  { name: 'Git', group: 'DevOps', note: 'Everything above, versioned' },
]

export type Project = {
  slug: string
  name: string
  kind: string
  pitch: string
  summary: string
  points: string[]
  flow: string
  stack: string[]
  repo: string
  live?: string
  note?: string
  featured?: boolean
}

export const projects: Project[] = [
  {
    slug: 'trueai',
    name: 'TrueAI',
    kind: 'AI incident autopilot',
    pitch: 'Production errors in, reviewed fixes out.',
    summary:
      'When Sentry reports an error, TrueAI finds the root cause in the real source code and opens a pull request with the fix. When the problem is not in the code, such as a missing environment variable or a database that is down, it gives clear next steps instead of a risky patch. Nothing merges without you.',
    points: [
      'A 10-node LangGraph pipeline: parse, triage, gather context, investigate, write the fix, review it, decide, then open the PR or plan remediation.',
      'Sentry webhooks are verified with HMAC-SHA256 before any work starts; Celery workers on Redis keep the API fast while agents run.',
      'A Next.js dashboard shows every incident with its timeline, root cause, review and pull request.',
    ],
    flow: 'Sentry → FastAPI webhook → Celery / Redis → LangGraph agents → GitHub PR → Next.js dashboard',
    stack: ['Python', 'FastAPI', 'LangGraph', 'LangChain', 'Celery', 'Redis', 'Supabase Postgres', 'Next.js', 'Tailwind'],
    repo: 'https://github.com/the-asmit/TrueAI',
    featured: true,
  },
  {
    slug: 'nook',
    name: 'Nook',
    kind: 'Self-hosted private cloud',
    pitch: 'One command from a Dockerfile to a private URL.',
    summary:
      'Nook is a private cloud for a team’s internal tools. Run `nook deploy` in a folder with a Dockerfile and Nook builds it, runs it on one of the team’s own servers and serves it at a private URL that only the people you grant can open.',
    points: [
      'A Go control plane schedules builds and apps across worker nodes that join with single-use tokens and keep mutually authenticated gRPC streams.',
      'Rootless BuildKit builds in locked-down containers; health-checked releases, so a failed release changes nothing, plus one-command rollback.',
      'A gateway signs visitors in through OpenID Connect with per-app access rules; idle apps sleep after 15 minutes and wake on the next request, and apps on a dead node come back on another.',
    ],
    flow: 'nook CLI → control plane (Go, Postgres, Redis) → gRPC → worker agents → gateway with SSO',
    stack: ['Go', 'Gin', 'gRPC', 'PostgreSQL', 'Redis', 'BuildKit', 'OIDC', 'Prometheus', 'React'],
    repo: 'https://github.com/the-asmit/Nook',
    featured: true,
  },
  {
    slug: 'vibepro',
    name: 'VibePro',
    kind: 'Security review for coding agents',
    pitch: 'Findings your coding agent has to defend.',
    summary:
      'VibePro gives the AI coding agent you already use a structured security review: it maps the app, follows attack paths from entrypoint to sink, challenges each suspected vulnerability against existing safeguards, and records the evidence.',
    points: [
      'Every finding ends as confirmed, needs validation or rejected, with source locations, conditions, reproduction steps and a suggested fix.',
      'The installer checks a signed manifest and every file’s SHA-256 before it installs the audit engine. Works with Codex, Claude Code, Cursor, Antigravity and Gemini CLI.',
      'Reports open in a local viewer, so findings never leave your machine; a FastAPI registry serves the signed engine releases.',
    ],
    flow: 'npx installer → signed engine → your coding agent → findings.json → local report viewer',
    stack: ['Node.js CLI', 'Python', 'FastAPI', 'SQLAlchemy', 'Ed25519 signing', 'Vercel'],
    repo: 'https://github.com/the-asmit/VibePro',
    live: 'https://vibepro-audit.vercel.app/',
    featured: true,
  },
  {
    slug: 'ocean',
    name: 'Project Ocean',
    kind: '3-D ocean data explorer',
    pitch: 'The ocean as a volume you can cut open, not a flat map.',
    summary:
      'Built for Smart India Hackathon problem PS 26067 (INCOIS, Ministry of Earth Sciences). It renders Copernicus GLORYS12V1 reanalysis as a 3-D block with real bathymetry, then computes the numbers a forecaster acts on, live, from the data already loaded.',
    points: [
      'Slice from the top or the side on the model’s own 31 levels, probe any water column, and pull out isosurfaces with marching cubes.',
      'Cyclone heat potential with the 26 °C isotherm depth and the 40 kJ/cm² threshold contour, computed in the browser in 5–10 ms and checked against an independent Python implementation.',
      'Real Argo floats and gliders from the GDACs, compared against the model on shared axes; real currents drawn as animated streamlines.',
    ],
    flow: 'Copernicus Marine → FastAPI + xarray tiles → React Three Fiber scene → in-browser analytics',
    stack: ['React', 'Three.js', 'React Three Fiber', 'Zustand', 'FastAPI', 'xarray', 'NetCDF', 'Argo GDAC'],
    repo: 'https://github.com/the-asmit/project-ocean',
    featured: true,
  },
  {
    slug: 'voxai',
    name: 'VoxAI',
    kind: 'AI voice agent',
    pitch: 'Every helpline call answered, inside policy.',
    summary:
      'VoxAI answers inbound phone calls through Vapi. A FastAPI webhook passes each turn to a LangGraph agent that works out the caller’s intent, decides whether to answer, refuse or use a tool, and checks that tool against the agent profile’s policy before it runs.',
    points: [
      'Profiles for a formal government helpline, private-company support or a custom prompt, each with its own allowed tools.',
      'Detects the caller’s language and answers in it, across 10 languages; per-call state, transcripts and sessions persist with async SQLAlchemy.',
      'After each call it writes an LLM summary and exports the transcript; an operations console prototype covers call history, complaints and outbound calls.',
    ],
    flow: 'Phone call → Vapi → FastAPI webhook → LangGraph (intent → decision → policy → response) → SQL store',
    stack: ['Python', 'FastAPI', 'LangGraph', 'Gemini 2.5 Pro', 'Vapi', 'SQLAlchemy', 'React', 'TypeScript'],
    repo: 'https://github.com/the-asmit/VoxAI',
  },
  {
    slug: 'rfp',
    name: 'Agentic RFP System',
    kind: 'Multi-agent proposal engine',
    pitch: 'From an RFP to an honest proposal.',
    summary:
      'Built for EY Hackathon 6.0. A LangGraph workflow reads an RFP, scores every product in the catalog against its requirements, picks the best fit and prices it, then technical, pricing and sales agents write the proposal.',
    points: [
      'Flags missing critical requirements such as compliance, security or certification, so a 90% match can still come back “not suitable”.',
      'Pricing comes from the real price list: base price plus the required tests, with the configured markup.',
      'Explains why the other products lost, and skips straight to an honest answer when nothing fits.',
    ],
    flow: 'RFP → match → select + suitability → pricing → technical / pricing / sales agents → proposal',
    stack: ['Python', 'FastAPI', 'LangGraph', 'LangChain', 'Claude', 'Pydantic'],
    repo: 'https://github.com/the-asmit/Agentic-RFP-system',
  },
  {
    slug: 'resume',
    name: 'AI Resume Screener',
    kind: 'Worker–critic agents',
    pitch: 'One agent scores the resume. The other checks the scoring.',
    summary:
      'Create a job once, then score any number of resumes against it. Resumes and job descriptions come in as PDFs; scores come out with a written reason for each one.',
    points: [
      'A worker agent scores experience, skill match and projects, with an overall score.',
      'A critic agent checks every score against the resume and against each other, and sends it back with feedback until it approves, up to three attempts.',
      'A REST API with job-based workflows, PDF extraction and automatic retries.',
    ],
    flow: 'POST /jobs → upload PDFs → worker scores → critic approves or returns feedback → final scores',
    stack: ['Python', 'FastAPI', 'Strands Agents SDK', 'Claude', 'Pydantic'],
    repo: 'https://github.com/the-asmit/AI-Resume-Screener',
  },
  {
    slug: 'mcp',
    name: 'Codebase Reasoning Engine',
    kind: 'MCP server',
    pitch: 'Let an LLM explore code that never leaves your laptop.',
    summary:
      'A local Model Context Protocol server that lets Claude Desktop or any MCP client explore a whole codebase through tool calls instead of pasting files into a prompt.',
    points: [
      'Three tools: list_files, search_code and explain_file, which summarises a file and names its functions.',
      'A path guard refuses absolute paths and any “..” escape, and only source-file types can be read.',
      'Runs entirely on your machine, so private or unpushed repositories stay private.',
    ],
    flow: 'LLM client → MCP → reasoning engine → your local folder',
    stack: ['Python', 'FastMCP', 'uv', 'Claude Desktop'],
    repo: 'https://github.com/the-asmit/Codebase-reasoning-engine',
  },
  {
    slug: 'debate',
    name: 'AI Debate Arena',
    kind: 'Multi-agent debate',
    pitch: 'Two models argue. A third one judges.',
    summary:
      'Pick a topic and a number of rounds. One model argues for, another argues against and answers its opponent’s last statement each round, and a judge model reads the whole transcript and names the winner.',
    points: [
      'The judge scores on logic, clarity and persuasiveness and explains its verdict.',
      'Every debate is saved with its transcript and verdict as JSON.',
      'Next: a web interface and spoken debates.',
    ],
    flow: 'topic → debater A ⇄ debater B (n rounds) → judge → debates.json',
    stack: ['Python', 'LangChain', 'Gemini 2.5 Pro'],
    repo: 'https://github.com/the-asmit/ai-debate-bot',
  },
  {
    slug: 'plate',
    name: 'License Plate Detection',
    kind: 'Computer vision',
    pitch: 'Number plates found and cropped from a live feed.',
    summary:
      'A C++ program that reads frames from a webcam or video, finds number plates with a Haar cascade classifier, draws a box around each one and saves every crop as an image.',
    points: [
      'OpenCV’s CascadeClassifier with a pre-trained plate model, run on every frame.',
      'Each detected plate is cropped and written to disk, ready for OCR.',
      'Builds on Windows and Linux with CMake.',
    ],
    flow: 'webcam → frame → detectMultiScale → box + crop → N.png',
    stack: ['C++17', 'OpenCV', 'CMake'],
    repo: 'https://github.com/the-asmit/License-plate-detection-model',
  },
]

export type Service = { name: string; line: string; items: string[] }
export const services: Service[] = [
  { name: 'Agentic AI systems', line: 'Multi-step agents that do real work and know their limits.', items: ['LangGraph and tool-using agents', 'Human-in-the-loop approvals', 'Policies on what an agent may do'] },
  { name: 'LLMOps', line: 'Getting LLM features to production and keeping them healthy.', items: ['Tracing, cost and latency monitoring', 'Prompt and model versioning', 'Guardrails and fallbacks'] },
  { name: 'AI evaluation', line: 'Knowing whether the model is actually right.', items: ['Eval suites and regression tests', 'LLM-as-judge and rubric scoring', 'Red-teaming and failure analysis'] },
  { name: 'MLOps', line: 'Models that train, ship and get watched like any other service.', items: ['Training and data pipelines', 'Model serving and CI/CD', 'Drift and quality monitoring'] },
  { name: 'RAG and knowledge assistants', line: 'Answers grounded in your own documents and data.', items: ['Ingestion and chunking pipelines', 'Retrieval tuning and citations', 'MCP servers for your tools'] },
  { name: 'Voice agents', line: 'Phone and voice bots for support desks and helplines.', items: ['Vapi and telephony integration', 'Multilingual conversations', 'Call summaries and handoff'] },
  { name: 'Backend and APIs', line: 'Fast, secure services in Python or Go.', items: ['FastAPI, Gin and gRPC', 'Queues, webhooks and background jobs', 'Postgres, Redis and auth'] },
  { name: 'Frontend development', line: 'Interfaces that load fast and feel good to use.', items: ['React and TypeScript apps', 'Dashboards and admin tools', '3-D and interactive pages'] },
  { name: 'UI/UX design', line: 'Clear flows before a line of code is written.', items: ['User flows and wireframes', 'High-fidelity screens', 'Design systems'] },
  { name: 'Graphic design', line: 'Visuals that make a product easy to understand.', items: ['Launch and demo videos', 'Social and pitch assets', 'Brand basics'] },
]

export const experience = [
  {
    role: 'AI Engineering Instructor',
    org: 'TeacherOn',
    where: 'Remote',
    when: 'Jul 2025 – Oct 2026',
    points: ['Designed project-based courses on agentic AI, async FastAPI backends and LLM integrations.', 'Taught students to take an AI feature from prototype to a working service.'],
  },
  {
    role: 'Competitive Programming Lead',
    org: 'GeeksforGeeks Student Chapter, SRM IST',
    where: 'Delhi-NCR',
    when: 'Sep 2025 – Sep 2026',
    points: ['Wrote 10+ C++ problem sets for contests with 200+ participants across 3 large events.', 'Mentored 15+ students in data structures and algorithms.'],
  },
]

export const education = {
  school: 'SRM Institute of Science and Technology, Delhi-NCR',
  degree: 'B.Tech in Computer Science',
  when: 'Aug 2024 – May 2028',
  grade: 'GPA 8.36 / 10',
}

export const achievements = [
  'Codeforces Specialist, 1500+ rating',
  'LeetCode: 200+ problems solved',
  'Smart India Hackathon 2025 qualifier',
  'EY Hackathon 6.0: built the Agentic RFP System',
  'Amazon ML Summer School 2026, selected as a rising third-year student',
]
