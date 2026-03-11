# Renewable Energy Project Finance Model

Interactive financial modeling tool for evaluating the viability of utility-scale renewable energy projects in the US market. Supports **Solar PV**, **Onshore Wind**, and **Battery Energy Storage Systems (BESS)**.

## Features

- **Technology Comparison** -- Switch between Solar, Wind, and BESS with industry-standard default assumptions
- **Real-Time Financial Metrics** -- Levered/Unlevered IRR, NPV, LCOE, DSCR, payback period, cash-on-cash returns
- **Waterfall Charts** -- Cash flow waterfall, capital structure (sources & uses), and tax benefit allocation
- **Time Series Analysis** -- Annual cash flows, debt balance, energy production with degradation, revenue breakdown
- **Sensitivity Analysis** -- Tornado charts showing parameter impact on returns, scenario comparison (base/upside/downside)
- **Pro-Forma Tables** -- Full annual financial statements, debt amortization schedules, depreciation tables
- **IRA Tax Incentives** -- ITC/PTC modeling with domestic content, energy community, and low-income bonus adders
- **Tax Equity** -- Partnership flip structure with configurable pre/post-flip allocations

## Financial Methodology

The model implements standard project finance practices for renewable energy:

- **Revenue**: PPA contracts with escalation, merchant exposure, REC credits, capacity payments
- **Cost Structure**: Component-level CapEx breakdown, escalating OpEx by category
- **Tax Benefits**: ITC/PTC election per the Inflation Reduction Act, 5-year MACRS depreciation, bonus depreciation
- **Financing**: DSCR-constrained debt sizing with mortgage-style or sculpted amortization
- **Tax Equity**: Partnership flip structure with yield-based flip trigger
- **Waterfall**: Full payment cascade from gross revenue through sponsor equity distributions

Default assumptions are calibrated against NREL Annual Technology Baseline (2024), EIA generator cost data, and Lazard LCOE+ benchmarks.

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
git clone https://github.com/wc-power/finance-modeling.git
cd finance-modeling
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Docker

```bash
docker compose up --build
```

The app will be available at [http://localhost:3000](http://localhost:3000).

### Build for Production

```bash
npm run build
```

Static files are output to the `out/` directory and can be served by any static file server or CDN.

## Tech Stack

- **Next.js** (App Router) with static export
- **TypeScript** throughout
- **shadcn/ui** component library with Tailwind CSS
- **Recharts** for standard charts, **Plotly.js** for waterfall charts
- **Zustand** for state management
- **React Hook Form** + **Zod** for input validation

## Data Sources

- [NREL Annual Technology Baseline (ATB) 2024](https://atb.nrel.gov/electricity/2024/)
- [EIA Electric Generator Cost Data](https://www.eia.gov/electricity/generatorcosts/)
- [Lazard Levelized Cost of Energy+ (2025)](https://www.lazard.com/research-insights/levelized-cost-of-energyplus/)
- [EPA IRA Tax Incentive Summary](https://www.epa.gov/green-power-markets/summary-inflation-reduction-act-provisions-related-renewable-energy)

## License

MIT
