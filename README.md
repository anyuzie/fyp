# Greener Routes - Release 2.0.0

## Frontend

### Login/Logout

- Supports authentication for parent and admin users through AWS Cognito
- Handles authenticated session routing, logout, and role-aware access across the app
- Prevents deactivated users from accessing protected areas of the platform

### Onboarding Form

- Allows parents to input and update profile details during onboarding
- Captures child information and links children to schools in the system
- Supports onboarding flows for newly authenticated users before access to protected features

### Account Management

- Allows admins to view, edit, and deactivate existing accounts in the system
- Enables admins to update user profiles and manage user information more easily

### Survey Toolkit [NEW]

- Admins are able to create surveys, save as draft and create templates for future surveys
- Public or directed surveys can be created, allowing parents to receive them correctly, and allowing public surveys to be displayed on iframes
- Supports a richer set of question types, including matrix and date-based questions
- Includes improved survey question editing and preview experiences
- Allows surveys to be linked to the carbon simulator for richer downstream insights

### Carbon Simulator [NEW]

- Provides an interactive carbon simulator to help users explore greener school commute options
- Combines route visualisation, environmental insights, and survey-linked results in a single experience
- Supports pinned surveys and saved responses to connect behavioural data with simulator outputs

### Visualisation Dashboard

- Enables admins to explore survey responses through dashboards and pivot-based visualisations
- Allows admins to select specific questions across surveys as data sources for analysis
- Supports AI-assisted dashboard and chart generation to speed up insight discovery
- Includes reusable dashboard builder components for configuring visual outputs

## Backend

### API Endpoints

- CRUD schools and users
- CRUD for surveys and templates
- CRUD for dashboard information
- CRUD for survey responses
- Supports onboarding, authentication session handling, and AI-related backend routes

## AWS Architecture [New]

- Integrates AWS Cognito for authentication and login
- Connects the backend to AWS RDS for hosted PostgreSQL data storage
- Supports environment-based database configuration for both local and cloud deployments
