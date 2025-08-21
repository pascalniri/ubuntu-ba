# Ubuntu Health Backend

A NestJS-based backend service for the Ubuntu Health platform.

## Prerequisites

- Node.js (v20 or later)
- Docker and Docker Compose
- Git

## Local Development Setup

1. Clone the repository:
```

After modifying `prisma/schema.prisma` (e.g. adding Goals of Care or Treatments models):
```bash
git clone <repository-url>
cd ubuntu-health-backend
```

2. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

3. Start the development environment:
```bash
docker compose -f docker-compose.dev.yml up --build
```

This will:
- Start a PostgreSQL database
- Build and start the API service
- Enable hot-reloading for development
- Set up the database with the correct schema

The application will be available at `http://localhost:3000` by default or at the port specified in .env

## Development Workflow

- The application runs in development mode with hot-reloading enabled
- Any changes to the source code will automatically trigger a rebuild
- The database is persisted between restarts using a Docker volume
- API documentation is available at `http://localhost:3000/api`

## Database Management

The development database is accessible at:
- Host: localhost
- Port: 5432
- Database: dev_db
- Username: postgres
- Password: postgres

To run database migrations:
```bash
# Inside the container
docker compose -f docker-compose.dev.yml exec api npx prisma migrate dev

# Or locally (if you have prisma installed)
npx prisma migrate dev
```

### Seeded Data

The database comes pre-seeded with the following data:

#### Facilities
10 healthcare facilities across Rwanda, including:
- Kigali Central Hospital (Referral Hospital)
- Butaro District Hospital
- Kibagabaga Hospital
- Ruhengeri Referral Hospital
- And more...

#### Admin User
Default admin credentials:
- Email: admin@ubuntuhealth.org
- Password: Admin@123
- Role: Admin
- Assigned to the first facility

#### Sample Patients
Three sample patients with different scenarios:
1. John Doe
   - Rwandan citizen with National ID
   - Urban resident in Kigali
   - Teacher by profession

2. Marie Uwimana
   - Rwandan citizen with Passport
   - Urban resident in Kigali
   - Nurse by profession

3. Ahmed Mohammed
   - Refugee from Burundi
   - Rural resident in Mahama camp
   - Farmer by profession

To seed the database:
```bash
npm run prisma:seed
```

## Running Tests

To run tests in a containerized environment:
```bash
docker compose -f docker-compose.test.yml up --build --exit-code-from test
```

## Available Scripts

- `npm run start:dev` - Start the application in development mode
- `npm run build` - Build the application
- `npm run test` - Run tests
- `npm run test:cov` - Run tests with coverage
- `npm run test:debug` - Run tests in debug mode
- `npm run test:e2e` - Run end-to-end tests
- `npm run lint` - Run linting
- `npm run format` - Format code using Prettier

## Project Structure

```
src/
├── auth/           # Authentication and authorization
├── facilities/     # Facility management
├── lookups/        # Lookup data (countries, etc.)
├── prisma/         # Database configuration and migrations
└── main.ts         # Application entry point
```

## Contributing

1. Create a new branch for your feature
2. Make your changes
3. Run tests and ensure they pass
4. Submit a pull request

## License

[Your License Here]


### TODOS:
- Add roles in the db
- Seed the first superuser

### Recent Schema Change (Aug 2025)
Added optional `category` field to `Treatment` model. After pulling changes run:

```bash
npx prisma migrate dev --name add_treatment_category
npx prisma generate
```
If the migration already exists in repo just run `npx prisma generate`.
