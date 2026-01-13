import fareService from '../services/fareService.js';
import { validationResult } from 'express-validator';

/**
 * Get all unique states from static data
 */
export const getStates = async (req, res) => {
  try {
    const states = fareService.getStates();
    res.json({
      success: true,
      data: states
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching states',
      error: error.message
    });
  }
};

/**
 * Get cities for a specific state
 */
export const getCities = async (req, res) => {
  try {
    const { state } = req.query;

    if (!state) {
      return res.status(400).json({
        success: false,
        message: 'State parameter is required'
      });
    }

    const cities = fareService.getCities(state);
    res.json({
      success: true,
      data: cities
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching cities',
      error: error.message
    });
  }
};

/**
 * Get fare rule for a specific state and city
 */
export const getFareRule = async (req, res) => {
  try {
    const { state, city } = req.query;

    if (!state || !city) {
      return res.status(400).json({
        success: false,
        message: 'Both state and city parameters are required'
      });
    }

    const fareRule = fareService.getFareRule(state, city);

    if (!fareRule) {
      return res.status(404).json({
        success: false,
        message: 'Fare rule not found for the specified state and city'
      });
    }

    res.json({
      success: true,
      data: fareRule
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching fare rule',
      error: error.message
    });
  }
};

/**
 * Calculate fare based on trip details
 */
export const calculateFare = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { state, city, distance, waitingMinutes, travelTime } = req.body;

    // Fetch fare rule from static data
    const fareRule = fareService.getFareRule(state, city);

    if (!fareRule) {
      return res.status(404).json({
        success: false,
        message: 'Fare rule not found for the specified state and city'
      });
    }

    // Calculate base fare
    let fare = 0;
    if (distance <= fareRule.baseDistanceKm) {
      fare = fareRule.baseFare;
    } else {
      fare = fareRule.baseFare + ((distance - fareRule.baseDistanceKm) * fareRule.perKmRate);
    }

    // Calculate waiting charge
    const waitingCharge = (waitingMinutes || 0) * fareRule.waitingPerMinute;

    // Calculate night surcharge
    let nightCharge = 0;
    const isNight = travelTime === 'night';
    if (isNight && fareRule.nightSurchargePercent > 0) {
      nightCharge = fare * (fareRule.nightSurchargePercent / 100);
    }

    // Calculate total fare
    const totalFare = Math.round(fare + waitingCharge + nightCharge);

    // Prepare response
    const response = {
      success: true,
      data: {
        fareBreakdown: {
          baseFare: Math.round(fare),
          distance: distance,
          distanceCharge: distance > fareRule.baseDistanceKm 
            ? Math.round((distance - fareRule.baseDistanceKm) * fareRule.perKmRate)
            : 0,
          waitingMinutes: waitingMinutes || 0,
          waitingCharge: Math.round(waitingCharge),
          isNight: isNight,
          nightSurchargePercent: isNight ? fareRule.nightSurchargePercent : 0,
          nightCharge: Math.round(nightCharge)
        },
        totalFare: totalFare,
        tariff: {
          state: fareRule.state,
          city: fareRule.city,
          baseFare: fareRule.baseFare,
          baseDistanceKm: fareRule.baseDistanceKm,
          perKmRate: fareRule.perKmRate,
          waitingPerMinute: fareRule.waitingPerMinute,
          nightSurchargePercent: fareRule.nightSurchargePercent,
          nightTime: fareRule.nightTime,
          authority: fareRule.authority,
          source: fareRule.source,
          lastUpdated: fareRule.lastUpdated
        }
      }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error calculating fare',
      error: error.message
    });
  }
};

