# FraudStream — event-driven ecommerce fraud review

An educational, synthetic-data portfolio proof of concept; not a production deployment, PCI DSS certification, payment processor, or recommendation engine. No real customer identity, payment credentials, device fingerprints, or card data are accepted.

## What runs where

- **Public portfolio demo:** React + TypeScript browser simulation. Press Normal order, Suspicious session, or Chargeback lifecycle to generate sample events. The page uses the same pure decision/projection logic as the server; it does **not** connect to Kafka, Postgres or a live merchant.
- **Local full-stack lab:** NestJS REST API, KafkaJS producer/consumer with an actual Apache Kafka broker, and embedded PostgreSQL (PGlite) storing events, case projections and audit entries. This lets you learn the SQL/data layer without installing a separate Postgres service. The frontend can also query and publish through the local API. A real high-volume service would use an independently deployed Postgres cluster, migrations and connection pooling.

```text
                  +--- strict event schema / merchant scope / ingest token
Client -> POST /api/events (NestJS) -> Kafka .events.v1
                                           | keyed by merchant:customer
                                           v
                              Kafka consumer / validation
                                |         | invalid/conflict
                                |         +--> .invalid.v1 (digest only)
                                v
                          PostgreSQL transaction
                         events + cases + audit
                                |
                    GET /api/cases & /api/events
                                |
                           React review queue
```

## Run locally

Use Node.js 24+ and either Docker Compose or an existing Kafka cluster. Java 17+ is enough for a local Apache Kafka distribution; see the [Kafka quickstart](https://kafka.apache.org/44/getting-started/quickstart/). Start the included single-broker Docker setup:

```sh
docker compose up -d
npm ci
npm run test
npm run build
KAFKA_BROKERS=127.0.0.1:19092 npm run test:kafka
ANALYST_TOKEN=local-analyst INGEST_TOKEN=local-ingest npm start
```

Open http://127.0.0.1:8080, flip Local live API mode, enter the two distinct **local demo tokens**, and run scenarios. Tokens stay in memory. The API is bound to loopback; never expose this configuration publicly. Environment options: `DATA_DIR` (defaults to ./data), `KAFKA_BROKERS`, `TOPIC_PREFIX`, `PORT`, `ANALYST_TOKEN`, `INGEST_TOKEN`.

API:
- GET /api/health — readiness after dependencies initialize.
- POST /api/events — ingest token, strict schema, demo merchant scope; HTTP 202 means broker acknowledgement, not a completed fraud decision.
- GET /api/events, GET /api/cases — analyst token; returns up to 100 newest records for the demo merchant.

## Backend design and trade-offs

The event envelope has `eventId`, `merchantId`, `customerId`, event-clock `occurredAt` and `schemaVersion`. Payloads are tagged union types: identity signal, behavior signal, order placed, chargeback opened. The partition key is merchant + customer so events for a customer route to the same partition. Ordering is per partition, not global. A chargeback may arrive before its order; the projection recomputes from event history and uses occurredAt for earlier signals. The rules are deliberately simple, explainable examples, **not actual fraud detection thresholds**.

At-least-once delivery: Kafka commits offset after the handler completes; if a crash occurs after database commit but before offset commit, redelivery hits the database unique event key. The event, projection and audit insert happen atomically. A changed payload with same event ID is a conflict, not silently overwritten. Invalid messages go to a quarantine topic with reason, source offset and SHA-256 digest (no raw payload). The demo does not claim exactly-once across Kafka and DB; duplicate quarantine messages are possible after an offset retry. Never log full payment/customer data.

The read model has a composite primary key (merchant, order) and a B-tree index (merchant, occurredAt DESC); retrieval uses explicit merchant scope, parameter binding, sorted bounded results. The event history index (merchant, customer, occurredAt) supports event-clock reconstruction. Replaying all history for one customer is simple but grows with volume; a production system would use bounded windows, materialized signal state, keyset pagination, dead-letter retry policy and a benchmark on realistic workloads. Use EXPLAIN (ANALYZE, BUFFERS) only in a test database.

Security: distinct role tokens with constant-time comparison, scope enforced server side, strict validation rejects unknown fields, 16 KB JSON limit, parameterized SQL, no CORS opening, no raw sensitive info, no automatic charge blocking/refunds. Demo tokens and merchant mapping are not production auth. Production requires TLS/SASL, broker ACLs, identity provider/JWT or mTLS, tenant authorization, rate limiting, encryption/retention, audit ownership, secrets manager, threat modeling, monitoring and PCI applicability review.

## Walkthrough and interview practice

1. Read `src/domain.ts` and predict the result of each scenario.
2. Trace `src/api.ts` → `src/broker.ts` → `src/store.ts` → React.
3. Run the tests and explain why HTTP 202 is different from a completed decision.
4. Replay the same event ID. Why does the audit count stay unchanged? What happens after DB commit but before Kafka offset commit?
5. Explain how indexes and tenant predicates protect performance and scope. Design a keyset-paginated case endpoint with SQL parameters and tests.
6. Explain the production changes needed for durable outbox/idempotent publisher, schema registry, PII governance and multi-instance projection.

The POC is a learning artifact, not past employer work or proof of production Kafka expertise. See [NestJS Kafka docs](https://docs.nestjs.com/microservices/kafka) and [KafkaJS producer docs](https://kafka.js.org/docs/producing).
