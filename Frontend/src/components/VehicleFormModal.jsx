import { useState } from 'react';
import Modal from './Modal';

const buildInitialForm = (initialVehicle) => {
  if (!initialVehicle) {
    return {
      vehicleName: '',
      vehicleType: 'car',
      registrationNumber: '',
      brand: '',
      model: '',
      manufacturingYear: new Date().getFullYear(),
      fuelType: 'petrol',
      transmission: 'manual',
      seatingCapacity: 5,
      pricePerDay: '',
      status: 'available',
      description: '',
      imageUrl: '',
    };
  }
  return {
    vehicleName: initialVehicle.vehicleName || '',
    vehicleType: initialVehicle.vehicleType || 'car',
    registrationNumber: initialVehicle.registrationNumber || '',
    brand: initialVehicle.brand || '',
    model: initialVehicle.model || '',
    manufacturingYear: initialVehicle.manufacturingYear || new Date().getFullYear(),
    fuelType: initialVehicle.fuelType || 'petrol',
    transmission: initialVehicle.transmission || 'manual',
    seatingCapacity: initialVehicle.seatingCapacity || 5,
    pricePerDay: initialVehicle.pricePerDay ?? '',
    status: initialVehicle.status || 'available',
    description: initialVehicle.description || '',
    imageUrl: initialVehicle.imageUrl || '',
  };
};

export default function VehicleFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialVehicle = null,
  submitting = false,
}) {
  const [form, setForm] = useState(() => buildInitialForm(initialVehicle));
  const [errors, setErrors] = useState({});

  const isEditing = Boolean(initialVehicle);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.vehicleName.trim()) next.vehicleName = 'Vehicle name is required';
    if (!form.brand.trim()) next.brand = 'Brand is required';
    if (!form.model.trim()) next.model = 'Model is required';
    if (!form.registrationNumber.trim()) {
      next.registrationNumber = 'Registration number is required';
    }

    const year = Number(form.manufacturingYear);
    if (!Number.isFinite(year) || year < 1990 || year > new Date().getFullYear() + 1) {
      next.manufacturingYear = 'Enter a valid manufacturing year';
    }

    const seats = Number(form.seatingCapacity);
    if (!Number.isFinite(seats) || seats < 1) {
      next.seatingCapacity = 'Seating capacity must be at least 1';
    }

    const price = Number(form.pricePerDay);
    if (!Number.isFinite(price) || price < 1) {
      next.pricePerDay = 'Price per day must be a positive number';
    }

    if (form.imageUrl.trim() && !/^https?:\/\/.+/i.test(form.imageUrl.trim())) {
      next.imageUrl = 'Image URL must start with http:// or https://';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      vehicleName: form.vehicleName.trim(),
      vehicleType: form.vehicleType,
      registrationNumber: form.registrationNumber.trim().toUpperCase(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      manufacturingYear: Number(form.manufacturingYear),
      fuelType: form.fuelType,
      transmission: form.transmission,
      seatingCapacity: Number(form.seatingCapacity),
      pricePerDay: Number(form.pricePerDay),
      status: form.status,
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={submitting ? undefined : onClose}
      title={isEditing ? 'Edit Vehicle' : 'Add New Vehicle'}
      size="lg"
      footer={
        <>
          <button
            type="button"
            className="btn btn-outline"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="vehicle-form"
            className="btn btn-secondary"
            disabled={submitting}
          >
            {submitting ? 'Saving...' : isEditing ? 'Update Vehicle' : 'Add Vehicle'}
          </button>
        </>
      }
    >
      <form id="vehicle-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="vehicleName">Vehicle Name *</label>
            <input
              id="vehicleName"
              name="vehicleName"
              className={`input ${errors.vehicleName ? 'error' : ''}`}
              value={form.vehicleName}
              onChange={handleChange}
              placeholder="e.g. Hyundai Creta SX"
            />
            {errors.vehicleName && <span className="form-error">{errors.vehicleName}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="registrationNumber">Registration Number *</label>
            <input
              id="registrationNumber"
              name="registrationNumber"
              className={`input ${errors.registrationNumber ? 'error' : ''}`}
              value={form.registrationNumber}
              onChange={handleChange}
              placeholder="e.g. KA01AB1234"
            />
            {errors.registrationNumber && <span className="form-error">{errors.registrationNumber}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="brand">Brand *</label>
            <input
              id="brand"
              name="brand"
              className={`input ${errors.brand ? 'error' : ''}`}
              value={form.brand}
              onChange={handleChange}
              placeholder="e.g. Hyundai"
            />
            {errors.brand && <span className="form-error">{errors.brand}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="model">Model *</label>
            <input
              id="model"
              name="model"
              className={`input ${errors.model ? 'error' : ''}`}
              value={form.model}
              onChange={handleChange}
              placeholder="e.g. Creta"
            />
            {errors.model && <span className="form-error">{errors.model}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="vehicleType">Vehicle Type *</label>
            <select
              id="vehicleType"
              name="vehicleType"
              className="select"
              value={form.vehicleType}
              onChange={handleChange}
            >
              <option value="car">Car</option>
              <option value="suv">SUV</option>
              <option value="bike">Bike</option>
              <option value="van">Van</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="manufacturingYear">Manufacturing Year *</label>
            <input
              id="manufacturingYear"
              name="manufacturingYear"
              type="number"
              className={`input ${errors.manufacturingYear ? 'error' : ''}`}
              value={form.manufacturingYear}
              onChange={handleChange}
            />
            {errors.manufacturingYear && <span className="form-error">{errors.manufacturingYear}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="fuelType">Fuel Type *</label>
            <select
              id="fuelType"
              name="fuelType"
              className="select"
              value={form.fuelType}
              onChange={handleChange}
            >
              <option value="petrol">Petrol</option>
              <option value="diesel">Diesel</option>
              <option value="electric">Electric</option>
              <option value="hybrid">Hybrid</option>
              <option value="cng">CNG</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="transmission">Transmission *</label>
            <select
              id="transmission"
              name="transmission"
              className="select"
              value={form.transmission}
              onChange={handleChange}
            >
              <option value="manual">Manual</option>
              <option value="automatic">Automatic</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="seatingCapacity">Seating Capacity *</label>
            <input
              id="seatingCapacity"
              name="seatingCapacity"
              type="number"
              min="1"
              className={`input ${errors.seatingCapacity ? 'error' : ''}`}
              value={form.seatingCapacity}
              onChange={handleChange}
            />
            {errors.seatingCapacity && <span className="form-error">{errors.seatingCapacity}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="pricePerDay">Price Per Day (₹) *</label>
            <input
              id="pricePerDay"
              name="pricePerDay"
              type="number"
              min="1"
              className={`input ${errors.pricePerDay ? 'error' : ''}`}
              value={form.pricePerDay}
              onChange={handleChange}
              placeholder="e.g. 2500"
            />
            {errors.pricePerDay && <span className="form-error">{errors.pricePerDay}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="status">Availability Status</label>
            <select
              id="status"
              name="status"
              className="select"
              value={form.status}
              onChange={handleChange}
            >
              <option value="available">Available</option>
              <option value="booked">Booked</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="imageUrl">Image URL (optional)</label>
            <input
              id="imageUrl"
              name="imageUrl"
              type="url"
              className={`input ${errors.imageUrl ? 'error' : ''}`}
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://..."
            />
            {errors.imageUrl && <span className="form-error">{errors.imageUrl}</span>}
          </div>

          <div className="form-field full">
            <label className="form-label" htmlFor="description">Description (optional)</label>
            <textarea
              id="description"
              name="description"
              className="textarea"
              value={form.description}
              onChange={handleChange}
              placeholder="Features, mileage notes, or pickup instructions..."
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
