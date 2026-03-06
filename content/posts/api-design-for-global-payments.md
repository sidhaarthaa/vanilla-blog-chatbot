---
title: "API design for global payments products"
slug: "api-design-for-global-payments"
excerpt: "How to model money movement APIs for resilience, auditability, and clear status transitions."
date: "2025-12-16"
category: "tech"
coverImage: "/assets/covers/cover-api-global-payments.svg"
author: "Sai Karthik"
published: true
---
Payment APIs should favor explicit state machines and immutable ledgers.

## Design principles
- Separate intent from settlement
- Encode state transitions explicitly
- Preserve immutable event history
- Keep response contracts stable
