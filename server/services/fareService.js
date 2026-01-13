import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory cache for fare data
let fareDataCache = null;
let statesCache = null;

/**
 * Normalize state name for file lookup (lowercase, no spaces)
 */
const normalizeStateName = (state) => {
  // Handle special cases for state name normalization
  const specialCases = {
    'jammu and kashmir': 'jammukashmir',
    'dadra and nagar haveli': 'dadranagarhaveli',
    'daman and diu': 'damananddiu',
    'arunachal pradesh': 'arunachalpradesh',
    'himachal pradesh': 'himachalpradesh',
    'madhya pradesh': 'madhypradesh',
    'uttar pradesh': 'uttarpradesh',
    'west bengal': 'westbengal',
    'andhra pradesh': 'andhrapradesh'
  };
  
  const lowerState = state.toLowerCase();
  if (specialCases[lowerState]) {
    return specialCases[lowerState];
  }
  
  return lowerState.replace(/\s+/g, '');
};

/**
 * Load all fare data into memory on startup
 */
export const loadFareData = () => {
  try {
    const dataDir = path.join(__dirname, '../data');
    
    // Load index.json for states list
    const indexPath = path.join(dataDir, 'index.json');
    const indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    statesCache = indexData.states;

    // Load all state JSON files
    fareDataCache = {};
    
    statesCache.forEach(state => {
      const fileName = `${normalizeStateName(state)}.json`;
      const filePath = path.join(dataDir, fileName);
      
      if (fs.existsSync(filePath)) {
        const stateData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        fareDataCache[state] = stateData;
        console.log(`✅ Loaded fare data for ${state}`);
      } else {
        console.warn(`⚠️  Fare data file not found for ${state}: ${fileName}`);
      }
    });

    console.log(`✅ Loaded ${Object.keys(fareDataCache).length} state(s) into memory`);
    return true;
  } catch (error) {
    console.error('❌ Error loading fare data:', error);
    return false;
  }
};

/**
 * Get all available states
 */
export const getStates = () => {
  if (!statesCache) {
    throw new Error('Fare data not loaded. Call loadFareData() first.');
  }
  return statesCache.sort();
};

/**
 * Get cities for a specific state
 */
export const getCities = (state) => {
  if (!fareDataCache) {
    throw new Error('Fare data not loaded. Call loadFareData() first.');
  }

  const stateData = fareDataCache[state];
  if (!stateData || !stateData.cities) {
    return [];
  }

  return stateData.cities.map(city => city.city).sort();
};

/**
 * Get fare rule for a specific state and city
 */
export const getFareRule = (state, city) => {
  if (!fareDataCache) {
    throw new Error('Fare data not loaded. Call loadFareData() first.');
  }

  const stateData = fareDataCache[state];
  if (!stateData) {
    return null;
  }

  const cityRule = stateData.cities.find(c => 
    c.city.toLowerCase() === city.toLowerCase()
  );

  if (!cityRule) {
    return null;
  }

  // Return fare rule with metadata
  return {
    state: stateData.state,
    city: cityRule.city,
    baseFare: cityRule.baseFare,
    baseDistanceKm: cityRule.baseDistanceKm,
    perKmRate: cityRule.perKmRate,
    waitingPerMinute: cityRule.waitingPerMinute,
    nightSurchargePercent: cityRule.nightSurchargePercent,
    nightTime: cityRule.nightTime,
    authority: cityRule.authority,
    source: stateData.source,
    lastUpdated: stateData.lastUpdated
  };
};

/**
 * Reload fare data (useful for updates without restart)
 */
export const reloadFareData = () => {
  fareDataCache = null;
  statesCache = null;
  return loadFareData();
};

export default {
  loadFareData,
  getStates,
  getCities,
  getFareRule,
  reloadFareData
};

