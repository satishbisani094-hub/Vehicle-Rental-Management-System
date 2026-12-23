import { useState } from 'react';
import { Car, Fuel, Settings2, Users, Eye, Pencil, Trash2, CalendarPlus } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatCurrency } from '../utils/formatters';

export default function VehicleCard({
  vehicle,
  onView,
  onEdit,
  onDelete,
  onBook,
  isAdmin = false,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="vehicle-card">
      <div className="vehicle-media">
        {vehicle.imageUrl && !imgFailed ? (
          <img
            src={vehicle.imageUrl}
            alt={vehicle.vehicleName}
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="vehicle-media-fallback">
            <Car size={40} />
            <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.9 }}>
              {vehicle.brand} {vehicle.model}
            </span>
          </div>
        )}

        <div className="vehicle-media-badge">
          <StatusBadge status={vehicle.status} />
        </div>

        <span className="vehicle-type-pill">{vehicle.vehicleType}</span>
      </div>

      <div className="vehicle-card-body">
        <div className="vehicle-title-row">
          <div>
            <h3 className="vehicle-name">{vehicle.vehicleName}</h3>
            <div className="vehicle-sub">
              {vehicle.brand} {vehicle.model} • {vehicle.manufacturingYear}
            </div>
            <div className="vehicle-sub" style={{ marginTop: 4 }}>
              <span className="mono-id">{vehicle.registrationNumber}</span>
            </div>
          </div>

          <div className="vehicle-price">
            <strong>{formatCurrency(vehicle.pricePerDay)}</strong>
            <span>per day</span>
          </div>
        </div>

        <div className="vehicle-specs">
          <div className="vehicle-spec-item" title="Fuel type">
            <Fuel size={14} />
            <span>{vehicle.fuelType}</span>
          </div>
          <div className="vehicle-spec-item" title="Transmission">
            <Settings2 size={14} />
            <span>{vehicle.transmission}</span>
          </div>
          <div className="vehicle-spec-item" title="Seating capacity">
            <Users size={14} />
            <span>{vehicle.seatingCapacity} seats</span>
          </div>
        </div>

        <div className="vehicle-card-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ flex: 1 }}
            onClick={() => onView?.(vehicle)}
          >
            <Eye size={14} />
            Details
          </button>

          {isAdmin ? (
            <>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onEdit?.(vehicle)}
                aria-label={`Edit ${vehicle.vehicleName}`}
              >
                <Pencil size={14} />
                Edit
              </button>
              <button
                type="button"
                className="btn btn-ghost-danger btn-sm"
                onClick={() => onDelete?.(vehicle)}
                aria-label={`Delete ${vehicle.vehicleName}`}
              >
                <Trash2 size={14} />
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
              disabled={vehicle.status === 'maintenance'}
              onClick={() => onBook?.(vehicle)}
            >
              <CalendarPlus size={14} />
              {vehicle.status === 'maintenance' ? 'Maintenance' : 'Book Now'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
