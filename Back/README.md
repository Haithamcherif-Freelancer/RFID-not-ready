# Smart Warehouse Management System — Backend API

> **Node.js + Express.js REST API** · ES Modules · JWT Auth · Role-Based Access Control

---

## Table of Contents

1. [Quick Start](#1-quick-start)
2. [Project Structure](#2-project-structure)
3. [What Ahmed Needs to Provide](#3-what-ahmed-needs-to-provide)
4. [Database Integration](#4-database-integration)
5. [MQTT Integration](#5-mqtt-integration)
6. [API Overview](#6-api-overview)
7. [Environment Variables Reference](#7-environment-variables-reference)
8. [Development Workflow](#8-development-workflow)
9. [Testing](#9-testing)

---

## 1. Quick Start

```bash
# 1. Enter the backend directory
cd Back

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env

# 4. Edit .env — fill in your values (see Section 3 & 7)
#    At minimum set: JWT_SECRET, CORS_ORIGIN

# 5. Start in development mode (auto-restart on save)
npm run dev
```

The API will start on **http://localhost:5000**

Health check: `GET http://localhost:5000/health`

> **Note:** The API will start and all routes will respond, but database calls will throw
> `"Repository not implemented"` errors until Ahmed provides the DB connection (Section 3).

---

## 2. Project Structure

```
Back/
├── server.js                    ← Entry point
├── .env.example                 ← Environment template
├── package.json
│
└── src/
    ├── app.js                   ← Express setup (middleware, routes)
    │
    ├── config/
    │   ├── app.config.js        ← Port, env, CORS
    │   ├── auth.config.js       ← JWT secret, expiry, bcrypt rounds
    │   ├── database.config.js   ← ⚠️ AHMED fills DB credentials
    │   └── mqtt.config.js       ← ⚠️ AHMED fills broker URL
    │
    ├── middleware/
    │   ├── authenticate.js      ← JWT verification → req.user
    │   ├── authorize.js         ← Role guard: authorize(['ADMIN'])
    │   ├── validate.js          ← express-validator runner
    │   ├── rateLimiter.js       ← Global + login rate limits
    │   ├── errorHandler.js      ← Global error catch-all
    │   └── notFoundHandler.js   ← 404 handler
    │
    ├── utils/
    │   ├── errors.js            ← AppError, NotFoundError, etc.
    │   ├── response.js          ← successResponse, paginatedResponse
    │   ├── logger.js            ← Winston logger
    │   ├── pagination.js        ← buildPagination, buildMeta
    │   ├── hash.js              ← hashPassword, comparePassword
    │   └── token.js             ← signToken, verifyToken
    │
    ├── integrations/
    │   └── mqtt/
    │       ├── mqttBoundary.js  ← ⚠️ STUB — real impl goes here
    │       ├── mqttTopics.js    ← ⚠️ Topic names (confirm with Ahmed)
    │       └── mqttPayloads.js  ← ⚠️ Payload schemas (confirm with Ahmed)
    │
    ├── routes/
    │   └── v1/
    │       └── index.js         ← Aggregates all module routers
    │
    └── modules/
        ├── auth/                ← Login, logout, me, change-password
        ├── users/               ← Admin user management
        ├── workers/             ← Warehouse worker profiles
        ├── warehouses/          ← Warehouses, zones, locations
        ├── inventory/           ← Stock levels per location
        ├── products/            ← Product catalog + RFID tags
        ├── categories/          ← Product categories
        ├── orders/              ← Order lifecycle management
        ├── picking/             ← Pick-to-Light session management
        ├── stock-movements/     ← Immutable stock audit log
        ├── logs/                ← Activity audit log
        ├── notifications/       ← In-app user notifications
        ├── reports/             ← Dashboard stats + analytics
        └── settings/            ← System configuration (admin only)
```

Each module contains 5 files following the same pattern:

| File | Responsibility |
|---|---|
| `*.routes.js` | Express Router + route definitions + middleware chain |
| `*.controller.js` | Thin HTTP layer (req → service → res) |
| `*.service.js` | Business logic and rules |
| `*.repository.js` | **Data access stubs (Ahmed wires these to the DB)** |
| `*.validator.js` | Input validation rules (express-validator) |

---

## 3. What Ahmed Needs to Provide

> This section is the handoff checklist between you and Ahmed Abida.

### 3.1 Database Credentials

Ahmed must give you these values to put in your `.env` file:

```env
DB_HOST=        ← Ahmed provides (e.g. 192.168.1.10 or localhost)
DB_PORT=        ← Ahmed provides (e.g. 3306 for MySQL, 5432 for PostgreSQL)
DB_NAME=        ← Ahmed provides (database/schema name)
DB_USER=        ← Ahmed provides (DB username)
DB_PASSWORD=    ← Ahmed provides (DB password)
DB_DIALECT=     ← Ahmed provides: mysql | mariadb | postgres
```

### 3.2 MQTT Broker Details

Ahmed must give you these values:

```env
MQTT_BROKER_URL=  ← Ahmed provides (e.g. mqtt://192.168.1.100:1883)
MQTT_USERNAME=    ← Ahmed provides (empty string if no auth)
MQTT_PASSWORD=    ← Ahmed provides (empty string if no auth)
```

Then set:
```env
MQTT_ENABLED=true
```

### 3.3 MQTT Topic Names — MUST CONFIRM WITH AHMED

Open `src/integrations/mqtt/mqttTopics.js` and confirm each topic string with Ahmed:

```js
// Current proposals — confirm these exact strings with Ahmed:
LED_COMMAND:    'warehouse/picking/led/command'
LED_CLEAR_ALL:  'warehouse/picking/led/clear-all'
RFID_SCAN:      'warehouse/rfid/scan'
RFID_WORKER:    'warehouse/rfid/scan/worker'
LED_ACK:        'warehouse/picking/led/ack'
DEVICE_STATUS:  'warehouse/system/status'
```

> ⚠️ Do NOT use these in production until Ahmed confirms they match his ESP32 firmware.

### 3.4 MQTT Payload Schemas — MUST CONFIRM WITH AHMED

Open `src/integrations/mqtt/mqttPayloads.js` and confirm the field names with Ahmed.

Key questions for Ahmed:
- What JSON fields does ESP32 send on an RFID scan? (`rfidTagId`? `uid`? `tag_id`?)
- What is the ESP32 device identifier field name?
- Does his firmware send timestamps, or should the backend timestamp on receipt?

### 3.5 Database Table/Column Names

Each repository file (`*.repository.js`) contains stub methods with this comment:

```
// ⚠️ AHMED'S DB INTEGRATION POINT
// Replace stub bodies with real ORM queries once Ahmed provides DB config
```

Ahmed must share:
- **Table names** for each entity (users, workers, warehouses, zones, locations, products, etc.)
- **Column names** per table
- **Foreign key naming convention** (e.g. `user_id` vs `userId`)

---

## 4. Database Integration

### Step-by-step once Ahmed provides credentials:

**Step 1:** Fill in `.env` with Ahmed's DB values.

**Step 2:** Install the ORM driver for Ahmed's DB engine:

```bash
# If Ahmed uses MySQL or MariaDB:
npm install sequelize mysql2

# If Ahmed uses PostgreSQL:
npm install sequelize pg pg-hstore
```

**Step 3:** Uncomment the Sequelize setup in `src/config/database.config.js`:

```js
import { Sequelize } from 'sequelize';

export const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host:    dbConfig.host,
    port:    dbConfig.port,
    dialect: dbConfig.dialect,   // 'mysql' | 'mariadb' | 'postgres'
    logging: dbConfig.logging ? console.log : false,
    pool:    dbConfig.pool,
  }
);
```

**Step 4:** Uncomment the DB connect call in `server.js`:

```js
import { sequelize } from './src/config/database.config.js';
await sequelize.authenticate();
logger.info('✅ Database connection established');
```

**Step 5:** Implement each `*.repository.js` file.

Example for `users.repository.js` — replace the stub with real Sequelize queries:

```js
// BEFORE (stub):
findById: async (id) => {
  throw new Error('usersRepository.findById — not implemented.');
},

// AFTER (real Sequelize — adapt to Ahmed's model name):
findById: async (id) => {
  return User.findOne({ where: { id, deletedAt: null } });
},
```

> Ahmed creates the Sequelize models (or provides them). You call them in repositories.

---

## 5. MQTT Integration

### Step-by-step once Ahmed provides broker details:

**Step 1:** Fill in `.env` MQTT variables. Set `MQTT_ENABLED=true`.

**Step 2:** Confirm topic names and payloads with Ahmed (Section 3.3 & 3.4).

**Step 3:** Install mqtt.js:

```bash
npm install mqtt
```

**Step 4:** Implement the real client in `src/integrations/mqtt/mqttBoundary.js`.

Replace the stub `publish` function with real mqtt.js code.
The file already contains the full commented implementation — just uncomment:

```js
// In mqttBoundary.js, uncomment:
import mqtt from 'mqtt';
let client = null;

export const connectMqtt = () => {
  client = mqtt.connect(mqttConfig.brokerUrl, { ... });
  // ...
};
```

**Step 5:** Add `mqttBoundary.connect()` call in `server.js` (already stubbed — just uncomment).

**Step 6:** Add inbound RFID event handler in `mqttBoundary.js`:

```js
client.on('message', async (topic, message) => {
  const payload = JSON.parse(message.toString());

  if (topic === MQTT_TOPICS.RFID_SCAN) {
    // Find matching active picking task by locationCode + rfidTagId
    // Auto-mark task as PICKED
    // Trigger LED OFF command
  }

  if (topic === MQTT_TOPICS.RFID_WORKER) {
    // Identify worker by rfidTagId
    // Auto-assign to active session at their location
  }
});
```

---

## 6. API Overview

**Base URL:** `http://localhost:5000/api/v1`

| Module | Base Path | Auth Required |
|---|---|---|
| Auth | `/auth` | Partial |
| Users | `/users` | ADMIN only |
| Workers | `/workers` | ADMIN, MANAGER |
| Warehouses | `/warehouses` | ALL (read), MANAGER+ (write) |
| Inventory | `/inventory` | ADMIN, MANAGER |
| Products | `/products` | ALL (read), MANAGER+ (write) |
| Categories | `/categories` | ALL (read), MANAGER+ (write) |
| Orders | `/orders` | ADMIN, MANAGER |
| Picking | `/picking` | ALL roles |
| Stock Movements | `/stock-movements` | ADMIN, MANAGER |
| Logs | `/logs` | ALL (own only for WORKER) |
| Notifications | `/notifications` | ALL |
| Reports | `/reports` | ADMIN, MANAGER |
| Settings | `/settings` | ADMIN only |

### Authentication

All protected endpoints require:
```
Authorization: Bearer <JWT_TOKEN>
```

Get a token via `POST /api/v1/auth/login`.

### Standard Response Format

**Success:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Paginated:**
```json
{
  "success": true,
  "data": [ ... ],
  "meta": { "page": 1, "limit": 20, "total": 150, "totalPages": 8 }
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Product not found",
    "details": []
  },
  "timestamp": "2026-11-18T20:00:00.000Z"
}
```

---

## 7. Environment Variables Reference

| Variable | Required | Default | Description |
|---|---|---|---|
| `NODE_ENV` | No | `development` | `development` or `production` |
| `PORT` | No | `5000` | API server port |
| `CORS_ORIGIN` | Yes | `http://localhost:5173` | Frontend URL allowed by CORS |
| `JWT_SECRET` | **Yes** | — | Long random secret for JWT signing |
| `JWT_EXPIRES_IN` | No | `8h` | Token lifetime (e.g. `8h`, `1d`) |
| `RATE_LIMIT_WINDOW_MS` | No | `900000` | Rate limit window in ms (15 min) |
| `RATE_LIMIT_MAX` | No | `100` | Max requests per window per IP |
| `LOGIN_RATE_LIMIT_MAX` | No | `10` | Max login attempts per window |
| `DB_HOST` | **Ahmed** | — | Database server host |
| `DB_PORT` | **Ahmed** | — | Database port |
| `DB_NAME` | **Ahmed** | — | Database name |
| `DB_USER` | **Ahmed** | — | Database username |
| `DB_PASSWORD` | **Ahmed** | — | Database password |
| `DB_DIALECT` | **Ahmed** | — | `mysql`, `mariadb`, or `postgres` |
| `MQTT_BROKER_URL` | **Ahmed** | — | Full MQTT broker URL |
| `MQTT_USERNAME` | **Ahmed** | — | MQTT auth username |
| `MQTT_PASSWORD` | **Ahmed** | — | MQTT auth password |
| `MQTT_CLIENT_ID` | No | `warehouse-backend-01` | MQTT client identifier |
| `MQTT_ENABLED` | No | `false` | Set to `true` after Ahmed confirms broker |

---

## 8. Development Workflow

### Start the server
```bash
npm run dev        # auto-restarts on file changes (Node.js --watch)
```

### Without Ahmed's DB (mock mode)

The repositories throw `"not implemented"` errors by default. To develop and test routes without Ahmed's DB:

You can temporarily replace any repository stub with an in-memory mock:

```js
// In any *.repository.js during development:
findAll: async (opts) => {
  // Temporary mock — REMOVE before wiring real DB
  return {
    rows: [{ id: '1', name: 'Mock Item' }],
    count: 1,
  };
},
```

This lets you develop and test controller/service logic before Ahmed's DB is ready.

### Logs

Application logs are written to:
- **Console:** Always (colorized in dev, JSON in production)
- **`logs/error.log`:** Errors only
- **`logs/combined.log`:** All levels

---

## 9. Testing

```bash
npm test          # Run all tests
npm run test:watch  # Watch mode
```

Tests live in `__tests__/` or `*.test.js` files alongside each module.

### Writing a test (example)

```js
// src/modules/products/__tests__/products.service.test.js
import { productsService } from '../products.service.js';
import { productsRepository } from '../products.repository.js';

// Mock the repository
jest.mock('../products.repository.js');

describe('productsService.getById', () => {
  it('throws NotFoundError when product does not exist', async () => {
    productsRepository.findById.mockResolvedValue(null);
    await expect(productsService.getById('non-existent-id', {}))
      .rejects.toThrow('Product not found');
  });
});
```

---

## Handoff Summary

| Item | Owner | Status |
|---|---|---|
| REST API architecture | You | ✅ Done |
| All module routes, controllers, services | You | ✅ Done |
| Validation and error handling | You | ✅ Done |
| JWT authentication | You | ✅ Done |
| RBAC authorization | You | ✅ Done |
| MQTT boundary stub | You | ✅ Done (stub) |
| Database credentials | **Ahmed** | ⏳ Pending |
| DB table/column names | **Ahmed** | ⏳ Pending |
| Repository implementations | You (after Ahmed) | ⏳ Pending |
| MQTT broker URL + credentials | **Ahmed** | ⏳ Pending |
| MQTT topic name confirmation | **Ahmed + You** | ⏳ Pending |
| MQTT payload schema confirmation | **Ahmed + You** | ⏳ Pending |
| Real MQTT client implementation | You (after Ahmed) | ⏳ Pending |
