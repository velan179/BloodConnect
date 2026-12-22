export default function StatsSummary({ totalDonors, availableDonors, filteredCount }) {
  return (
    <div className="stats-row">
      <div className="stat-card">
        <p>Total Registered Donors</p>
        <h2>{totalDonors}</h2>
      </div>
      <div className="stat-card">
        <p>Currently Available</p>
        <h2>{availableDonors}</h2>
      </div>
      <div className="stat-card">
        <p>Matching Filter</p>
        <h2>{filteredCount}</h2>
      </div>
    </div>
  );
}
