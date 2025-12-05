# Smart Inventory & Expiry Management System

A full-stack application for tracking inventory and expiry dates, designed for small shops and home kitchens.

## Tech Stack

- **Backend**: Java 17, Spring Boot 3.x, PostgreSQL, Flyway, JWT Auth, Spring Scheduler.
- **Frontend**: React 18 (Vite), Zustand, Chart.js, Glassmorphism CSS.
- **DevOps**: Docker, Docker Compose.

## Features

- **User Auth**: Register/Login with JWT.
- **Inventory Management**: CRUD items, track expiry dates, locations.
- **Expiry Alerts**: Daily email alerts for items expiring in 7 days.
- **Waste Forecast**: Predicts potential waste based on expiring items.
- **Dashboard**: Visual stats and charts.
- **Import/Export**: CSV support.
- **Smart Suggestions**: "Use Soon" indicators.

## Setup & Run

### Prerequisites
- Docker & Docker Compose
- Java 17 (for local dev)
- Node.js 18+ (for local dev)

### Run with Docker (Recommended)

1. Build and start containers:
   ```bash
   docker-compose up --build
   ```
2. Access Frontend: `http://localhost:3000`
3. Access Backend API: `http://localhost:8080`

### Run Locally

#### Database
Ensure PostgreSQL is running and create a database `smartinventory`.

#### Backend
1. Navigate to `backend`:
   ```bash
   cd backend
   ```
2. Update `application.properties` with your DB credentials.
3. Run:
   ```bash
   mvn spring-boot:run
   ```

#### Frontend
1. Navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run dev server:
   ```bash
   npm run dev
   ```
4. Access at `http://localhost:5173`.

## API Usage (Examples)

**Register:**
```bash
curl -X POST http://localhost:8080/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Test User", "email":"test@example.com", "password":"password"}'
```

**Login:**
```bash
curl -X POST http://localhost:8080/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com", "password":"password"}'
```

**Get Items:**
```bash
curl -X GET http://localhost:8080/api/items \
     -H "Authorization: Bearer <YOUR_TOKEN>"
```

## Testing

**Backend:**
```bash
cd backend
mvn test
```

**Frontend:**
```bash
cd frontend
npm test
```

-------------------------------------------------------------------------------


📦 SmartInventory
Smart Inventory & Expiry Management System

Spring Boot (Java 17) + PostgreSQL + React + Docker + JWT Security

A full-stack production-ready application for small shops and home kitchens to track inventory, expiry dates, waste forecasts, notifications, and dashboards — all with a modern glassmorphism UI.

🚀 Features Overview
🔐 Authentication

Register & login with JWT-based authentication

Roles: ADMIN and USER

Optional email verification

Password hashing using BCrypt

📦 Inventory Management

CRUD for items:
name, category, quantity, unit, purchaseDate, expiryDate, location, notes, barcode(optional), imageUrl

CSV Import & Export

Validation & consistent error handling

⏰ Automated Scheduler (Daily)

Computes items expiring within 7 days

Sends email alerts using Spring Mail

Stores entries in notifications table

🔮 Waste Forecast (Next 30 Days)

Lightweight decay-based forecast model

Predicts “waste value” based on expiry probability

Fully documented in-code

📊 Dashboard

Chart.js visualization of:

Items by category

Expiring soon

Inventory value over time

🧠 Smart Suggestions

Alerts when adding items with short expiry:

“Use soon”

“Donate”

“Cook immediately”

🛠 Admin Panel

Manage all users

View global stats (global counts and waste forecast)

🎨 Glassmorphism UI

Translucent blurred sidebar

Pastel gradients

Mobile-friendly layout

CSS modules + theme variables (theme.css)

🐳 Dockerized

Backend (Spring Boot)

Frontend (React)

PostgreSQL

Docker Compose ready for deployment

🧪 Testing

Backend: JUnit + Mockito

Frontend: Jest + React Testing Library

CI: GitHub Actions workflow to run tests and build images

📂 Repository Structure
smartinventory/
│
├── backend/
│   ├── src/main/java/com/smartinventory/…
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   └── db/migration/ (Flyway migrations)
│   ├── pom.xml
│   ├── Dockerfile
│   └── README-backend.md (optional)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── styles/
│   │   │   ├── theme.css
│   │   │   └── glass.css
│   ├── package.json
│   ├── vite.config.js (or CRA config)
│   ├── Dockerfile
│
├── docker-compose.yml
├── docs/
│   └── API.md
└── README.md

🗄 Database Schema (Required)

users

id (PK) | email | password_hash | name | role | created_at


items

id (PK) | user_id (FK) | name | category | quantity | unit |
purchase_date | expiry_date | location | notes | barcode |
image_url | created_at | updated_at


notifications

id | user_id (FK) | item_id (FK) | type | message | sent_at | read_flag


waste_forecasts

id | user_id (FK) | date | predicted_waste_value

🛠 Backend Setup (Spring Boot 3.x)
✔ Requirements

Java 17+

Maven

PostgreSQL

(optional) Docker

▶ Run with Maven
cd backend
mvn clean install
mvn spring-boot:run

▶ Environment Variables / application.yml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/smartinventory
    username: smart
    password: inventory
  jpa:
    hibernate:
      ddl-auto: validate
jwt:
  secret: "YOUR256BITSECRET"
  expiration: 86400000
mail:
  host: smtp.gmail.com
  username: yourmail@gmail.com
  password: apppassword

▶ Seed Demo Data

On first run, Flyway migration V2__seed_demo_data.sql inserts:

1 demo user

50 items with random expiry dates

🖥 Frontend Setup (React 18 + Vite/CRA)
✔ Requirements

Node.js 18+

▶ Install & Start
cd frontend
npm install
npm run dev     # Vite
# or
npm start       # CRA

🎨 Styling (Glassmorphism Theme)
theme.css
:root {
  --glass-bg: rgba(255, 255, 255, 0.17);
  --glass-blur: blur(12px);
  --glass-border: rgba(255, 255, 255, 0.35);
  --gradient-bg: linear-gradient(135deg, #a8c0ff 0%, #fbc2eb 100%);
}


Apply to cards:

.card {
  background: var(--glass-bg);
  backdrop-filter: var(--glass-blur);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  padding: 1rem;
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}

⚙ API Endpoints Summary
🔐 Auth
Method	Endpoint	Description
POST	/api/auth/register	Create user
POST	/api/auth/login	Login, returns JWT
📦 Items
Method	Endpoint	Description
GET	/api/items	List items
POST	/api/items	Create item
PUT	/api/items/{id}	Update
DELETE	/api/items/{id}	Delete
POST	/api/items/import	Import CSV
GET	/api/items/export	Export CSV
🔔 Notifications
Method	Endpoint
GET	/api/notifications
PUT	/api/notifications/{id}/read
📊 Dashboard
Method	Endpoint
GET	/api/dashboard/stats
🤖 Scheduler & Waste Forecast Logic
Daily Scheduler

Runs at 02:00 AM

Queries items expiring within 7 days

Sends summary email to user

Saves record in notifications table

Forecast Algorithm (documented in code)

Simple decay model:

For each item:

daysToExpiry = days_between(today, expiryDate)
risk = max(0, 1 - (daysToExpiry / 30))
predictedWaste = risk * quantity


Sum for all items → next 30 days forecast.

🧪 Testing
Backend (JUnit + Mockito)

Run:

mvn test


Includes:

AuthServiceTest

ItemServiceTest

SchedulerServiceTest

WasteForecastServiceTest

Frontend (Jest + RTL)

Run:

npm test


Includes:

Login.test.jsx

InventoryList.test.jsx

ItemForm.test.jsx

🐳 Docker & Deployment
Build all images
docker-compose build

Start full stack
docker-compose up


Services:

backend → http://localhost:8080

frontend → http://localhost:3000

PostgreSQL → port 5432

🔄 CI/CD (GitHub Actions)

Workflow includes:

Install Java & Node

Run Maven tests

Run Jest tests

Build Docker images

(Optional) Push to registry

File: .github/workflows/ci.yml

📊 Example cURL Requests
Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@demo.com","password":"password"}'

Create Item
curl -X POST http://localhost:8080/api/items \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
        "name":"Milk",
        "category":"Dairy",
        "quantity":1,
        "unit":"L",
        "purchaseDate":"2025-01-01",
        "expiryDate":"2025-01-05"
      }'

Export CSV
curl -X GET http://localhost:8080/api/items/export \
  -H "Authorization: Bearer <token>" \
  -o items.csv

📝 Development Tips
Backend

Use @Validated for request DTOs

Use custom exceptions for clean error responses

Flyway auto-migrates on startup

Frontend

State managed via Zustand or Redux

Use Axios interceptors for JWT handling

All cards should use glass.css module

👤 Admin Demo Account
email: admin@demo.com
password: admin123

👤 User Demo Account
email: user@demo.com
password: user123

📘 License

MIT License