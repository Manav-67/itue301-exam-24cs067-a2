const express = require('express');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// POST /api/v1/parcels
router.post(
  '/',
  authGuard,
  authorize('customer'),
  validateParcel,
  async (req, res, next) => {
    try {
      const { originHubId, destinationCity, weightKg, serviceType } = req.body;

      if (!originHubId) {
        return res.status(400).json({
          success: false,
          message: 'originHubId is required.',
        });
      }

      const hub = await Hub.findById(originHubId);
      if (!hub || !hub.isOperational) {
        return res.status(400).json({
          success: false,
          message: 'Origin hub does not exist or is not operational.',
        });
      }

      // Compute charge on the server, ignoring any charge sent by the client
      const baseCharge = 50 + 20 * weightKg;
      const charge = Math.round(
        serviceType === 'express' ? baseCharge * 1.5 : baseCharge
      );

      const trackingId = `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

      const parcel = await Parcel.create({
        trackingId,
        customerId: req.user.id,
        originHubId,
        destinationCity: destinationCity.trim(),
        weightKg,
        serviceType,
        charge,
        status: 'booked',
      });

      const customer = await Customer.findById(req.user.id).select('email');
      parcelEvents.emit('parcel-booked', {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer?.email || '',
      });

      return res.status(201).json({
        success: true,
        parcel,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// GET /api/v1/parcels/my
router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/parcels/:id/cancel
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcel.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only parcels with status "booked" can be cancelled.',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/parcels/:id/status
router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    if (currentIndex === -1 || currentIndex === FLOW.length - 1) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance parcel from status '${parcel.status}'.`,
      });
    }

    const nextStatus = FLOW[currentIndex + 1];
    if (req.body?.status !== undefined) {
      const newIndex = FLOW.indexOf(req.body.status);
      if (newIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from '${parcel.status}' to '${req.body.status}'. Next allowed status is '${nextStatus}'.`,
        });
      }
    }

    parcel.status = nextStatus;
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
