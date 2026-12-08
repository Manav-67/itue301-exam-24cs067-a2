const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on('parcel-booked', async (payload = {}) => {
  try {
    const { trackingId, destinationCity, email } = payload;
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} trackingId=${trackingId} destination=${destinationCity} email=${email}`
    );

    // Simulate a 2-second SMS notification dispatch
    await delay(2000);

    console.log(
      `[NOTIFY] done ${new Date().toISOString()} trackingId=${trackingId}`
    );
  } catch (err) {
    console.error('[NOTIFY] error:', err.message);
  }
});
