# Retention Insights Dashboard

> **A founder-grade customer retention analytics tool** — not a demo app. Built to answer the real business questions a product manager or SaaS founder cares about: Why are customers leaving, which segments are highest risk, how long do they stay, and what should we do about it?

---

## Business Problem

Subscription businesses lose significant monthly recurring revenue to churn that could have been prevented. The challenge is identifying *which* customers are at risk, *when* they tend to leave, and *what* specific actions to take. Generic dashboards show you a churn rate. This tool shows you the root causes.

**Core questions this dashboard is designed to answer:**
1. **Why are customers leaving the platform?** — Ranked churn driver analysis by segment
2. **Which segments are most likely to churn?** — Contract type, service tier, billing method, and any categorical field in your CSV
3. **How long do customers typically stay active?** — Cohort retention heatmap + tenure distribution at churn
4. **What actions can improve customer retention?** — Data-derived, founder-framed operational playbooks

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| **React 18 + Vite** | UI framework and lightning-fast dev server |
| **TypeScript** | Type-safe analytics computations |
| **Tailwind CSS** | Utility-first styling (light-mode, high-density analytics design) |
| **Recharts** | Bar charts and data visualizations |
| **PapaParse** | Client-side CSV parsing — no backend, no data upload |
| **Framer Motion** | Snappy transition animations |
| **Lucide React** | Crisp, modern icon set |

**All data stays in your browser.** No server calls, no uploads, no data leaves your machine.

---

## Running Locally

```bash
# 1. Clone the repository
git clone https://github.com/arikrishna-03/Data-Science-Analytics-Task-2
cd FUTURE_DS_02

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173)

To build for production:

```bash
npm run build
```

---

## How to Use

### Step 1: Upload CSV
Drag and drop any customer subscription CSV file (Telco churn, SaaS churn, e-commerce subscriptions, etc.), or click **Load Sample Dataset** to try the bundled Telco Churn data immediately.

### Step 2: Map Columns
The engine automatically detects the following columns from your headers using fuzzy matching:

| Field | Matched Headers |
|-------|----------------|
| **Churn Flag** | `Churn`, `Exited`, `Left`, `Status`, `Cancelled`, `ChurnFlag` |
| **Tenure** | `Tenure`, `Months`, `MonthsActive`, `Period`, `Duration` |
| **Monthly Charges** | `MonthlyCharges`, `Spend`, `Rate`, `Revenue`, `MonthlyAmount` |
| **Total Charges** | `TotalCharges`, `TotalSpend`, `TotalRevenue` |
| **Customer ID** | `CustomerID`, `ID`, `UID`, `ClientID` |
| **Signup Date** | `SignupDate`, `CreatedAt`, `JoinDate`, `Registered` |

If detection is wrong, use the dropdown overrides in the **Column Mapping** screen.

Categorical columns (contract type, service type, payment method, region, etc.) are auto-detected by finding columns with **2–15 unique values** and added as filterable segments.

### Step 3: Explore the Dashboard
The dashboard is organized into:
- **Executive Summary** — A 4–6 sentence business brief covering health, biggest risk, and biggest opportunity
- **KPI Strip** — Churn rate, retention rate, average tenure, MRR leakage, and estimated LTV
- **Cohort Retention Heatmap** — The core analytical feature (see below)
- **Lifetime & LTV Analysis** — Average tenure, where the highest drop-off occurs, and CLV
- **Ranked Churn Drivers** — Segments ordered by excess churned accounts over baseline
- **Founder's Retention Playbook** — Operational recommendations tied to actual data findings
- **Customer Explorer Table** — Sortable, filterable customer-level records with CSV export

---

## How the Cohort Retention Heatmap Works

This is the most technically rigorous part of the project. Here's how the percentages in each cell are calculated:

### Cohort Grouping
Each customer is assigned a **cohort month** — the month they signed up. If a `SignupDate` column is provided, it uses the real date. If not, it **simulates** the signup date by subtracting `tenure` months from an anchor date (the dataset reference date), which allows cohort analysis even for datasets without explicit date fields.

### Eligibility & Censoring
For a cohort at **Month M**, only customers whose observation window is ≥ M are counted in the denominator. This prevents survivorship bias — a customer who only has 3 months of data cannot fairly be counted at Month 6.

```
Eligible at Month M = customers whose observation window >= M
```

### Retention Status
A customer is considered **retained at Month M** if:
- They are **active** (not churned) AND their tenure ≥ M
- OR they **did churn**, but their tenure at churn > M (meaning they survived past that month)

```
Retained at Month M = Active customers with tenure >= M
                    + Churned customers with churn tenure > M
```

### The Formula
```
Retention Rate at Month M = (Retained at Month M) / (Eligible at Month M) × 100
```

**Example interpretation:** A cell showing `72%` in the `Jan 2023` cohort at `M6` means: of all customers who signed up in January 2023 and have been in the dataset for at least 6 months, 72% were still active (or had churned after Month 6).

### Heatmap Color Encoding
Cells use an **Electric Indigo (`#4f46e5`) opacity gradient**:
- Lightly tinted = low retention (bad)
- Deeply saturated = high retention (good)
- Dash (`-`) = no data yet for that cohort at that future month

Values are printed **directly in each cell** so you never need to hover to read a number.

---

## Churn Driver Ranking

Segments are ranked by **excess churned accounts relative to baseline**:

```
Expected Churns for Segment = Segment Size × (Overall Churn Rate / 100)
Excess Churn = Actual Churned in Segment − Expected Churns
```

Segments with the highest Excess Churn appear first — this identifies where your biggest absolute losses are concentrated, not just where the rate is highest (which can be misleading for small segments).

---

## Customer LTV Formula

We use the standard SaaS Customer Lifetime Value formula:

```
CLV = ARPU (Average Monthly Charge) / Monthly Churn Rate
```

Where `Monthly Churn Rate = churnRate / 100`. If churn rate is 0%, we fall back to `ARPU × max(12, avgTenure)`.

---

## Sample Data

A built-in Telco Customer Churn sample dataset is included at `sample-data/telco_churn.csv`. It includes 41 customers with the following schema:

```
customerID, gender, SeniorCitizen, Partner, Dependents, tenure,
PhoneService, MultipleLines, InternetService, OnlineSecurity, OnlineBackup,
DeviceProtection, TechSupport, StreamingTV, StreamingMovies,
Contract, PaperlessBilling, PaymentMethod, MonthlyCharges, TotalCharges, Churn
```

---

## Project Structure

```
FUTURE_DS_02/
├── src/
│   ├── components/
│   │   ├── UploadPanel.tsx          # CSV drag-and-drop upload
│   │   ├── ColumnMapper.tsx         # Schema detection and override UI
│   │   ├── ExecutiveSummary.tsx     # 4-6 sentence business brief
│   │   ├── KPIStrip.tsx             # Compact key metrics row
│   │   ├── CohortGrid.tsx           # Cohort retention heatmap (signature feature)
│   │   ├── ChurnDrivers.tsx         # Ranked churn driver impact cards
│   │   ├── LifetimeAnalysis.tsx     # Tenure distribution and LTV
│   │   ├── RecommendationsPanel.tsx # Founder-framed operational playbooks
│   │   └── DataTable.tsx            # Customer explorer with search/sort/export
│   ├── utils/
│   │   ├── csvParser.ts             # PapaParse wrapper with cleaning
│   │   ├── columnDetector.ts        # Fuzzy header matching for auto-mapping
│   │   ├── cohortEngine.ts          # Cohort survival rate calculations
│   │   ├── churnEngine.ts           # Segment aggregations and data cleaning
│   │   └── insightEngine.ts         # Ranked drivers and recommendations engine
│   ├── types/
│   │   └── index.ts                 # Shared TypeScript interfaces
│   └── App.tsx                      # State orchestration and layout
├── sample-data/
│   └── telco_churn.csv              # Sample Telco churn dataset
└── README.md
```

---

## Why This Is Not a Generic Churn Dashboard

Most retention dashboards show the **overall churn rate** and maybe a few pie charts. This tool:

1. **Identifies excess churn** — not just which segments have high rates, but which are responsible for the most absolute losses
2. **Shows survival curves by cohort** — answers "are early cohorts churning faster?" which is a much more actionable question than "what is my churn rate?"
3. **Generates data-tied recommendations** — the playbook panel maps specific findings (e.g., "Month-to-month contracts churn at 43%") to specific actions (e.g., "Migrate to annual with 15% discount")
4. **Works on any subscription CSV** — not wired to any specific dataset schema

---

*Built for the Data Science & Analytics Internship Portfolio — Future Interns Program.*
