<div align="center">

# Retail Price & Margin Calculator

**A retail pricing and profitability toolkit for selling prices, discount impact, gross margins, and break-even volume.**

![License](https://img.shields.io/badge/License-Apache--2.0-34d399?style=for-the-badge)
![Runtime](https://img.shields.io/badge/Runtime-Browser-111827?style=for-the-badge)
![Currency](https://img.shields.io/badge/Currency-PKR-0f766e?style=for-the-badge)

</div>

---

## Overview

A lightweight, offline browser calculator for exploring retail price and margin scenarios. Enter a unit purchase cost and target gross margin, then model the impact of a customer discount and planned sales quantity.

## Run locally

```bash
git clone https://github.com/shajeersheikh/retail-price-margin-calculator.git
cd retail-price-margin-calculator
```

Open `index.html` in a modern browser. No build step, installation, account, or external service is required.

## Additional tool: break-even volume planner

The break-even planner estimates how many units must be sold to cover fixed costs and how many are needed to reach a target operating profit. It uses contribution per unit (selling price minus variable cost) and assumes constant prices and costs for the period.

## Inputs

- Product name
- Unit purchase cost (PKR)
- Target gross margin (%)
- Customer discount (%)
- Planned quantity

The break-even planner additionally accepts selling price, variable cost, fixed costs, and target operating profit.

## Calculation logic

Gross margin is calculated as:

```text
Gross margin = (Selling price - Unit cost) / Selling price
```

The target list price is:

```text
List price = Unit cost / (1 - Target gross margin)
```

The calculator then applies the customer discount and reports the resulting realised margin and gross profit for the planned quantity.

A target gross margin must be below 100%. Check the calculator's input validation and rounding behaviour when testing boundary values.

## Scope and limitations

- Calculations run in the browser; customer and business data are not saved.
- This is a planning calculator, not an accounting system or live point-of-sale integration.
- Taxes, payment fees, returns, operating expenses, and other cost components are outside the stated calculation.
- Validate prices, taxes, fees, and local business requirements before using results operationally.

## Related work

Part of the [Operations Lab](https://github.com/shajeersheikh/operations-lab) project family.

## Feedback

Open an issue with synthetic inputs, the expected calculation, and the observed result.

## License

Released under the [Apache License 2.0](LICENSE).
