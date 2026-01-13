import express from 'express';
import { body } from 'express-validator';
import {
  getStates,
  getCities,
  getFareRule,
  calculateFare
} from '../controllers/fareController.js';

const router = express.Router();

// Validation middleware for calculate fare
const calculateFareValidation = [
  body('state').trim().notEmpty().withMessage('State is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('distance')
    .isFloat({ min: 0 })
    .withMessage('Distance must be a positive number'),
  body('waitingMinutes')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Waiting minutes must be a non-negative integer'),
  body('travelTime')
    .isIn(['day', 'night'])
    .withMessage('Travel time must be either "day" or "night"')
];

// Routes
router.get('/states', getStates);
router.get('/cities', getCities);
router.get('/fare-rule', getFareRule);
router.post('/calculate-fare', calculateFareValidation, calculateFare);

export default router;

