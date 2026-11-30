# Retail Price & Margin Calculator

A lightweight browser-based retail pricing tool. Calculate a recommended list price from unit purchase cost and target gross margin, then model customer discounts, realised margin and total gross profit for a planned quantity.

## Run locally

Clone or download the repository and open `index.html` in a modern browser. No build step, server, account or external dependency is required.

## Inputs

- Product name
- Unit purchase cost in PKR
- Target gross margin percentage
- Customer discount percentage
- Planned units

The calculator uses gross margin = (selling price - unit cost) / selling price. It calculates list price as unit cost / (1 - target margin), then applies the discount and reports the resulting realised margin and gross profit.

## Scope

This is an offline planning calculator, not an accounting system or live point-of-sale integration. It uses browser-side calculations and does not save customer or business data. Validate prices, taxes, fees and local business requirements before using results operationally.

Adapted from [Operations Lab](https://github.com/shajeersheikh/operations-lab). Uses simplified calculations and sample data. Apache License 2.0.
