import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Car, RefreshCw, CalendarPlus } from 'lucide-react';
import VehicleCard from '../../components/VehicleCard';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/useToast';
import { getAllVehicles, getVehicleById } from '../../services/vehicleService';
import { createBooking } from '../../services/bookingService';
import {
  formatCurrency,
  getTodayDateInput,
  calculateDaysBetween,
  getErrorMessage,
} from '../../utils/formatters';

export default function BrowseVehiclesPage() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const search = searchParams.get('q') || '';
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [transmissionFilter, setTransmissionFilter] = useState('all');

  const [viewingVehicle, setViewingVehicle] = useState(null);
  const [bookingVehicle, setBookingVehicle] = useState(null);
  const [pickupDate, setPickupDate] = useState(getTodayDateInput());
  const [returnDate, setReturnDate] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  const loadVehicles = useCallback(async () => {
    try {
      const data = await getAllVehicles();
      setVehicles(data.vehicles || []);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to fetch vehicles'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchVehicles = useCallback(() => {
    setLoading(true);
    setError('');
    return loadVehicles();
  }, [loadVehicles]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadVehicles();
    })();
    return () => {
      active = false;
    };
  }, [loadVehicles]);

  const handleSearchChange = (value) => {
    if (value) {
      setSearchParams({ q: value }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const filteredVehicles = useMemo(() => {
    const term = search.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchesSearch =
        !term ||
        v.vehicleName?.toLowerCase().includes(term) ||
        v.brand?.toLowerCase().includes(term) ||
        v.model?.toLowerCase().includes(term) ||
        v.registrationNumber?.toLowerCase().includes(term);

      const matchesType = typeFilter === 'all' || v.vehicleType === typeFilter;
      const matchesStatus = statusFilter === 'all' || v.status === statusFilter;
      const matchesTrans =
        transmissionFilter === 'all' || v.transmission === transmissionFilter;

      return matchesSearch && matchesType && matchesStatus && matchesTrans;
    });
  }, [vehicles, search, typeFilter, statusFilter, transmissionFilter]);

  const handleViewVehicle = async (vehicle) => {
    setViewingVehicle(vehicle);
    try {
      const res = await getVehicleById(vehicle._id);
      if (res?.vehicle) setViewingVehicle(res.vehicle);
    } catch {
      // Keep card data if detail refresh fails
    }
  };

  const openBookModal = (vehicle) => {
    const today = getTodayDateInput();
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    setBookingVehicle(vehicle);
    setPickupDate(today);
    setReturnDate(tomorrow);
    setBookingError('');
  };

  const daysCount = calculateDaysBetween(pickupDate, returnDate);
  const estimatedTotal = bookingVehicle
    ? daysCount * Number(bookingVehicle.pricePerDay || 0)
    : 0;

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!bookingVehicle) return;

    const today = getTodayDateInput();
    if (!pickupDate || !returnDate) {
      setBookingError('Please select both pickup and return dates');
      return;
    }
    if (pickupDate < today) {
      setBookingError('Pickup date cannot be in the past');
      return;
    }
    if (returnDate <= pickupDate) {
      setBookingError('Return date must be after pickup date');
      return;
    }

    setBookingLoading(true);
    setBookingError('');
    try {
      await createBooking({
        vehicleId: bookingVehicle._id,
        pickupDate,
        returnDate,
      });
      showToast('Booking submitted! Awaiting admin confirmation.', 'success');
      setBookingVehicle(null);
      navigate('/customer/bookings');
    } catch (err) {
      setBookingError(getErrorMessage(err, 'Failed to create booking'));
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Vehicles</h1>
          <p className="page-subtitle">
            Explore our fleet, inspect vehicle specs, and book conflict-free rental dates
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-outline" onClick={fetchVehicles}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-sm btn-outline" onClick={fetchVehicles}>
            Retry
          </button>
        </div>
      )}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body" style={{ padding: 16 }}>
          <div className="toolbar" style={{ marginBottom: 0 }}>
            <div className="toolbar-group">
              <div className="search-input-wrap">
                <Search size={16} />
                <input
                  type="search"
                  className="input"
                  value={search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search vehicle name, brand, model..."
                  aria-label="Search vehicles"
                />
              </div>

              <select
                className="select select-compact"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="Filter by vehicle type"
              >
                <option value="all">All Types</option>
                <option value="car">Car</option>
                <option value="suv">SUV</option>
                <option value="bike">Bike</option>
                <option value="van">Van</option>
              </select>

              <select
                className="select select-compact"
                value={transmissionFilter}
                onChange={(e) => setTransmissionFilter(e.target.value)}
                aria-label="Filter by transmission"
              >
                <option value="all">Any Transmission</option>
                <option value="automatic">Automatic</option>
                <option value="manual">Manual</option>
              </select>

              <select
                className="select select-compact"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All Statuses</option>
                <option value="available">Available</option>
                <option value="booked">Booked</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading available vehicles..." />
      ) : filteredVehicles.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Car}
            title="No vehicles match your search"
            description="Try clearing your filters to view more fleet options."
          />
        </div>
      ) : (
        <div className="vehicles-grid">
          {filteredVehicles.map((v) => (
            <VehicleCard
              key={v._id}
              vehicle={v}
              onView={handleViewVehicle}
              onBook={openBookModal}
            />
          ))}
        </div>
      )}

      {/* Vehicle Details Modal */}
      <Modal
        isOpen={Boolean(viewingVehicle)}
        onClose={() => setViewingVehicle(null)}
        title={viewingVehicle?.vehicleName || 'Vehicle Details'}
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setViewingVehicle(null)}
            >
              Close
            </button>
            {viewingVehicle && viewingVehicle.status !== 'maintenance' && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const target = viewingVehicle;
                  setViewingVehicle(null);
                  openBookModal(target);
                }}
              >
                <CalendarPlus size={15} />
                Book This Vehicle
              </button>
            )}
          </>
        }
      >
        {viewingVehicle && (
          <div style={{ display: 'grid', gap: 14 }}>
            {viewingVehicle.imageUrl && (
              <img
                src={viewingVehicle.imageUrl}
                alt={viewingVehicle.vehicleName}
                style={{
                  width: '100%',
                  height: 200,
                  objectFit: 'cover',
                  borderRadius: 12,
                }}
              />
            )}
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-item-label">Brand &amp; Model</div>
                <div className="detail-item-value">
                  {viewingVehicle.brand} {viewingVehicle.model} ({viewingVehicle.manufacturingYear})
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Price Per Day</div>
                <div className="detail-item-value">
                  {formatCurrency(viewingVehicle.pricePerDay)}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Fuel &amp; Transmission</div>
                <div className="detail-item-value" style={{ textTransform: 'capitalize' }}>
                  {viewingVehicle.fuelType} • {viewingVehicle.transmission}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Status</div>
                <div className="detail-item-value">
                  <StatusBadge status={viewingVehicle.status} />
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Registration</div>
                <div className="detail-item-value">{viewingVehicle.registrationNumber}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Seating</div>
                <div className="detail-item-value">{viewingVehicle.seatingCapacity} passengers</div>
              </div>
            </div>
            {viewingVehicle.description && (
              <div className="detail-item">
                <div className="detail-item-label">About this vehicle</div>
                <div className="detail-item-value" style={{ fontWeight: 500 }}>
                  {viewingVehicle.description}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Book Vehicle Modal */}
      <Modal
        isOpen={Boolean(bookingVehicle)}
        onClose={() => !bookingLoading && setBookingVehicle(null)}
        title={`Book ${bookingVehicle?.vehicleName || 'Vehicle'}`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setBookingVehicle(null)}
              disabled={bookingLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="create-booking-form"
              className="btn btn-secondary"
              disabled={bookingLoading || daysCount <= 0}
            >
              {bookingLoading ? 'Booking...' : 'Confirm Booking Request'}
            </button>
          </>
        }
      >
        {bookingVehicle && (
          <form
            id="create-booking-form"
            onSubmit={handleCreateBooking}
            style={{ display: 'grid', gap: 14 }}
          >
            {bookingError && (
              <div className="alert alert-danger" style={{ marginBottom: 2 }}>
                {bookingError}
              </div>
            )}

            <div className="detail-item">
              <div className="detail-item-label">Selected Vehicle</div>
              <div className="detail-item-value">
                {bookingVehicle.vehicleName} — {formatCurrency(bookingVehicle.pricePerDay)}/day
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="book-pickup">Pickup Date *</label>
              <input
                id="book-pickup"
                type="date"
                className="input"
                min={getTodayDateInput()}
                value={pickupDate}
                onChange={(e) => {
                  setPickupDate(e.target.value);
                  setBookingError('');
                }}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="book-return">Return Date *</label>
              <input
                id="book-return"
                type="date"
                className="input"
                min={pickupDate || getTodayDateInput()}
                value={returnDate}
                onChange={(e) => {
                  setReturnDate(e.target.value);
                  setBookingError('');
                }}
              />
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-item-label">Duration</div>
                <div className="detail-item-value">
                  {daysCount > 0 ? `${daysCount} day(s)` : 'Select valid dates'}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Estimated Total</div>
                <div className="detail-item-value" style={{ color: 'var(--color-secondary)' }}>
                  {formatCurrency(estimatedTotal)}
                </div>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
