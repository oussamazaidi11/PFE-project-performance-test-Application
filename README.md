# Advanced Web Performance Testing Platform

A robust, containerized environment for building, monitoring, and stress-testing high-performance web applications. This platform integrates a FastAPI backend with modern observability and load-testing tools to provide a comprehensive developer experience.

## 🏗️ Architecture Overview

The system follows a microservices-inspired architecture, orchestrated via Docker Compose for easy deployment and scalability.

### 1. Backend (`/backend`)
Built with **FastAPI**, the backend is designed for high performance and modularity.

#### Directory Structure Breakdown:
- **`app/`**: The main application package.
  - **`main.py`**: Entry point of the application where the FastAPI instance is initialized.
  - **`core/`**: Contains global settings and logic.
    - `config.py`: Environment variable management and global constants.
    - `database.py`: Database engine initialization and session management.
  - **`models/`**: Defines the database schema using SQLAlchemy models.
    - `test.py`: Example model for performance test records.
  - **`schemas/`**: Pydantic models for data validation, serialization, and API documentation.
    - `test.py`: Request and response schemas for test data.
  - **`api/`**: The routing layer.
    - **`routes/`**: Granular route definitions.
      - `health.py`: Liveness/readiness probes for orchestration.
      - `tests.py`: Endpoints for managing and triggering performance tests.
- **`requirements.txt`**: Lists Python dependencies (`fastapi`, `uvicorn`, `sqlalchemy`, etc.).
- **`Dockerfile`**: Containerization instructions for the backend service.

### 2. Infrastructure (`/infra`)
The spinal cord of the platform, providing observability and persistence.
- **PostgreSQL**: Reliable relational storage for application data.
- **Prometheus**: Time-series database for collecting and storing real-time metrics.
- **Grafana**: Advanced visualization dashboard for monitoring system health and performance trends.

### 3. Load Testing (`/load-testing`)
A dedicated suite for performance validation.
- **Locust**: A distributed, scalable load-testing tool.
- **Master-Worker Pattern**: Configured to run in a master-worker configuration within Docker, allowing for massive simulated user traffic.

---

## 🚀 Key Use Cases

### Performance Benchmarking
Measure how code changes impact response times and throughput. By running Locust tests against specific endpoints, you can identify bottlenecks before they reach production.

### Real-time Observability
Gain deep insights into system behavior. Monitor database connection pools, CPU/Memory usage, and request latency through the Prometheus and Grafana integration.

### Scalability Testing
Simulate high-concurrency scenarios using the Locust worker nodes to determine the breaking point of your services.

### Development Sandbox
A "plug-and-play" repository for testing new backend features in a controlled environment that mimics production-level monitoring.

---

## 🛠️ Getting Started

To spin up the entire stack:

```bash
docker compose -f infra/docker-compose.yml up --build
```

### Accessing the Services:
- **FastAPI Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Locust UI**: [http://localhost:8089](http://localhost:8089)
- **Prometheus**: [http://localhost:9090](http://localhost:9090)
- **Grafana**: [http://localhost:3000](http://localhost:3000) (Default user/pass: `admin`/`admin`)