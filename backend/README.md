# Aurevia Bank API

Spring Boot 3 / Java 21 API for a portfolio banking simulation. It uses PostgreSQL, Flyway-managed schema migrations, BCrypt passwords, and stateless JWT authentication. It does not connect to payment networks or move real money.

## Local setup

1. Create a PostgreSQL database named `aurevia_bank`.
2. Copy `.env.example` values into your shell or IDE run configuration and replace the local database password and JWT secret. The JWT secret must contain at least 32 bytes.
3. Start the API from the project root with `mvn -f backend/pom.xml spring-boot:run`.
4. Run backend checks with `mvn -f backend/pom.xml test`.

Flyway applies versioned schema scripts at startup; Hibernate validates the resulting schema instead of mutating it.
The health endpoint is `/actuator/health`; it returns status only.

## API outline

| Method | Path | Authentication |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/profile` | Bearer JWT |
| GET, POST | `/api/accounts` | Bearer JWT |
| GET | `/api/accounts/{id}`, `/api/accounts/{id}/balance` | Bearer JWT |
| POST | `/api/accounts/{id}/deposit`, `/api/accounts/{id}/withdraw` | Bearer JWT |
| POST | `/api/transfers` | Bearer JWT |
| GET | `/api/transactions` | Bearer JWT |

Account creation expects `{"accountType":"SAVINGS"}` or `{"accountType":"CURRENT"}`. Deposit and withdrawal expect `{"amount":25.00}`. Transfer expects `{"senderAccountId":1,"receiverAccountNumber":"AUR...","amount":25.00}`. Successful registration/login returns a bearer token and profile; send the token as `Authorization: Bearer <token>` for private routes.

Transfers lock both account rows in a consistent ID order and update the balances and ledger record in one database transaction.

## Render deployment

Use the root `render.yaml` Blueprint or deploy the `backend/Dockerfile`. Configure `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` from the Render PostgreSQL service; set `JWT_SECRET` to a generated secret of at least 32 bytes and `CORS_ALLOWED_ORIGINS` to the exact deployed frontend origin. Keep `DDL_AUTO=validate` and do not commit production credentials.
