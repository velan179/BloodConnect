export default function DonorCard({ donor, onToggleAvailability }) {
  return (
    <div className="donor-card">
      <div className="donor-top">
        <strong>{donor.name}</strong>
        <span className="blood-pill">{donor.bloodGroup}</span>
      </div>
      <div style={{ fontSize: '14px', color: '#475569' }}>
        <div>City: {donor.city}</div>
        <div>Donations Completed: {donor.donations}</div>
      </div>
      <div className="donor-top">
        <span
          className={`status-pill ${
            donor.available ? 'status-available' : 'status-unavailable'
          }`}
        >
          {donor.available ? 'Available' : 'Unavailable'}
        </span>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => onToggleAvailability(donor.id)}
        >
          Toggle Status
        </button>
      </div>
    </div>
  );
}
