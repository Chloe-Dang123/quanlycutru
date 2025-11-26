# Citizen Graph App - AI Agent Instructions

## Project Overview
Full-stack citizen management system using **Neo4j graph database** to track household registrations (hộ khẩu), family relationships, and residency history. Vietnamese-language application for government/civic data management.

**Tech Stack:**
- Frontend: React 19 + Vite + Ant Design + React Router
- Backend: .NET 10 (C#) + ASP.NET Core Web API
- Database: Neo4j 5.x (graph database)

## Architecture & Data Flow

### Component Communication
```
React (port 5173) → axios → .NET API (port 5134) → Neo4j Driver → Neo4j (port 7687)
```

### Critical Files
- **Backend Entry**: `CitizenGraph-Backend/Program.cs` - DI setup, CORS config for `http://localhost:5173`
- **Neo4j Connection**: `Services/Neo4jConnection.cs` - Hardcoded database name: `quanlycongdanfinal-2025-11-22t05-47-57`
- **Frontend Routing**: `citizen-graph-app/src/App.jsx` - React Router setup with MainLayout wrapper
- **API Base URL**: Configured via `VITE_API_URL` env var (defaults to `http://localhost:5000/api`)

### Neo4j Graph Model
**Nodes:**
- `Person`: `{hoTen, cccd, ngaySinh}` - Citizens (CCCD = ID card number)
- `Household`: `{householdId, address, headOfHouseholdCCCD, residencyType, registrationDate}` - Households

**Relationships:**
- `LIVES_IN`: Person → Household (properties: `tuNgay`, `denNgay`, `loaiCuTru`, `ly_do_chuyen_di/den`)
- `HEAD_OF`: Person → Household (indicates household head)

**Critical:** The database uses `headOfHouseholdCCCD` property instead of full `MEMBER_OF` relationships for all members. Only household heads are explicitly linked via relationship.

## Development Workflows

### Running the Application
**Always run in two separate terminals:**
```bash
# Terminal 1 - Backend
cd CitizenGraph-Backend
dotnet run
# Runs on http://localhost:5134 (check launchSettings.json for actual port)

# Terminal 2 - Frontend  
cd citizen-graph-app
npm install  # First time only
npm run dev
# Runs on http://localhost:5173
```

### Working with Neo4j
- **Connection params**: `bolt://127.0.0.1:7687`, user: `neo4j`, password: `12345678`
- **Database selection**: Sessions MUST specify database via `_driver.AsyncSession(o => o.WithDatabase(DATABASE_NAME))`
- **Date handling**: Neo4j returns dates as `{year, month, day}` dictionaries, not DateTime objects - see `ResidencyService.cs` for parsing pattern

### Testing API Endpoints
```bash
# Check database connection
curl http://localhost:5134/api/database/status

# Get all households
curl http://localhost:5134/api/residency/households

# Swagger UI available at:
http://localhost:5134/swagger
```

## Code Conventions

### Backend Patterns
1. **Service Layer Architecture**: Controllers → Services → Repository
   - Example: `ResidencyController` → `ResidencyService` → `Neo4jRepository`
   - Services handle business logic, Repository handles Cypher queries

2. **Neo4j Session Management**: Always use `try/finally` with `session.CloseAsync()`
   ```csharp
   var session = _connection.CreateSession();
   try {
       // Query logic
   } finally {
       await session.CloseAsync();
   }
   ```

3. **DTOs for API**: Use dedicated DTOs in `Models/DTOs.cs` - never expose Neo4j nodes directly
   - Example: `HouseholdDTO`, `HouseholdMemberDTO`, `MoveHouseholdRequest`

4. **Error Handling**: Controllers return `StatusCode(500, new { message, error })` format

### Frontend Patterns
1. **Service Layer**: Axios calls centralized in `src/services/` (e.g., `residencyService.js`)
   - All services use `API_URL` from env: `import.meta.env.VITE_API_URL || 'http://localhost:5000/api'`

2. **Ant Design Components**: Heavy use of `Card`, `List`, `Table`, `Modal`, `Form` with Vietnamese labels
   - Grid layouts: `<List grid={{ gutter: 16, xs: 1, sm: 2, md: 2, lg: 3 }}`
   - Form validation messages in Vietnamese

3. **State Management**: Local state with hooks (no Redux/Zustand)
   ```jsx
   const [data, setData] = useState([]);
   const [loading, setLoading] = useState(false);
   ```

4. **Routing**: All pages wrapped in `<MainLayout>` which provides navigation sidebar

### Naming Conventions
- **Vietnamese Property Names**: Backend DTOs use PascalCase Vietnamese (`SoHoKhau`, `TenChuHo`)
- **camelCase in JS**: Frontend uses camelCase for destructuring (`soHoKhau`, `tenChuHo`)
- **Database**: Neo4j properties use lowercase Vietnamese (`so_ho_khau`, `ho_ten`)

## Domain-Specific Knowledge

### Residency Management (Hộ khẩu)
- **Household ID Format**: Neo4j element IDs like `4:xxx:xxx` (not sequential numbers)
- **Move Operation**: Creates new `LIVES_IN` relationship with `tuNgay`, sets old relationship's `denNgay`
- **Residency Types**: `"Thường trú"` (permanent) or `"Tạm trú"` (temporary)
- **Household Head**: One person per household with `HEAD_OF` relationship and referenced in `Household.headOfHouseholdCCCD`

### Feature Structure
Each major feature has:
1. Backend: Controller + Service + DTOs
2. Frontend: Page component + Service file
3. Documentation: Feature-specific `.md` file (see `RESIDENCY_FEATURE.md`)

## Common Pitfalls

1. **Neo4j Database Name**: Hardcoded in `Neo4jConnection.cs` - must match actual database
2. **CORS**: Backend only allows `http://localhost:5173` - update `Program.cs` if frontend port changes
3. **Date Parsing**: Neo4j dates require manual conversion from dictionary format
4. **Incomplete Member Lists**: Current implementation only returns household heads due to missing `MEMBER_OF` relationships
5. **Port Conflicts**: Backend default is port 5134 (from launchSettings.json), but may vary

## Documentation References
- `SUMMARY.md` - Architecture overview and setup completion status
- `RESIDENCY_FEATURE.md` - Detailed residency feature documentation
- `citizen-graph-app/INDEX.md` - Frontend feature index (if exists)
