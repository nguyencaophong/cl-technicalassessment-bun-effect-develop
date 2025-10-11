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
git clone git@github.com:nguyencaophong/cl-technicalassessment-bun-effect-develop.git
cd cl-technicalassessment-bun-effect-develop

# Install dependencies
bun install

# Setup git hooks (optional)
bun run prepare
```

## Configuration

### Environment Variables

Create `.env` file:

```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=dogs_db
DOG_API_KEY=your_key_here
```

Add API key to `.env`:
```env
DOG_API_KEY=your_key_here
```

Get free key from: https://thedogapi.com/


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

## Advanced Filtering & Sorting

The `/breeds` endpoint supports powerful filtering and sorting capabilities:

### Query Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `page` | number | Page number (default: 1) | `page=2` |
| `limit` | number | Results per page (1-100, default: 25) | `limit=50` |
| `name` | string | Search by breed name (case-insensitive) | `name=retriever` |
| `breed_group` | string | Filter by breed group | `breed_group=sporting` |
| `origin` | string | Filter by origin country | `origin=england` |
| `temperament` | string | Filter by temperament | `temperament=friendly` |
| `sort` | string | Sort field: `id`, `name`, `breed_group` | `sort=name` |
| `order` | string | Sort order: `asc`, `desc` (default: asc) | `order=desc` |

### Usage Examples

**Basic pagination:**
```bash
curl "http://localhost:3000/breeds?page=1&limit=10"
```

**Search by name:**
```bash
# Find all retrievers
curl "http://localhost:3000/breeds?name=retriever"

# Find terriers
curl "http://localhost:3000/breeds?name=terrier"
```

**Filter by breed group:**
```bash
# Get all sporting breeds
curl "http://localhost:3000/breeds?breed_group=sporting"

# Get all herding breeds
curl "http://localhost:3000/breeds?breed_group=herding"
```

**Filter by origin:**
```bash
# Find breeds from England
curl "http://localhost:3000/breeds?origin=england"

# Find breeds from Germany
curl "http://localhost:3000/breeds?origin=germany"
```

**Combine filters:**
```bash
# English sporting breeds
curl "http://localhost:3000/breeds?breed_group=sporting&origin=england"

# Friendly terriers
curl "http://localhost:3000/breeds?name=terrier&temperament=friendly"
```

**Sorting:**
```bash
# Sort by name (A-Z)
curl "http://localhost:3000/breeds?sort=name&order=asc"

# Sort by name (Z-A)
curl "http://localhost:3000/breeds?sort=name&order=desc"

# Sort by breed group
curl "http://localhost:3000/breeds?sort=breed_group"
```

**Advanced queries:**
```bash
# Get page 2 of English sporting breeds, sorted by name
curl "http://localhost:3000/breeds?breed_group=sporting&origin=england&sort=name&page=2&limit=10"

# Search retrievers, sort by name descending
curl "http://localhost:3000/breeds?name=retriever&sort=name&order=desc"
```

### Response Format

```json
{
  "data": [
    {
      "id": 123,
      "name": "Golden Retriever",
      "breed_group": "Sporting",
      "origin": "Scotland",
      "temperament": "Intelligent, Friendly, Devoted",
      ...
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 25,
    "total": 100,
    "totalPages": 4
  },
  "filters": {
    "name": "retriever",
    "sort": "name",
    "order": "asc"
  }
}
```

**Note:** The `filters` field in the response shows which filters were applied, helping you verify your query.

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


## Features

- RESTful API with functional programming (Effect-TS)
- MongoDB integration with connection pooling
- Image upload with file validation
- **Advanced filtering & search** (by name, breed_group, origin, temperament)
- **Flexible sorting** (by id, name, breed_group with asc/desc order)
- Pagination support with query validation
- Auto-generated OpenAPI 3.X specification
- Code quality tools (ESLint, Prettier, Husky)
- Auto-restart in development
- Type-safe schema validation
- Proper error handling
- Resource management (auto cleanup)

## Development Journey

### Timeline & Approach

**Total Time Invested:** ~12 hours (October 11, 2025, 08:19 - 20:55)  
**Actual Coding Time:** ~8-10 hours (excluding breaks)

### Phase 1: Foundation Setup (08:19 - 10:09) - ~2 hours

**08:19 - Project Initialization**
- Setup Bun project structure
- Configure TypeScript with strict mode
- Install Effect-TS core dependencies (`effect`, `@effect/platform`, `@effect/platform-bun`)
- Configure tsconfig.json for Effect language service

**10:08 - Code Quality Infrastructure**
- Setup ESLint with TypeScript support
- Configure Prettier for consistent formatting
- Implement Husky pre-commit hooks
- Add lint-staged for staged files checking
- **Challenge:** Ensuring Bun compatibility with git hooks

**10:09 - MongoDB Infrastructure**
- Setup MongoDB connection service using Effect
- Implement connection pooling
- Create reusable MongoDBService layer
- **Key Decision:** Used Effect Context for dependency injection

### Phase 2: Core Features (10:09 - 11:27) - ~1.5 hours

**10:59 - Breeds Import Feature**
- Implement DogApiClient service to fetch breeds from TheDogAPI
- Create BreedRepo service with MongoDB operations
- Handle API authentication with x-api-key header
- Batch processing for large datasets (20 breeds per batch)
- **Challenge:** Mapping API response to internal schema
- **Learning:** Effect's promise handling with E.promise()

**11:27 - Breeds API Endpoints**
- Implement GET /breeds with pagination
- Add GET /breeds/:id endpoint
- Create Effect Schema for request validation
- Setup HttpApi with @effect/platform
- **Key Achievement:** Type-safe pagination (page, limit with validation)
- **Challenge:** Understanding HttpApiEndpoint patterns

### Phase 3: Image Management (14:23 - 16:48) - ~2.5 hours

**14:23 - Image Upload Implementation**
- Create FileStorage infrastructure (save/delete/read operations)
- Implement multipart/form-data handling
- Add file validation (type, size, extensions)
- Attach images to breeds via BreedRepo
- **Challenges:**
  - Working with Bun's multipart form handling
  - File path resolution in Effect context
  - Proper cleanup of old images before upload

**16:02 - Enhanced API & Static Serving**
- Add DELETE /breeds/:id/image endpoint
- Implement static image serving with proper Content-Type
- Create comprehensive error messages
- **Learning:** Effect error handling patterns (E.fail, E.mapError)

**16:40 - MIME Type Support**
- Add getMimeType helper for different image formats
- Configure proper HTTP headers (Content-Type, Cache-Control)
- Support for JPEG, PNG, WEBP formats

**16:47 - Image Retrieval API**
- Implement GET /images/:id/get-by-id for metadata
- Add GET /images/random endpoint with configurable limit
- MongoDB aggregation for random sampling

**16:48 - Bug Fixes**
- Fixed image URL handling (string vs URL object)
- Corrected image serving path resolution

### Phase 4: DevOps & Documentation (20:37 - 20:55) - ~1 hour

**20:37 - Final API Refinements**
- Enhanced error handling across all endpoints
- Improved pagination validation (page > 0, limit 1-100)
- Added edge case handling for empty datasets

**20:39 - Docker Compose Setup**
- Created docker-compose.yaml for MongoDB
- Configured persistent volume for data
- Setup for easy reviewer testing

**20:47 - Environment Configuration**
- Created .env.example template
- Documented all required environment variables
- Added clear instructions for API key setup

**20:52 - Docker Compose Fix**
- Corrected volume mount paths
- Fixed MongoDB connection string

**20:55 - Documentation**
- Comprehensive README with all endpoints
- API documentation with examples
- Architecture explanation
- Setup instructions



**Most Challenging:** Understanding and implementing Effect's service composition and layer system  
**Most Rewarding:** Clean, type-safe error handling that eliminates entire classes of bugs  
**Key Takeaway:** Effect-TS significantly improves code quality but requires investment in learning functional patterns
