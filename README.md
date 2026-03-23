# SmartHire AI — AI-Powered Resume Analysis & Job Matching Platform

A modern Angular 18 application combining Gemini AI, Material Design 3, and Tailwind CSS for intelligent resume analysis and job matching.

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Google Gemini API key (free at [makersuite.google.com](https://makersuite.google.com/app/apikey))

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure API key
# Open src/environments/environment.ts and replace:
# geminiApiKey: 'YOUR_GEMINI_API_KEY_HERE'

# 3. Start the app (runs both Angular dev server + json-server simultaneously)
npm run start

# App opens at: http://localhost:4200
# API runs at: http://localhost:3001
```

### Separate Commands (optional)
```bash
npm run start:app    # Angular dev server only (port 4200)
npm run start:api    # json-server only (port 3001)
npm run build        # Production build
npm run test         # Run tests
```

## Project Structure

```
src/
├── app/
│   ├── core/
│   │   ├── models/          ✅ Complete (resume, job, chat, history, ui models)
│   │   ├── services/        ✅ Complete (Gemini, JobMatching, History,Toast, AppState)
│   │   ├── interceptors/    ✅ Complete (error & loading interceptors)
│   │   └── utils/           📋 TODO
│   ├── shared/
│   │   ├── components/      📋 TODO (10+ reusable components)
│   │   ├── directives/      📋 TODO (tooltip, count-up, auto-resize)
│   │   └── pipes/           📋 TODO (time-ago, truncate, score-color)
│   ├── features/
│   │   ├── dashboard/       📋 TODO
│   │   ├── resume-analyzer/ 📋 TODO (PRIMARY FEATURE)
│   │   ├── job-matching/    📋 TODO
│   │   ├── chat-assistant/  📋 TODO
│   │   └── history/         📋 TODO
│   ├── layout/
│   │   ├── shell/           📋 TODO
│   │   ├── sidebar/         📋 TODO
│   │   └── navbar/          📋 TODO
│   ├── app.component.ts     ✅ Complete
│   ├── app.config.ts        ✅ Complete
│   └── app.routes.ts        ✅ Complete
├── environments/            ✅ Complete
├── styles.scss              ✅ Complete (with design tokens)
├── main.ts                  ✅ Complete
└── index.html               ✅ Complete

db.json                      ✅ Complete (10 sample jobs)
angular.json                 ✅ Complete
tsconfig.json                ✅ Complete
tailwind.config.js           ✅ Complete
postcss.config.js            ✅ Complete
package.json                 ✅ Complete
```

## Completed Sections

### ✅ Foundation (90% complete)
- [x] Angular 18 project scaffolding with strict TypeScript
- [x] Tailwind CSS + Material 3 integration
- [x] Design tokens system (CSS custom properties)
- [x] Global styling with responsive utilities
- [x] Environment configuration
- [x] Routing with lazy loading
- [x] HTTP interceptors (error handling, loading states)
- [x] RxJS-based services with BehaviorSubjects and signals

### ✅ Core Models & Services
- [x] TypeScript interfaces for Resume, Job, Chat, History UI
- [x] Gemini AI integration service (with sophisticated prompt engineering)
- [x] Job matching algorithm with skill fuzzy matching
- [x] History persistence service
- [x] Toast notification system
- [x] Global app state management (signals-based)

## Remaining Work

### 📋 Shared Components (Medium Priority — 8 hours)
Build reusable components in `src/app/shared/components/`:

1. **score-ring** — Animated SVG circle progress (0-100 score)
2. **skeleton-loader** — Configurable loading placeholders
3. **toast-container** — Fixed notification area with stacking
4. **skill-badge** — Color-coded skill chips
5. **empty-state** — Centered empty state with CTA
6. **loading-overlay** — AI processing steps animation
7. **copy-button** — Clipboard button with feedback
8. **progress-bar** — Animated progress indicator
9. **score-badge** — Numeric score display
10. **not-found** — 404 page

### 📋 Layout Shell (Quick — 4 hours)
Build `src/app/layout/`:

1. **shell.component** — Main layout wrapper with responsive sidebar
2. **sidebar.component** — Collapsible navigation with active states
3. **navbar.component** — Top bar with page title and actions

### 📋 Features (High Priority — 12 hours)

#### 1. Resume Analyzer (`resume-analyzer.component`)
- Input textarea for resume text
- 4-tab results display (Overview, Strengths/Gaps, Improvements, Skills)
- Calls GeminiService.analyzeResume()
- Stores results in AppStateService
- Routes to job matching

#### 2. Job Matching (`job-matching.component`)
- Displays JobMatch[] from JobMatchingService
- Filter/sort bar (score, category, level)
- Job cards with match scoring visualization
- Uses extractedSkills from current analysis

#### 3. Chat Assistant (`chat-assistant.component`)
- Chat UI with message bubbles
- Resume context toggle
- Multi-turn conversation via Gemini
- Markdown rendering in AI responses

#### 4. Dashboard (`dashboard.component`)
- Hero banner or analysis summary
- Quick stats (4 cards)
- Recent activity (last 3 analyses)
- Tips carousel

#### 5. History (`history.component`)
- List of past analyses from HistoryService
- Delete/ re-analyze actions
- Score badges and skill displays

### 📋 Utilities & Directives (Medium — 5 hours)

**Directives** (`src/app/shared/directives/`):
- `tooltip.directive` — CDK-based hover tooltips
- `count-up.directive` — Number animation
- `auto-resize.directive` — Textarea auto-expansion

**Pipes** (`src/app/shared/pipes/`):
- `time-ago.pipe` — Relative date formatting
- `truncate.pipe` — Text truncation
- `score-color.pipe` — Color coding by score

**Utilities** (`src/app/core/utils/`):
- `resume.utils.ts` — Resume analysis helpers
- `id.utils.ts` — ID generation
- `date.utils.ts` — Date formatting
- `markdown.util.ts` — Markdown to HTML conversion

### 📋 Animations (Low Priority — 2 hours)
Create `src/app/core/animations/`:
- Route transitions (fade-slide)
- List stagger animations
- Toast notifications
- Expandable content

## Architecture Highlights

### Reactive Data Flow
- Services expose `Observable` streams and `signal()`-based state
- Components use `async` pipe for automatic cleanup
- Global state via `AppStateService` for cross-feature data

### AI Integration
- Gemini 1.5 Flash model for cost-effective analysis
- Sophisticated system prompts with persona injection
- Defensive JSON parsing with fallbacks
- Built-in retry logic and timeout handling

### Responsive Design
- Mobile-first Tailwind CSS
- Sidebar collapses to bottom nav on <768px
- 2-column to 1-column grids on mobile
- Touch-friendly tap targets

### Accessibility
- ARIA labels on all interactive elements
- Keyboard navigation support
- Focus indicators visible
- Sufficient color contrast (WCAG AA)

## Environment Variables

Update `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  geminiApiKey: 'YOUR_KEY_HERE',      // Get from https://makersuite.google.com
  jsonServerUrl: 'http://localhost:3001',
  geminiModel: 'gemini-1.5-flash',
};
```

## API Endpoints (json-server)

- `GET /jobs` — All available jobs
- `GET /analyses` — Resume analysis history
- `POST /analyses` — Save new analysis
- `DELETE /analyses/{id}` — Remove analysis

Sample job has this structure:
```json
{
  "id": "job-001",
  "title": "Senior Frontend Developer",
  "company": "TechCorp Solutions",
  "skills": ["Angular", "TypeScript", "RxJS", ...],
  "matchScore": 85,
  "matchingSkills": [...],
  "missingSkills": [...]
}
```

## Design System

### Color Palette (Dark Theme)
- **Primary**: Indigo (#6366f1)
- **Accent**: Cyan (#06b6d4)
- **Success**: Emerald (#10b981)
- **Warning**: Amber (#f59e0b)
- **Error**: Red (#ef4444)
- **Base**: #0f0f1a (near-black)
- **Surface**: #1a1a2e (cards)

### Typography
- **Display**: Clash Display (headings)
- **Body**: DM Sans (content)
- **Mono**: JetBrains Mono (code)

### Spacing Scale
- xs: 4px | sm: 8px | md: 16px | lg: 24px | xl: 32px | 2xl: 48px | 3xl: 64px

See `src/styles.scss` for all CSS custom properties.

## Common Commands During Development

```bash
# Run with hot reload
npm run start

# Build for production
npm run build

# View build output
npx http-server dist/smarthire-ai

# Check TypeScript
npx tsc --noEmit

# Format code (if eslint configured)
npm run lint
```

## Troubleshooting

### "Cannot connect to server"
- Make sure `npm run start` is running (starts both app + API)
- Check json-server is on port 3001: `lsof -i :3001`
- Or manually run: `npm run start:api`

### "API key error"
- Verify key in `environment.ts`
- Test validity at https://makersuite.google.com
- Check API limits haven't been exceeded

### "Module not found"
- Run `npm install` again
- Delete `node_modules/` and `npm install`
- Restart dev server

### TypeScript errors
- Project uses strict mode — ensure all types are explicit
- No `any` without justification
- Use proper Angular patterns (inject(), signal())

## Next Steps

1. **Get Gemini API key** (free tier available)
2. **Configure environment.ts** with your API key
3. **Run `npm install`**
4. **Start with `npm run start`** and verify dashboard loads
5. **Implement shared components** (score-ring, skeleton-loader, toast-container)
6. **Build Resume Analyzer feature** (primary flow)
7. **Connect remaining features** (job matching, chat, history)
8. **Polish animations and responsive design**

## File Size Estimates

- Build output: ~250KB (gzipped)
- Node modules: ~800MB
- Development server rebuild: ~2-3 seconds

## Technologies

| Tech | Version | Purpose |
|------|---------|---------|
| Angular | 18 | Framework |
| TypeScript | 5.4+ | Type safety |
| RxJS | 7.8+ | Reactive programming |
| Material | 18 | Component library |
| Tailwind CSS | 3.4+ | Utility CSS |
| Google Gemini | 1.5-flash | AI analysis |
| json-server | 0.17+ | Mock REST API |

Made with ❤️ for smarter career decisions.
