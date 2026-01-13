/**
 * Calculate fare based on fare rule and trip details
 * This is a utility function that mirrors backend logic for client-side validation
 */
export const calculateFareLocal = (fareRule, distance, waitingMinutes = 0, travelTime = 'day') => {
  if (!fareRule) {
    return null;
  }

  // Calculate base fare
  let fare = 0;
  if (distance <= fareRule.baseDistanceKm) {
    fare = fareRule.baseFare;
  } else {
    fare = fareRule.baseFare + ((distance - fareRule.baseDistanceKm) * fareRule.perKmRate);
  }

  // Calculate waiting charge
  const waitingCharge = waitingMinutes * fareRule.waitingPerMinute;

  // Calculate night surcharge
  let nightCharge = 0;
  const isNight = travelTime === 'night';
  if (isNight && fareRule.nightSurchargePercent > 0) {
    nightCharge = fare * (fareRule.nightSurchargePercent / 100);
  }

  // Calculate total fare
  const totalFare = Math.round(fare + waitingCharge + nightCharge);

  return {
    baseFare: Math.round(fare),
    distanceCharge: distance > fareRule.baseDistanceKm 
      ? Math.round((distance - fareRule.baseDistanceKm) * fareRule.perKmRate)
      : 0,
    waitingCharge: Math.round(waitingCharge),
    nightCharge: Math.round(nightCharge),
    totalFare: totalFare,
    isNight: isNight
  };
};

/**
 * Format currency in Indian Rupees
 */
export const formatCurrency = (amount) => {
  return `₹${amount.toLocaleString('en-IN')}`;
};

