# Clarifi

**"What Do I Actually Spend?"** — A brutally honest personal finance dashboard.

Upload bank/credit card CSV statements → auto-categorize → spending breakdowns, trend analysis, waste detection, and subscription audit.

## Quick Start

### Backend (API)
```bash
cd api
dotnet run
# Runs on http://localhost:5073
```

### Frontend (Client)
```bash
cd client
npm install
npm run dev
# Runs on http://localhost:5173
```

## Project Structure

```
clarifi/
├── api/                        # ASP.NET Core Web API (C#)
│   ├── Controllers/
│   │   ├── UploadController.cs      # CSV file upload
│   │   ├── TransactionsController.cs # Transaction queries
│   │   ├── DashboardController.cs    # Analytics endpoints
│   │   └── CategoriesController.cs   # Category listing
│   ├── Models/
│   │   ├── Transaction.cs            # Core transaction model
│   │   ├── Category.cs               # Category with keywords
│   │   ├── SpendingSummary.cs        # Analytics models
│   │   └── Dto/
│   │       └── UploadResult.cs       # API response shapes
│   ├── Services/
│   │   ├── ICsvParser.cs / CsvParser.cs
│   │   ├── ICategorizer.cs / KeywordCategorizer.cs
│   │   ├── ITransactionStore.cs / InMemoryTransactionStore.cs
│   │   └── IAnalyticsService.cs / AnalyticsService.cs
│   └── Program.cs
├── client/                     # React + TypeScript + Vite
│   └── src/
│       ├── components/
│       │   ├── FileUpload.tsx
│       │   ├── SpendingOverview.tsx
│       │   ├── SubscriptionAudit.tsx
│       │   └── WasteDetection.tsx
│       ├── hooks/
│       │   ├── useDashboard.ts
│       │   └── useUpload.ts
│       ├── services/
│       │   └── api.ts
│       ├── types/
│       │   └── api.ts
│       └── App.tsx
├── clarifi.sln
└── README.md
```

## Tech Stack

- **Backend**: ASP.NET Core (.NET 10), C#
- **Frontend**: React 19, TypeScript, Vite
- **Storage**: In-memory (MVP) — planned: SQLite via EF Core
