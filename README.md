# StockLens

StockLens is a full‑stack stock analytics dashboard that combines a Node.js/Express backend, a PostgreSQL database, and a React frontend to provide real‑time market data, historical analytics, alerts, and watchlists.

## Features

- Real‑time stock price streaming via WebSockets
- Historical price charts with advanced analytics
- Watchlist and portfolio tracking
- Performance metrics and logging for stocks and alerts
- Demo data generator and SQL scripts to bootstrap a local database

## Project Structure

- `stock-analytics/backend` – Node.js/Express API server
  - `app.js` – main application entry point
  - `config/db.js` – database connection and configuration
  - `controllers/` – route handlers for stock and analytics endpoints
  - `models/` – database models for stocks, prices, aggregated metrics, and logs
  - `routes/` – Express route definitions
  - `services/` – business logic (analytics, alerts, data ingestion, WebSocket server)
  - `scripts/` – utilities such as demo data generation
- `stock-analytics/database` – SQL schemas, indexes, and sample data
- `stock-analytics/frontend` – React single‑page application (SPA)
  - `src/components/` – reusable UI components (charts, panels, selectors, watchlist, etc.)
  - `src/pages/` – dashboard pages
  - `src/hooks/` – custom hooks for API and WebSocket data
  - `src/services/api.js` – HTTP client for backend APIs
  - `src/styles/` – theme and responsive CSS

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm or yarn
- PostgreSQL (or a compatible SQL database if you adapt the config)

### Backend Setup

1. Navigate to the backend folder:
	```bash
	cd stock-analytics/backend
	```
2. Install dependencies:
	```bash
	npm install
	```
3. Create a `.env` file in `stock-analytics/backend` (if not already present) and configure at least:
	```env
	DB_HOST=localhost
	DB_PORT=5432
	DB_USER=your_username
	DB_PASSWORD=your_password
	DB_NAME=stocklens
	PORT=4000
	```
4. Initialize the database using the SQL files in `stock-analytics/database` (schema, indexes, and sample data).
5. Start the backend server:
	```bash
	npm start
	```

### Frontend Setup

1. Navigate to the frontend folder:
	```bash
	cd stock-analytics/frontend
	```
2. Install dependencies:
	```bash
	npm install
	```
3. Start the development server:
	```bash
	npm start
	```

By default, the frontend will proxy API requests to the backend (check `src/services/api.js` if you need to adjust URLs).

## Development Notes

- Use the demo data script in `stock-analytics/backend/scripts` and SQL files in `stock-analytics/database` to quickly populate your database.
- WebSocket configuration and alert logic live under `stock-analytics/backend/services`.
- Frontend charts and analytics panels are primarily implemented in `src/components` and `src/pages`.

## License

This project is for educational and internal use. Adapt and extend as needed for your own environments.