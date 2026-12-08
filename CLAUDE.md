# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

**AIAPP** is a monorepo containing multiple educational AI and web application projects. Each project is self-contained with its own technology stack, build process, and documentation.

### Projects at a Glance

| Project | Type | Tech Stack | Location | Status |
|---------|------|-----------|----------|--------|
| **MNIST Hand** | Python ML | TensorFlow, Keras, OpenCV, Matplotlib | `MNIST_Hand/` | Stable |
| **TODO Planner** | Web App | Vanilla JS, HTML5, CSS3 | `study-02/` | Stable |
| **Quiz Game** | React App | React, Vite, Tailwind CSS | `study-03/` | Stable |
| **Reaction Test** | Web Game | Vanilla JS, Chart.js | `reaction_test/` | Stable |
| **Study-05** | TBD | — | `study-05/` | Placeholder |

Each project has its own **CLAUDE.md** and **README.md** for detailed guidance. This root-level CLAUDE.md documents the overall repository structure and cross-project concerns.

---

## Directory Structure

```
AIAPP/
├── MNIST_Hand/                  # Deep learning digit recognition
│   ├── mnist_handwriting_recognition.py
│   ├── test_quick.py
│   ├── README.md
│   ├── CLAUDE.md               # Project-specific guidance
│   ├── data/                   # MNIST dataset (auto-downloaded)
│   └── mnist_model.h5          # Trained model (generated)
│
├── study-02/                    # TODO planner app
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   ├── README.md
│   └── CLAUDE.md               # Project-specific guidance
│
├── study-03/                    # Quiz game (React + Vite)
│   ├── src/
│   │   ├── components/
│   │   ├── data/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── README.md
│   └── CLAUDE.md               # Project-specific guidance
│
├── reaction_test/               # Reaction ability testing games
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   ├── games/                  # 8 mini-game modules
│   ├── utils/
│   ├── 반응능력 테스트PRD.md
│   ├── README.md
│   └── CLAUDE.md               # Project-specific guidance
│
├── study-05/                    # Placeholder for future projects
│
├── Project_for-divide/          # Course assignment documentation
│   └── 인공지능활용실습_개인_텀프로젝트_공고.pdf
│
├── README.md                    # Monorepo overview (Korean)
├── CLAUDE.md                    # This file
└── .claude/                     # Claude Code workspace settings
    └── settings.local.json
```

---

## Quick Start by Project

### 1. MNIST Hand Recognition (Python + TensorFlow)

**Purpose**: Train a neural network to recognize handwritten digits and draw them interactively.

```bash
cd MNIST_Hand
pip install tensorflow keras numpy matplotlib opencv-python Pillow
python mnist_handwriting_recognition.py
```

**Controls**: Mouse drag to draw, Space to predict, C to clear, Q to quit.

**Key Files**:
- `mnist_handwriting_recognition.py` — Main training and interactive inference
- `test_quick.py` — Quick test suite for validation

**Learn more**: Read `MNIST_Hand/CLAUDE.md` and `MNIST_Hand/README.md`

---

### 2. TODO Planner (Vanilla JavaScript)

**Purpose**: Task management app with categories, search, and persistent storage.

```bash
cd study-02
# Option 1: Python HTTP server
python -m http.server 8000
# Then open http://localhost:8000

# Option 2: VS Code Live Server
# Right-click index.html → Open with Live Server
```

**Key Files**:
- `index.html` — DOM structure
- `app.js` — Logic and state management
- `style.css` — Responsive design

**Learn more**: Read `study-02/CLAUDE.md` and `study-02/README.md`

---

### 3. Quiz Game (React + Vite)

**Purpose**: 10-question quizzes in 4 categories with leaderboard and scoring.

```bash
cd study-03
npm install
npm run dev
# Then open http://localhost:5173
```

**Commands**:
- `npm run build` — Production build to `dist/`
- `npm run preview` — Preview production build locally

**Key Files**:
- `src/App.jsx` — Main component and state management
- `src/data/quizData.js` — Question definitions (40 questions)
- `src/components/` — UI components (MainScreen, QuizScreen, etc.)

**Learn more**: Read `study-03/CLAUDE.md` and `study-03/README.md`

---

### 4. Reaction Test (Vanilla JS + Chart.js)

**Purpose**: 8 mini-games measuring reaction time, cognition, and motor control. Results displayed in an octagonal radar chart.

```bash
cd reaction_test
python -m http.server 8000
# Then open http://localhost:8000
```

**Key Files**:
- `app.js` — Game flow and state management
- `games/` — 8 independent mini-game modules
- `utils/chart-renderer.js` — Chart.js radar visualization
- `반응능력 테스트PRD.md` — Detailed game specifications

**Learn more**: Read `reaction_test/CLAUDE.md` and `reaction_test/README.md`

---

## Common Development Tasks

### Running Local Servers

All JavaScript/web projects can be served with Python:

```bash
# From any project directory with HTML files:
python -m http.server 8000

# Then access via browser:
# http://localhost:8000
```

For React projects, use the built-in dev server:

```bash
cd study-03
npm run dev  # Vite dev server on port 5173
```

### Testing

**Python projects** (MNIST_Hand):
```bash
cd MNIST_Hand
python test_quick.py
```

**React projects** (study-03):
```bash
cd study-03
npm test  # If configured; not in current setup
```

**Web projects** (study-02, reaction_test): Manual browser testing recommended.

### Git Workflow

```bash
# Check overall status
git status

# Commit work
git add .
git commit -m "Describe changes across projects"

# Push to remote
git push origin main
```

---

## Technology Stack Overview

### Languages & Runtimes
- **Python 3.8+** — MNIST_Hand project
- **JavaScript (ES6+)** — All web projects
- **JSX** — study-03 (React)

### Frameworks & Libraries

| Project | Framework | Key Libraries |
|---------|-----------|---------------|
| MNIST_Hand | TensorFlow/Keras | NumPy, Matplotlib, OpenCV |
| study-02 | Vanilla JS | LocalStorage API |
| study-03 | React 18.2 | Vite, Tailwind CSS |
| reaction_test | Vanilla JS | Chart.js (data visualization) |

### Build & Packaging

- **Python**: Direct execution (no build needed)
- **React (study-03)**: Vite (dev server + production bundler)
- **Web projects**: Static files; served with HTTP server
- **Git**: Version control across all projects

---

## Development Conventions

### Code Organization

**Each project is independent**:
- Separate `package.json` (React) or `requirements.txt` (Python) if needed
- Project-specific configuration files (`vite.config.js`, `tailwind.config.js`, etc.)
- No shared code across projects unless explicitly noted

**Vanilla JS projects** use a simple module pattern:
- One main entry point (e.g., `app.js`)
- Utilities in separate files (e.g., `utils/helpers.js`)
- Minimal external dependencies (Chart.js only for reaction_test)

**React projects** (study-03):
- Component-based architecture
- State management via React hooks (`useState`)
- CSS framework (Tailwind) for styling
- npm for dependency management

### File Naming

- **CSS**: `style.css` or `index.css` (single file per project)
- **JavaScript**: Camel case for functions/variables (`getUserData()`)
- **HTML**: Semantic markup; reusable component patterns (web projects)
- **Python**: Snake case for functions/variables (`train_model()`)

### Documentation

Each project includes:
- **README.md** — Installation, usage, and feature overview
- **CLAUDE.md** — Development guidance for Claude Code

Read the project-specific CLAUDE.md before making changes to understand:
- Architecture and key design decisions
- Build/test commands
- Known gotchas and conventions
- Testing procedures

---

## Cross-Project Concerns

### Browser Compatibility

All web projects target **modern browsers** (Chrome, Firefox, Safari, Edge):
- ES6+ JavaScript (no IE11 support)
- CSS Grid and Flexbox (no float-based layouts)
- LocalStorage API for data persistence

**Mobile support**: Responsive design for 480px+ (Vanilla JS) or React components.

### Styling Approach

| Project | Approach | Maintenance |
|---------|----------|-------------|
| study-02 | Custom CSS + CSS variables | Single `style.css` |
| study-03 | Tailwind CSS utility-first | `tailwind.config.js` |
| reaction_test | Custom CSS + Chart.js | Single `style.css` |

### Data Storage

- **study-02 & study-03**: LocalStorage (client-side only; cleared on cache reset)
- **reaction_test**: LocalStorage for game results
- **MNIST_Hand**: File system (trained model saved as `mnist_model.h5`)

**No server backend** in any project (intentional for educational purposes).

---

## Debugging & Troubleshooting

### Python (MNIST_Hand)

| Issue | Solution |
|-------|----------|
| Module not found (TensorFlow, OpenCV) | Re-run `pip install -r requirements.txt` or manually install missing packages |
| Canvas window won't open | Ensure OpenCV is installed: `pip install --upgrade opencv-python` |
| Model training is slow | Check GPU acceleration; CPU is normal (2-3 min on typical hardware) |
| Low prediction accuracy | Ensure training completes fully (15 epochs); draw digits more clearly |

### JavaScript (Web Projects)

| Issue | Solution |
|-------|----------|
| "Cannot find module" in React | Run `npm install` in `study-03/` directory |
| Vite dev server won't start | Check if port 5173 is free; kill conflicting process |
| Styling not applied | Hard refresh browser (Ctrl+Shift+Delete); clear cache |
| LocalStorage data missing | Check browser settings (private mode disables storage); verify in DevTools → Application |
| Vanilla JS code not executing | Ensure script tags load in correct order; check DevTools → Console for errors |

### General

| Issue | Solution |
|-------|----------|
| Git conflicts | Resolve manually; run `git status` to see conflicted files |
| Node/Python version mismatch | Use `node --version` and `python --version` to verify; reinstall if needed |
| Port already in use | Kill conflicting process; choose alternative port (e.g., 8001, 8002) |

---

## When to Check Project-Specific CLAUDE.md

Each project has detailed, project-specific guidance. **Read the project-specific CLAUDE.md** when:

- Making changes to a specific project (architecture, structure, testing)
- Setting up development environment for that project
- Understanding game/component logic and flow
- Following project conventions or gotchas

**Examples**:
- MNIST_Hand peculiarities: See `MNIST_Hand/CLAUDE.md`
- React hooks and component patterns: See `study-03/CLAUDE.md`
- Vanilla JS event handling: See `study-02/CLAUDE.md` or `reaction_test/CLAUDE.md`

---

## Development Workflow

### Before Committing

1. **Test your changes locally**:
   - Python: Run test suite or manual testing
   - Web: Browser test at key breakpoints (480px, 1024px desktop)
   - React: `npm run build` to verify no build errors

2. **Verify across projects** (if changes touch multiple projects):
   - Ensure no unintended breaking changes
   - Run any shared utilities or helpers

3. **Check git status**:
   ```bash
   git status           # See what's changed
   git diff             # Review changes in detail
   ```

4. **Commit with clear messages**:
   ```bash
   git commit -m "Brief description of changes (project name if single-project change)"
   ```

### Adding New Features

1. **Decide which project**: Does this belong in an existing project or `study-05`?
2. **Follow project conventions**: CSS, naming, folder structure
3. **Test thoroughly**: Desktop, tablet, mobile (for web projects)
4. **Update relevant README/CLAUDE.md** if adding significant features or commands
5. **Commit and push**:
   ```bash
   git add .
   git commit -m "Add feature description"
   git push origin main
   ```

### Starting `study-05` (or a New Project)

1. Create project folder structure (or place files in existing `study-05/`)
2. Add a **README.md** (project overview, tech stack, quick start)
3. Add a **CLAUDE.md** (development guidance for Claude Code)
4. If Node.js needed: Create `package.json` and `.gitignore`
5. If Python needed: Create `requirements.txt` and `.gitignore`
6. Update root **README.md** to list new project
7. Commit and push

---

## Useful Links & References

- **Root README.md**: Overview of all projects (in Korean)
- **React Vite docs**: https://vitejs.dev/guide/
- **Tailwind CSS docs**: https://tailwindcss.com/docs
- **Chart.js docs**: https://www.chartjs.org/docs/
- **TensorFlow/Keras docs**: https://www.tensorflow.org/

---

## Notes

- **No shared dependencies** across projects (each is independently deployable)
- **LocalStorage is temporary**: Educate users that browser cache clearing removes saved data
- **JavaScript projects are frontend-only** (no backend server)
- **Python project uses local file storage** (models saved to disk)
- **All projects are self-contained** within their respective directories

---

**Last Updated**: 2026-12-08  
**Repository Type**: Monorepo with independent projects
