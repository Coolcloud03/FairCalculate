# Auto-Rickshaw Fare Calculator

A production-ready MERN stack web application for calculating auto-rickshaw fares in India. This mobile-first application helps users estimate fares based on official state and city transport tariff rules.

## 🚀 Features

- **State & City Selection**: Dynamic dropdowns for Indian states and cities
- **Dual Distance Input**: 
  - Manual distance entry
  - Interactive map-based distance calculation
- **Comprehensive Fare Calculation**:
  - Base fare calculation
  - Distance-based charges
  - Waiting time charges
  - Night surcharge (if applicable)
- **Mobile-First Design**: Optimized for smartphones with large tap targets
- **Step-by-Step Wizard**: Intuitive user flow
- **Real-time Map Integration**: Leaflet-based map for route selection
- **High-Performance Static Data**: No database latency, instant responses

## 🏗️ Architecture

This application uses a **static JSON-based data architecture** instead of a database:

- **Fast**: All fare data loaded into memory on startup (< 50ms response time)
- **Reliable**: No database connection issues or downtime
- **Official Data**: Curated from government tariff notifications
- **Versioned**: Each data update is tracked with source and date
- **Scalable**: Easy to add new states and cities via JSON files

### Data Structure

Fare data is stored in `server/data/` as JSON files:
- `index.json` - List of all available states
- `{state}.json` - Fare rules for each state (e.g., `maharashtra.json`)

Each state file contains:
- Official source authority
- Last updated date
- City-wise fare rules with complete tariff details

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn

**Note**: No MongoDB or database setup required!

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd "Fair calculate"
```

### 2. Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install
```

**No database configuration needed!** The app uses static JSON files.

### 3. Start Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# Or production mode
npm start
```

The backend server will run on `http://localhost:5000`

You should see:
```
📦 Loading fare data into memory...
✅ Loaded fare data for Delhi
✅ Loaded fare data for Karnataka
✅ Loaded fare data for Maharashtra
✅ Loaded fare data for Tamil Nadu
✅ Loaded 4 state(s) into memory
🚀 Server running on port 5000
⚡ Using in-memory static data (no database)
```

### 4. Frontend Setup

```bash
# Navigate back to root directory
cd ..

# Install dependencies
npm install
```

### 5. Start Frontend Development Server

```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## 📁 Project Structure

```
.
├── server/                 # Backend code
│   ├── data/              # Static JSON fare data
│   │   ├── index.json     # List of states
│   │   ├── maharashtra.json
│   │   ├── karnataka.json
│   │   ├── delhi.json
│   │   └── ...
│   ├── services/          # Business logic
│   │   └── fareService.js # In-memory data service
│   ├── controllers/       # Route controllers
│   │   └── fareController.js
│   ├── routes/            # API routes
│   │   └── fareRoutes.js
│   ├── scripts/           # Utility scripts
│   │   └── updateFareData.js
│   └── server.js          # Express server entry point
│
├── src/                   # Frontend code
│   ├── components/        # React components
│   │   ├── MapSelector.jsx
│   │   └── DistanceInput.jsx
│   ├── services/          # API service layer
│   │   └── api.js
│   ├── utils/             # Utility functions
│   │   └── fareCalculator.js
│   ├── App.jsx            # Main app component
│   ├── main.jsx           # React entry point
│   └── index.css          # Global styles
│
├── package.json           # Frontend dependencies
├── vite.config.js         # Vite configuration
├── tailwind.config.js     # Tailwind CSS configuration
└── README.md
```

## 🔌 API Endpoints

### GET `/api/states`
Get all available states.

**Response:**
```json
{
  "success": true,
  "data": ["Delhi", "Karnataka", "Maharashtra", "Tamil Nadu"]
}
```

### GET `/api/cities?state=<state>`
Get cities for a specific state.

**Response:**
```json
{
  "success": true,
  "data": ["Mumbai", "Pune"]
}
```

### GET `/api/fare-rule?state=<state>&city=<city>`
Get fare rule for a specific state and city.

**Response:**
```json
{
  "success": true,
  "data": {
    "state": "Maharashtra",
    "city": "Mumbai",
    "baseFare": 26,
    "baseDistanceKm": 1.5,
    "perKmRate": 17.14,
    "waitingPerMinute": 1.5,
    "nightSurchargePercent": 25,
    "nightTime": "00:00–05:00",
    "authority": "Mumbai RTO",
    "source": "Maharashtra Transport Department – Official Tariff Card",
    "lastUpdated": "2025-02-01"
  }
}
```

### POST `/api/calculate-fare`
Calculate fare based on trip details.

**Request Body:**
```json
{
  "state": "Maharashtra",
  "city": "Mumbai",
  "distance": 5.5,
  "waitingMinutes": 10,
  "travelTime": "day"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "fareBreakdown": {
      "baseFare": 26,
      "distance": 5.5,
      "distanceCharge": 68,
      "waitingMinutes": 10,
      "waitingCharge": 15,
      "isNight": false,
      "nightSurchargePercent": 0,
      "nightCharge": 0
    },
    "totalFare": 109,
    "tariff": {
      "state": "Maharashtra",
      "city": "Mumbai",
      "baseFare": 26,
      "baseDistanceKm": 1.5,
      "perKmRate": 17.14,
      "waitingPerMinute": 1.5,
      "nightSurchargePercent": 25,
      "nightTime": "00:00–05:00",
      "authority": "Mumbai RTO",
      "source": "Maharashtra Transport Department – Official Tariff Card",
      "lastUpdated": "2025-02-01"
    }
  }
}
```

## 🧮 Fare Calculation Logic

```
If distance <= baseDistanceKm:
  fare = baseFare
Else:
  fare = baseFare + ((distance - baseDistanceKm) * perKmRate)

waitingCharge = waitingMinutes * waitingPerMinute

nightCharge = fare * (nightSurchargePercent / 100) if night selected

totalFare = round(fare + waitingCharge + nightCharge)
```

## 📊 Data Management

### Adding New States/Cities

1. Create a new JSON file in `server/data/` (e.g., `gujarat.json`)
2. Follow the standard format:
```json
{
  "state": "Gujarat",
  "source": "Gujarat Transport Department – Official Tariff Card",
  "lastUpdated": "2025-02-01",
  "cities": [
    {
      "city": "Ahmedabad",
      "baseFare": 25,
      "baseDistanceKm": 2,
      "perKmRate": 12,
      "waitingPerMinute": 1,
      "nightSurchargePercent": 20,
      "nightTime": "23:00–05:00",
      "authority": "Ahmedabad RTO"
    }
  ]
}
```

3. Add the state to `server/data/index.json`
4. Restart the server to load new data

### Updating Existing Data

1. Edit the JSON file in `server/data/`
2. Update the `lastUpdated` field
3. Restart the server

### Utility Script

List all available states and their data:
```bash
cd server
npm run update-data
```

## 🎨 Key Features Explained

### Map-Based Distance Calculation
- Uses Leaflet (OpenStreetMap) for map rendering
- Users can click to set start and end points
- Distance is calculated using Haversine formula
- Route is visually displayed on the map

### Mobile-First Design
- Large tap targets (minimum 44x44px)
- Touch-friendly interface
- Responsive layout for all screen sizes
- Optimized for one-handed use

### Step-by-Step Wizard
- Clear progress indicator
- Validation at each step
- Easy navigation (back/next buttons)
- Sticky action buttons

### Performance
- **Sub-50ms response times**: All data in memory
- **No database latency**: Instant API responses
- **Fast startup**: Data loaded once on server start
- **Scalable**: Easy to add more states without performance impact

## ⚠️ Important Disclaimer

This app provides approximate fare estimates based on officially published government tariff notifications. Fare rules vary by city and enforcement. This is not a live government system. Actual fares may vary due to:
- Local enforcement variations
- Traffic conditions
- Route-specific factors
- Meter accuracy
- Additional charges (tolls, etc.)

## 🛠️ Technologies Used

### Backend
- Node.js
- Express.js
- Static JSON data files (no database)

### Frontend
- React 18
- Vite
- Tailwind CSS
- Leaflet (OpenStreetMap)
- React Leaflet
- Axios

## 📝 License

This project is for informational purposes only.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues or questions, please open an issue on the repository.

---

**Note**: This application uses static JSON files for fare data. No database setup is required. Simply install dependencies and start the servers!
