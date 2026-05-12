# 🧪 ChemLab Notebook

A web application for organizing and drawing chemical molecules. Create folder hierarchies to classify molecules, draw structures with a visual editor (Ketcher), and store them using SMILES notation in a MySQL database.

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **UI Components**: shadcn/ui (Radix UI)
- **Styling**: Tailwind CSS 3.4
- **Backend API**: Hono (served with `@hono/node-server`)
- **Database**: MySQL with Drizzle ORM
- **Molecule Editor**: Ketcher (ketcher-react + ketcher-standalone)
- **SMILES Visualization**: smiles-drawer

## Setup

### Prerequisites

- Node.js 18+
- MySQL 8+

### 1. Clone and install

```bash
git clone https://github.com/bernisoteloayala-sira/LabReactions.git
cd LabReactions
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and update with your MySQL credentials:

```bash
cp .env.example .env
```

Edit `.env`:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=chemlab
```

### 3. Create database and push schema

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS chemlab;"
npm run db:push
```

### 4. Run the application

Start both backend and frontend together:

```bash
npm run dev:all
```

Or separately:

```bash
# Terminal 1 - Backend (port 4000)
npm run dev:api

# Terminal 2 - Frontend (port 3000)
npm run dev
```

### 5. Open the app

Navigate to [http://localhost:3000](http://localhost:3000)

## Features

- **Folder Management**: Create, rename, delete folders with hierarchical nesting
- **Molecule Editor**: Visual molecular structure editor (Ketcher) with SMILES fallback
- **Molecule Preview**: Automatic 2D visualization from SMILES strings
- **SMILES Import/Export**: Copy and paste SMILES notation
- **CRUD Operations**: Full create, read, update, delete for molecules and folders

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/folders` | List all folders |
| POST | `/api/folders` | Create folder |
| PUT | `/api/folders/:id` | Rename folder |
| DELETE | `/api/folders/:id` | Delete folder (cascade) |
| GET | `/api/folders/:folderId/molecules` | List molecules in folder |
| POST | `/api/molecules` | Create molecule |
| PUT | `/api/molecules/:id` | Update molecule |
| DELETE | `/api/molecules/:id` | Delete molecule |
