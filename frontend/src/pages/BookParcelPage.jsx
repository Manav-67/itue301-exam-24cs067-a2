import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ORIGIN_HUBS = [
  { id: 'hub-amd', name: 'Ahmedabad Central Hub (380001)' },
  { id: 'hub-vad', name: 'Vadodara Express Hub (390001)' },
  { id: 'hub-srt', name: 'Surat Textile Hub (395003)' },
];

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [originHub, setOriginHub] = useState(ORIGIN_HUBS[0].id);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [formError, setFormError] = useState('');

  // Derived directly during render from controlled input state
  const numericWeight = parseFloat(weightKg);
  const isValidWeight = !Number.isNaN(numericWeight) && numericWeight > 0;
  const baseCharge = isValidWeight ? 50 + 20 * numericWeight : 0;
  const estimatedCharge = isValidWeight
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!destinationCity.trim()) {
      setFormError('Destination city is required.');
      return;
    }
    if (!isValidWeight || numericWeight < 0.1 || numericWeight > 30) {
      setFormError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setFormError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId: originHub,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setFormError(data.message || 'Failed to book parcel.');
        return;
      }

      const parcel = data.parcel || data.data || data;
      setBookedTrackingId(parcel.trackingId || '');
      setDestinationCity('');
      setWeightKg('');
    } catch {
      setFormError('Unable to book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Book a Parcel</h1>
        <p className="subtitle">
          Enter shipment details below for an instant tariff estimate.
        </p>
      </div>

      <div className="card form-card">
        {formError && <div className="alert alert-error">{formError}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-field">
            <label htmlFor="origin-hub">Origin Hub</label>
            <select
              id="origin-hub"
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
            >
              {ORIGIN_HUBS.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="destination-city">Destination City</label>
            <input
              id="destination-city"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Mumbai"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="weight-kg">Weight (kg)</label>
              <input
                id="weight-kg"
                type="number"
                min="0.1"
                max="30"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="e.g. 2"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="service-type">Service Type</label>
              <select
                id="service-type"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express (1.5x)</option>
              </select>
            </div>
          </div>

          <div className="estimate-banner" aria-live="polite">
            <div>
              <span className="estimate-caption">
                Base ₹50 + ₹20/kg {serviceType === 'express' ? '× 1.5 Express' : ''}
              </span>
              <p className="estimate-value">
                Estimated charge: ₹{isValidWeight ? estimatedCharge : '0'}
              </p>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>

        {bookedTrackingId && (
          <div className="alert alert-success" role="status">
            <strong>Parcel Booked!</strong> Tracking ID: <code>{bookedTrackingId}</code>
          </div>
        )}
      </div>
    </section>
  );
}
