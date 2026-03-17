# Arch Health — Patient Checkout System Prototype

Interactive prototype and mockup for the Arch Health Patient Checkout & Point-of-Service Collections system, built for podiatry practices running on Medplum (FHIR-native EHR).

## Overview

This prototype demonstrates the unified checkout workflow described in the product spec. It covers all five charge categories (copay, coinsurance, cash-pay, DME, and OTC) in a single checkout screen with payment collection, receipt generation, and end-of-day reconciliation.

## Screens

- **Dashboard** — Daily collections summary, pending checkouts queue, recent transactions, payment method breakdown
- **Checkout** — Full checkout workflow with visit summary, charges breakdown, balance summary, DME dispensing confirmation, and provider product recommendations
- **Payment Collection** — Payment method selection (card, cash, check, HSA/FSA), split payment support, payment allocation preview, and payment plan setup
- **Receipt** — Itemized receipt with insurance-billed services, cash-pay charges, OTC products, tax, and payment details
- **DME Inventory** — Equipment catalog with HCPCS codes, stock levels, reorder thresholds, and pricing (insurance vs. retail)
- **Reports** — Collection rate trends, category breakdowns, coinsurance accuracy metrics, top DME items, and staff performance

## Running Locally

Open `index.html` in any modern browser. No build step or server required — the prototype is built with vanilla HTML, CSS, and JavaScript.

```
open index.html
```

## Tech Stack

- HTML5 / CSS3 / Vanilla JavaScript
- Inter font (Google Fonts)
- No external dependencies or frameworks

## Product Spec

See the full product specification in the `/uploads` directory or refer to the original document: *Arch Health - Patient Checkout System Product Spec*.
