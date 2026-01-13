# Quick Setup Guide

## Prerequisites Check
- [x] Node.js installed (v16+)
- [x] npm or yarn installed
- [x] **No MongoDB required!** 🎉

## Step-by-Step Setup

### 1. Backend Setup

```bash
cd server
npm install
```

**No .env file or database configuration needed!**

Start backend:
```bash
npm run dev
```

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

### 2. Frontend Setup

Open a new terminal:

```bash
cd "D:\projects\Fair calculate"
npm install
```

Start frontend:
```bash
npm run dev
```

### 3. Access Application

Open browser: `http://localhost:3000`

## Troubleshooting

### Port Already in Use
- Backend: Change PORT in `server/.env` (optional, defaults to 5000)
- Frontend: Change port in `vite.config.js`

### Map Not Loading
- Check internet connection (Leaflet loads tiles from OpenStreetMap)
- Verify Leaflet CSS is loaded in `index.html`

### Data Not Loading
- Check that JSON files exist in `server/data/` directory
- Verify `server/data/index.json` contains valid state list
- Check server console for loading errors

### Adding New States
1. Create new JSON file in `server/data/` (e.g., `gujarat.json`)
2. Add state to `server/data/index.json`
3. Restart server

## Testing the API

Test backend health:
```bash
curl http://localhost:5000/health
```

Test states endpoint:
```bash
curl http://localhost:5000/api/states
```

Test cities endpoint:
```bash
curl http://localhost:5000/api/cities?state=Maharashtra
```

## Data Management

### View Available States
```bash
cd server
npm run update-data
```

### Update Fare Data
1. Edit JSON files in `server/data/` directory
2. Update `lastUpdated` field
3. Restart server

## Why No Database?

This application uses **static JSON files** instead of a database because:
- ✅ **Faster**: Sub-50ms response times (data in memory)
- ✅ **Simpler**: No database setup or connection issues
- ✅ **Reliable**: No database downtime or connection errors
- ✅ **Official**: Data curated from government sources
- ✅ **Versioned**: Each update tracked with source and date

Perfect for fare data that changes infrequently and needs to be fast and reliable!
