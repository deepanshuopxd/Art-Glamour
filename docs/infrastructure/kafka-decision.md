# Kafka & Async Event Infrastructure Decision — Art Glamour

> **Last Updated:** 2026-12-16  
> **Decision Record:** ADR-001 (Initially evaluated in Phase 00; confirmed in Phase 08)  
> **Status:** **Deferred (Not Installed — Intentional Modular Monolith)**

---

## 1. Decision Summary

Art Glamour **does not include Apache Kafka or Redis** in the initial production release. The backend operates as a **NestJS 11 modular monolith** backed by transactional **PostgreSQL (Supabase)** tables.

---

## 2. Actual Implemented Mechanisms (Phase 08)

All lifecycle durability, state history, caching, and request protection requirements are handled without separate broker infrastructure:

1. **Order Lifecycle & Traceability:** Order status transitions, admin delivery estimate updates, and customer cancellation request decisions are recorded inside atomic PostgreSQL transactions across `Order`, `OrderStatusHistory`, `DeliveryEstimateHistory`, `CancellationRequest`, and `AuditLog`.
2. **Manual WhatsApp Showcase Flow:** Orders are confirmed personally over WhatsApp (`7060821370`) and created in `/admin` against a verified customer Gmail account. There are no automated payment-gateway webhook spikes or distributed saga races requiring message partitioning.
3. **Lightweight Caching & Throttling:** Public catalog responses use in-process `CatalogCacheService` invalidation on product/category/showcase writes, while API rate limiting runs through `@nestjs/throttler`.
4. **Cost & Ops Discipline:** Avoiding managed Kafka or ZooKeeper/KRaft brokers keeps recurring infrastructure costs near **\$0/month** during early growth and eliminates consumer-lag, dead-letter, and schema-registry maintenance overhead.

---

## 3. Clear Thresholds for Re-Evaluating Later

Introduce **Redis** or **Kafka / Outbox workers** only when one or more concrete thresholds are crossed:
- **Horizontal API Scaling (> 1 instance behind load balancer):** Move `@nestjs/throttler` and `CatalogCacheService` from in-memory to **Redis** so rate-limit counters and cache invalidation stay consistent across replicas.
- **High Asynchronous Fan-Out (> 5,000 orders/day or external courier/CRM/ERP webhooks):** Add a **PostgreSQL Transactional Outbox** table first, then publish domain events (`OrderCreated`, `OrderStatusUpdated`, `DeliveryEstimateUpdated`, `CancellationRequested`, `CancellationDecided`) to a durable queue/broker with idempotent consumer keys and dead-letter handling.
