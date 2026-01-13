import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Utility script to update fare data from official sources
 * 
 * This script helps maintain fare data by providing a structured way
 * to update JSON files when new official tariff notifications are released.
 * 
 * Usage:
 *   node scripts/updateFareData.js
 * 
 * Or update specific state:
 *   node scripts/updateFareData.js --state Maharashtra
 */

const dataDir = path.join(__dirname, '../data');

/**
 * Normalize state name for file lookup
 */
const normalizeStateName = (state) => {
  return state.toLowerCase().replace(/\s+/g, '');
};

/**
 * Validate fare data structure
 */
const validateFareData = (data) => {
  const required = ['state', 'source', 'lastUpdated', 'cities'];
  const missing = required.filter(field => !data[field]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required fields: ${missing.join(', ')}`);
  }

  if (!Array.isArray(data.cities) || data.cities.length === 0) {
    throw new Error('Cities array is required and must not be empty');
  }

  data.cities.forEach((city, index) => {
    const cityRequired = ['city', 'baseFare', 'baseDistanceKm', 'perKmRate', 'waitingPerMinute', 'authority'];
    const cityMissing = cityRequired.filter(field => !city[field]);
    
    if (cityMissing.length > 0) {
      throw new Error(`City at index ${index} missing required fields: ${cityMissing.join(', ')}`);
    }
  });

  return true;
};

/**
 * Update fare data for a state
 */
const updateStateData = (stateName, newData) => {
  try {
    // Validate data structure
    validateFareData(newData);

    // Ensure state name matches
    if (newData.state !== stateName) {
      throw new Error(`State name mismatch: expected ${stateName}, got ${newData.state}`);
    }

    // Write to file
    const fileName = `${normalizeStateName(stateName)}.json`;
    const filePath = path.join(dataDir, fileName);
    
    // Format JSON with proper indentation
    const jsonContent = JSON.stringify(newData, null, 2);
    fs.writeFileSync(filePath, jsonContent, 'utf8');

    console.log(`✅ Updated fare data for ${stateName}`);
    console.log(`   File: ${fileName}`);
    console.log(`   Cities: ${newData.cities.length}`);
    console.log(`   Source: ${newData.source}`);
    console.log(`   Last Updated: ${newData.lastUpdated}`);

    return true;
  } catch (error) {
    console.error(`❌ Error updating ${stateName}:`, error.message);
    return false;
  }
};

/**
 * Update index.json with new states
 */
const updateIndex = (states) => {
  try {
    const indexPath = path.join(dataDir, 'index.json');
    const indexData = {
      states: states.sort(),
      lastUpdated: new Date().toISOString().split('T')[0]
    };
    
    fs.writeFileSync(indexPath, JSON.stringify(indexData, null, 2), 'utf8');
    console.log('✅ Updated index.json');
    return true;
  } catch (error) {
    console.error('❌ Error updating index:', error.message);
    return false;
  }
};

/**
 * List all available states
 */
const listStates = () => {
  try {
    const indexPath = path.join(dataDir, 'index.json');
    const indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    
    console.log('\n📊 Available States:');
    indexData.states.forEach(state => {
      const fileName = `${normalizeStateName(state)}.json`;
      const filePath = path.join(dataDir, fileName);
      
      if (fs.existsSync(filePath)) {
        const stateData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        console.log(`  ✓ ${state}`);
        console.log(`    Source: ${stateData.source}`);
        console.log(`    Last Updated: ${stateData.lastUpdated}`);
        console.log(`    Cities: ${stateData.cities.length}`);
      } else {
        console.log(`  ✗ ${state} (file missing)`);
      }
    });
  } catch (error) {
    console.error('❌ Error listing states:', error.message);
  }
};

// Main execution
const args = process.argv.slice(2);

if (args.includes('--list') || args.includes('-l')) {
  listStates();
} else if (args.includes('--help') || args.includes('-h')) {
  console.log(`
📝 Fare Data Update Utility

Usage:
  node scripts/updateFareData.js [options]

Options:
  --list, -l          List all available states and their data
  --help, -h          Show this help message

Manual Update Process:
  1. Edit the JSON file in server/data/ directory
  2. Ensure all required fields are present
  3. Update lastUpdated date to current date
  4. Restart the server to load new data

Example JSON structure:
  {
    "state": "Maharashtra",
    "source": "Maharashtra Transport Department – Official Tariff Card",
    "lastUpdated": "2025-02-01",
    "cities": [
      {
        "city": "Mumbai",
        "baseFare": 26,
        "baseDistanceKm": 1.5,
        "perKmRate": 17.14,
        "waitingPerMinute": 1.5,
        "nightSurchargePercent": 25,
        "nightTime": "00:00–05:00",
        "authority": "Mumbai RTO"
      }
    ]
  }
  `);
} else {
  console.log('📝 Fare Data Update Utility');
  console.log('Use --list to see available states');
  console.log('Use --help for usage instructions');
  console.log('\nTo update data, edit JSON files in server/data/ directory');
  console.log('and restart the server.');
}

