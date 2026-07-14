# 🎨 Frontend - Web Performance Testing Platform

This is the frontend component of the **Advanced Web Performance Testing Platform**. It provides a professional, interactive dashboard for developers to visualize performance metrics, manage test scenarios, and monitor system health.

## 🏗️ Architecture & Tech Stack

Our frontend is engineered for **scalability**, **maintainability**, and a **premium developer experience**. We follow a **Feature-Driven Architecture**, ensuring that the project remains manageable as it grows.

### Core Technologies
- **[React 19+](https://react.dev/)**: Utilizing the latest concurrent rendering features and state management patterns.
- **[Vite](https://vitejs.dev/)**: Provides an exceptionally fast development server and optimized production builds.
- **[TypeScript](https://www.typescriptlang.org/)**: Ensures end-to-end type safety, critical for handling complex performance data structures.
- **[Lucide React](https://lucide.dev/)**: For a consistent and modern iconography system.
- **[TailwindCSS / Vanilla CSS](https://tailwindcss.com/)**: A blend of utility-first styling and custom design tokens for a unique, high-performance UI.

---

## 🛠️ Feature-Driven Architecture

We employ a structured directory layout that separates concerns between application-wide logic, business features, and shared utilities.

### 📁 Directory Structure Breakdown

```text
frontend/src/
├── app/                # Core application layer
│   ├── config/         # App-wide constants and configuration
│   ├── layouts/        # Page wrappers (e.g., MainLayout, AuthLayout)
│   ├── providers/      # Context providers (e.g., AuthProvider, QueryProvider)
│   └── router/         # Routing definitions and protected routes
│
├── features/           # Modularized business logic
│   ├── auth/           # Login, registration, and session management
│   └── performance-tests/ # Dashboard, test creation, and result visualization
│
├── shared/             # Reusable building blocks
│   ├── api/            # Generic API client and interceptors
│   ├── hooks/          # Generic custom hooks (e.g., useDebounce)
│   ├── ui/             # High-quality atomic UI components (Modals, Inputs, Buttons)
│   ├── utils/          # Pure helper functions
│   └── types/          # Global TypeScript interfaces
│
├── App.tsx             # Root component assembling providers and router
└── main.tsx            # Entry point for the React application
```

### 💡 Why this architecture?
1.  **Isolation**: Changes to the `auth` feature won't side-effect the `performance-tests` feature.
2.  **Reusability**: Shared components in `shared/ui` are completely decoupled from business logic.
3.  **Scalability**: New domains (like "User Settings" or "Integrations") can be added simply by creating a new folder in `features/`.

---

## 🚀 Utility & Core Functions

The frontend serves as the **Command Center** for the entire testing platform:

1.  **Interactive Performance Dashboards**: Transform raw backend metrics into actionable charts and graphs.
2.  **Test Configuration Engine**: A user-friendly interface to define locust-like scenarios without writing Python.
3.  **Real-time Monitoring**: Websocket-driven updates show system health as tests run.
4.  **Credential Management**: Securely handle authentication for the testing environment.

---

## 🚦 Getting Started

### Prerequisites
- **Node.js**: v20 or higher
- **npm**: v10 or higher

### Local Development

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    The app will be available at [http://localhost:5173](http://localhost:5173).

3.  **Build for Production**:
    ```bash
    npm run build
    ```

---

## 🐳 Docker Integration

The frontend is fully containerized and easy to deploy:

### Running with Docker

From the root of the project:
```bash
docker compose -f infra/docker-compose.yml up frontend --build
```

### Dockerfile Details
- **Base Image**: `node:20-alpine` (lightweight and secure).
- **Environment**: Configured for Vite with HMR support during local development.

---

## 🛡️ Best Practices & Workflow

1.  **Feature-First Development**: When adding a new capability, create it inside a `features/` directory first.
2.  **Type Everything**: Never use `any`. Define interfaces in `src/shared/types/` for reuse or inside the feature folder for internal logic.
3.  **Atomic UI**: Break down complex interfaces into smaller components in `shared/ui`.
4.  **Lint & Form': Ensure code quality by running `npm run lint` before committing.
