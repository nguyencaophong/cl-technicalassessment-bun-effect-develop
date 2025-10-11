# Dog Breeds API

REST API for managing dog breeds with image upload capabilities. Built using Effect-TS and Bun runtime.

## Tech Stack

- Bun (Runtime)
- Effect-TS (Functional programming framework)
- MongoDB (Database)
- Effect Platform (HTTP server)
- Effect Schema (Validation)

## Quick Start

### Prerequisites

- Bun >= 1.0.0
- MongoDB >= 6.0 (or Docker)

### Installation

```bash
# Clone repository
git clone <repository-url>
cd CL-TechnicalAssessment-Bun-Effect-develop

# Install dependencies
bun install

# Setup git hooks (optional)
bun run prepare
```

### Option 1: Using Docker (Recommended)

```bash
# Start MongoDB with Docker Compose
docker-compose up -d

# Run application
bun run dev
```

Server will start at `http://localhost:3000`

### Initial Setup

Import breeds data from TheDogAPI:

```bash
curl -X POST http://localhost:3000/breeds/import
```

## API Documentation

Interactive Swagger UI: `http://localhost:3000/docs`

OpenAPI spec:
- JSON: `http://localhost:3000/docs/openapi.json`
- YAML: `http://localhost:3000/docs/openapi.yaml`

## API Endpoints

### Breeds

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/breeds?page=1&limit=25` | List breeds with pagination |
| GET | `/breeds/:id` | Get breed by ID |
| POST | `/breeds/import` | Import breeds from TheDogAPI |
| POST | `/breeds/:id/image` | Upload image for breed |
| DELETE | `/breeds/:id/image` | Delete breed image |
| GET | `/breeds/:id/image` | Get image metadata |

### Images

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/images/:filename` | View image in browser |
| GET | `/images/random?limit=20` | Get random images |

## Development

### Available Scripts

```bash
bun run dev          # Start with auto-restart
bun run start        # Start production
bun run lint         # Check code quality
bun run lint:fix     # Fix linting issues
bun run format       # Format code
bun run type-check   # TypeScript check
```

### Code Quality

Pre-commit hooks automatically run:
- ESLint
- Prettier
- TypeScript check

## Project Structure

```
src/
├── common/              # Constants, helpers, enums
├── infrastructure/      # MongoDB, file storage
├── service/            # Business logic (repositories)
├── http/               # API definitions & controllers
├── schema/             # Data schemas
└── index.ts           # Entry point
```

## Architecture

Effect-TS layered architecture:

```
Infrastructure (MongoDB, FileStorage)
         ↓
Services (Repositories, API clients)
         ↓
HTTP (Controllers, Routes)
```

Benefits:
- Dependency injection
- Type-safe error handling
- Composable and testable
- Automatic resource cleanup

## Configuration

### Environment Variables

Create `.env` file:

```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=dogs_db
DOG_API_KEY=your_key_here
```

## Edge Cases Handled

- Duplicate image upload (replaces old image)
- Invalid pagination (returns error with message)
- Concurrent uploads (atomic operations)
- Empty database (warning logs)
- File size validation
- File type validation

## Troubleshooting

### MongoDB connection failed

```bash
# Check MongoDB status
mongosh --eval "db.adminCommand('ping')"

# Or start with Docker
docker-compose up -d
```

### Port 3000 already in use

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Import fails with 403

Add API key to `.env`:
```env
DOG_API_KEY=your_key_here
```

Get free key from: https://thedogapi.com/

## Features

- RESTful API with functional programming (Effect-TS)
- MongoDB integration with connection pooling
- Image upload with file validation
- Pagination support
- Auto-generated OpenAPI 3.X specification
- Code quality tools (ESLint, Prettier, Husky)
- Auto-restart in development
- Type-safe schema validation
- Proper error handling
- Resource management (auto cleanup)
