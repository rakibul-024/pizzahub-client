his file must contain:
Project Overview: Project purpose, goals, core features, and target users.
Technology Stack: Frontend, backend, database, libraries, frameworks, and external services.
Project Architecture: How different parts of the application communicate and work together.
Folder Structure: Important directories and files with explanations of their responsibilities.
Database Design: Collections, schemas, relationships, and important data structures.
Authentication & Authorization: Login methods, authentication flow, roles, and permissions.
API Documentation: Important endpoints, HTTP methods, request/response structures, and responsibilities.
Environment Configuration: Required environment variable names and their purposes. Never document actual secret values.
Core Features: How major features are implemented and how they interact.
Setup & Execution: Installation, configuration, development, build, and testing commands.
Deployment: Hosting platforms, deployment procedures, and important configuration requirements.
Development Progress: Completed features, ongoing tasks, pending features, known bugs, and unresolved issues.
Important Decisions: Significant architectural or technical decisions and the reasons behind them.
Next Steps: Clear priorities and recommended next development tasks.
Mandatory Agent Instructions
Before starting any substantial development task, read AGENTS.md and docs/PROJECT_CONTEXT.md.
Explore the existing codebase before making changes.
Never assume a feature, API, schema, or functionality exists without verifying it in the source code.
After completing a task, update docs/PROJECT_CONTEXT.md whenever the task introduces or changes relevant project information.
Document newly implemented features, modified APIs, database changes, architectural decisions, dependencies, and known issues.
Keep the documentation concise, structured, and technically accurate.
Remove outdated information when the actual implementation changes.
Never document functionality as completed unless it has actually been implemented and verified.
Do not overwrite existing useful documentation unnecessarily.
Do not include secrets, API keys, passwords, or private credentials.
Do not create unnecessary documentation files or duplicate existing information.
Final Handover Requirement
Before finishing a substantial task:
Review all relevant code changes.
Verify that the documentation reflects the actual implementation.
Update the project progress and next steps.
Clearly mention which documentation files were created or updated.
Provide a brief handover summary explaining what changed, what works, what remains, and what the next AI agent should know.
