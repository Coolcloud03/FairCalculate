import { useState, useEffect } from 'react';
import { getStates, getCities, getFareRule, calculateFare } from './services/api';
import DistanceInput from './components/DistanceInput';
import { formatCurrency } from './utils/fareCalculator';

function App() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Step 1: State selection
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState('');

  // Step 2: City selection
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');

  // Step 3: Trip details
  const [distance, setDistance] = useState(0);
  const [waitingMinutes, setWaitingMinutes] = useState(0);
  const [travelTime, setTravelTime] = useState('day');

  // Step 4: Results
  const [fareResult, setFareResult] = useState(null);
  const [fareRule, setFareRule] = useState(null);

  // Load states on mount
  useEffect(() => {
    loadStates();
  }, []);

  // Load cities when state changes
  useEffect(() => {
    if (selectedState) {
      loadCities(selectedState);
      setSelectedCity(''); // Reset city when state changes
    }
  }, [selectedState]);

  // Load fare rule when city is selected
  useEffect(() => {
    if (selectedState && selectedCity) {
      loadFareRule(selectedState, selectedCity);
    }
  }, [selectedState, selectedCity]);

  const loadStates = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getStates();
      setStates(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadCities = async (state) => {
    try {
      setLoading(true);
      setError(null);
      const response = await getCities(state);
      setCities(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadFareRule = async (state, city) => {
    try {
      setLoading(true);
      setError(null);
      const response = await getFareRule(state, city);
      setFareRule(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCalculateFare = async () => {
    if (!selectedState || !selectedCity || distance <= 0) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await calculateFare({
        state: selectedState,
        city: selectedCity,
        distance: parseFloat(distance),
        waitingMinutes: parseInt(waitingMinutes) || 0,
        travelTime: travelTime
      });
      setFareResult(response.data);
      setStep(4);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setSelectedState('');
    setSelectedCity('');
    setDistance(0);
    setWaitingMinutes(0);
    setTravelTime('day');
    setFareResult(null);
    setError(null);
  };

  const canProceedToStep2 = selectedState !== '';
  const canProceedToStep3 = selectedState !== '' && selectedCity !== '';
  const canCalculate = selectedState !== '' && selectedCity !== '' && distance > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-primary-600 text-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-center">Auto-Rickshaw Fare Calculator</h1>
          <p className="text-sm text-center text-primary-100 mt-1">Estimate your fare in India</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Progress Indicator */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`flex-1 h-2 mx-1 rounded-full ${
                  step >= s ? 'bg-primary-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-600">
            <span>State</span>
            <span>City</span>
            <span>Details</span>
            <span>Result</span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Step 1: Select State */}
        {step === 1 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Step 1: Select State</h2>
            <div className="mb-4">
              <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-2">
                Choose your state
              </label>
              <select
                id="state"
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                disabled={loading}
              >
                <option value="">-- Select State --</option>
                {states.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setStep(2)}
              disabled={!canProceedToStep2 || loading}
              className="w-full py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              Next: Select City
            </button>
          </div>
        )}

        {/* Step 2: Select City */}
        {step === 2 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Step 2: Select City / RTO</h2>
            <div className="mb-4">
              <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
                Choose your city
              </label>
              <select
                id="city"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                disabled={loading || cities.length === 0}
              >
                <option value="">-- Select City --</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!canProceedToStep3 || loading}
                className="flex-1 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Next: Trip Details
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Trip Details */}
        {step === 3 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Step 3: Trip Details</h2>
            
            {/* Distance Input */}
            <div className="mb-6">
              <DistanceInput onDistanceChange={setDistance} value={distance} />
            </div>

            {/* Waiting Time */}
            <div className="mb-6">
              <label htmlFor="waiting" className="block text-sm font-medium text-gray-700 mb-2">
                Waiting Time (minutes)
              </label>
              <input
                type="number"
                id="waiting"
                min="0"
                value={waitingMinutes}
                onChange={(e) => setWaitingMinutes(e.target.value)}
                placeholder="0"
                className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              />
              <p className="mt-2 text-xs text-gray-500">
                Enter estimated waiting time during the trip
              </p>
            </div>

            {/* Travel Time */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Travel Time
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTravelTime('day')}
                  className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors ${
                    travelTime === 'day'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Day
                </button>
                <button
                  type="button"
                  onClick={() => setTravelTime('night')}
                  className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors ${
                    travelTime === 'night'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Night
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleCalculateFare}
                disabled={!canCalculate || loading}
                className="flex-1 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Calculating...' : 'Calculate Fare'}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Fare Result */}
        {step === 4 && fareResult && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Fare Estimate</h2>
            
            {/* Fare Breakdown */}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">Base Fare</span>
                <span className="font-semibold">{formatCurrency(fareResult.fareBreakdown.baseFare)}</span>
              </div>
              
              {fareResult.fareBreakdown.distanceCharge > 0 && (
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">
                    Distance Charge ({fareResult.fareBreakdown.distance} km)
                  </span>
                  <span className="font-semibold">
                    {formatCurrency(fareResult.fareBreakdown.distanceCharge)}
                  </span>
                </div>
              )}
              
              {fareResult.fareBreakdown.waitingCharge > 0 && (
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">
                    Waiting Charge ({fareResult.fareBreakdown.waitingMinutes} min)
                  </span>
                  <span className="font-semibold">
                    {formatCurrency(fareResult.fareBreakdown.waitingCharge)}
                  </span>
                </div>
              )}
              
              {fareResult.fareBreakdown.nightCharge > 0 && (
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">
                    Night Surcharge ({fareResult.fareBreakdown.nightSurchargePercent}%)
                  </span>
                  <span className="font-semibold">
                    {formatCurrency(fareResult.fareBreakdown.nightCharge)}
                  </span>
                </div>
              )}
              
              <div className="flex justify-between py-3 border-t-2 border-primary-600 mt-2">
                <span className="text-lg font-bold">Total Estimated Fare</span>
                <span className="text-2xl font-bold text-primary-600">
                  {formatCurrency(fareResult.totalFare)}
                </span>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800 font-semibold mb-2">⚠️ Important Disclaimer</p>
              <p className="text-xs text-yellow-700">
                This app provides approximate fare estimates based on officially published government tariff notifications. 
                Fare rules vary by city and enforcement. This is not a live government system. 
                Actual fares may vary due to local enforcement and conditions.
              </p>
            </div>

            {/* Tariff Info */}
            {fareResult.tariff && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg space-y-2">
                <p className="text-xs text-gray-600">
                  <strong>Tariff Info:</strong> {fareResult.tariff.state} → {fareResult.tariff.city} 
                  {' | '}Base: {formatCurrency(fareResult.tariff.baseFare)} for {fareResult.tariff.baseDistanceKm} km
                  {' | '}Per km: {formatCurrency(fareResult.tariff.perKmRate)}
                  {fareResult.tariff.nightSurchargePercent > 0 && (
                    ` | Night surcharge: ${fareResult.tariff.nightSurchargePercent}%`
                  )}
                </p>
                {fareResult.tariff.source && (
                  <p className="text-xs text-gray-600 border-t pt-2 mt-2">
                    <strong>Source:</strong> {fareResult.tariff.source}
                    {fareResult.tariff.authority && ` (${fareResult.tariff.authority})`}
                  </p>
                )}
                {fareResult.tariff.lastUpdated && (
                  <p className="text-xs text-gray-500">
                    <strong>Last Updated:</strong> {new Date(fareResult.tariff.lastUpdated).toLocaleDateString('en-IN', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                )}
              </div>
            )}

            <button
              onClick={handleReset}
              className="w-full py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
            >
              Calculate Another Fare
            </button>
          </div>
        )}

        {/* Loading Overlay */}
        {loading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-4 text-center text-gray-700">Loading...</p>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-8 py-4 text-center text-sm text-gray-600">
        <p>Auto-Rickshaw Fare Calculator © 2024</p>
        <p className="mt-1">For informational purposes only</p>
      </footer>
    </div>
  );
}

export default App;

