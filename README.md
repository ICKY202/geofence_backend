# Getting Started – Backend

## 1. Prerequisites

Make sure the following are installed:

- Node.js (v22 or later)
- npm
- Git
- PostgreSQL / Supabase account with PostGIS enabled

Verify the installations:

```bash
node -v
npm -v
git --version
```

## 2. Clone the Repository

Clone the backend repository and navigate into the project directory:

```bash
git clone <BACKEND_REPOSITORY_URL>
cd <PROJECT_DIRECTORY>
```

## 3. Install Dependencies

Install the project dependencies:

```bash
npm install
```

If `package-lock.json` is available, use:

```bash
npm ci
```

## 4. Configure Environment Variables

Create a `.env` file in the project root.

Add the required environment variables:

```env
NODE_ENV=development
PORT=5000

DATABASE_URL=postgresql://<USERNAME>:<PASSWORD>@<HOST>:<PORT>/<DATABASE>?sslmode=require
```

Replace the database placeholders with your Supabase PostgreSQL connection details.

**Note:** Never commit the `.env` file to Git. Ensure it is included in `.gitignore`.

## 5. Database Setup

Before starting the backend:

1. Ensure your Supabase PostgreSQL database is available.
2. Enable the PostGIS extension.
3. Execute the database schema SQL scripts to create the required tables, indexes, and relationships.
4. Verify that the `DATABASE_URL` in your `.env` file points to the correct database.

The application requires the following database modules:

- Vehicles
- Geofences
- Vehicle locations
- Vehicle geofence states
- Geofence events
- Geofence alert configurations
- Alert outbox

## 6. Start the Backend

Run the development server:

```bash
npm run dev
```

The backend API will be available at:

```text
http://localhost:5000
```

Example API endpoint:

```text
http://localhost:5000/api/vehicles
```

## 7. Available Commands

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm ci` | Install dependencies from lockfile |
| `npm run dev` | Start the development server |
| `npm run build` | Compile TypeScript into JavaScript |
| `npm start` | Start the compiled application, if configured |

**Note:** Ensure the database connection is successful before testing the APIs. The development server should be restarted whenever environment variables are modified.
