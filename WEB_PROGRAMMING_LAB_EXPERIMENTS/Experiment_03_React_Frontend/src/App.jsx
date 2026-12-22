import { useEffect, useMemo, useState } from 'react';
import StatsSummary from './components/StatsSummary';
import DonorCard from './components/DonorCard';

const INITIAL_DONORS = [
  { id: 1, name: 'Arjun Kumar', bloodGroup: 'O+', city: 'Chennai', donations: 4, available: true },
  { id: 2, name: 'Priya Nair', bloodGroup: 'A+', city: 'Coimbatore', donations: 2, available: true },
  { id: 3, name: 'Karthik Rajan', bloodGroup: 'B+', city: 'Madurai', donations: 5, available: false },
  { id: 4, name: 'Meera Krishnan', bloodGroup: 'O-', city: 'Chennai', donations: 3, available: true },
];

const BLOOD_GROUPS = ['ALL', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export default function App() {
  const [donors, setDonors] = useState(INITIAL_DONORS);
  const [selectedGroup, setSelectedGroup] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [newName, setNewName] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newGroup, setNewGroup] = useState('O+');

  // Demonstrate useEffect hook updating document title when donor count changes
  useEffect(() => {
    const available = donors.filter((d) => d.available).length;
    document.title = `BloodConnect React Lab (${available}/${donors.length} Available)`;
  }, [donors]);

  // Demonstrate useMemo for derived filtered donor list
  const filteredDonors = useMemo(() => {
    return donors.filter((donor) => {
      const matchesGroup = selectedGroup === 'ALL' || donor.bloodGroup === selectedGroup;
      const matchesText =
        donor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        donor.city.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesGroup && matchesText;
    });
  }, [donors, selectedGroup, searchTerm]);

  const handleToggleAvailability = (id) => {
    setDonors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, available: !d.available } : d))
    );
  };

  const handleAddDonor = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newCity.trim()) return;
    setDonors((prev) => [
      {
        id: Date.now(),
        name: newName.trim(),
        city: newCity.trim(),
        bloodGroup: newGroup,
        donations: 0,
        available: true,
      },
      ...prev,
    ]);
    setNewName('');
    setNewCity('');
  };

  const availableCount = donors.filter((d) => d.available).length;

  return (
    <div className="page">
      <div className="header">
        <span className="tag">Experiment 03 • React Components, Props & Hooks</span>
        <h1>Blood Donor Directory (Interactive React Frontend)</h1>
        <p style={{ color: '#64748b', marginTop: '6px' }}>
          Demonstrating functional components, props, useState, useEffect, and useMemo hooks.
        </p>
      </div>

      <StatsSummary
        totalDonors={donors.length}
        availableDonors={availableCount}
        filteredCount={filteredDonors.length}
      />

      <form className="add-form" onSubmit={handleAddDonor}>
        <input
          className="input"
          type="text"
          placeholder="Donor Name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <input
          className="input"
          type="text"
          placeholder="City"
          value={newCity}
          onChange={(e) => setNewCity(e.target.value)}
        />
        <select
          className="select"
          value={newGroup}
          onChange={(e) => setNewGroup(e.target.value)}
        >
          {BLOOD_GROUPS.filter((g) => g !== 'ALL').map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>
        <button className="btn btn-primary" type="submit">
          Add Donor
        </button>
      </form>

      <div className="toolbar">
        <input
          className="input"
          type="text"
          placeholder="Search by donor name or city..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="select"
          value={selectedGroup}
          onChange={(e) => setSelectedGroup(e.target.value)}
        >
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>
              {bg === 'ALL' ? 'All Blood Groups' : bg}
            </option>
          ))}
        </select>
      </div>

      <div className="grid">
        {filteredDonors.map((donor) => (
          <DonorCard
            key={donor.id}
            donor={donor}
            onToggleAvailability={handleToggleAvailability}
          />
        ))}
      </div>
    </div>
  );
}
