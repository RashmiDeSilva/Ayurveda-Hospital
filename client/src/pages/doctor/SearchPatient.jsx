import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../../components/common/SearchBar';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import { patientService } from '../../services/patientService';
import { Search, ArrowRight, UserCheck } from 'lucide-react';

const SearchPatient = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (val) => {
    setQuery(val);
    if (!val.trim()) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      const res = await patientService.searchPatients(val);
      setResults(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      header: 'Patient ID',
      accessor: 'patientId',
      render: (row) => <span className="font-bold text-ayurveda-700">{row.patientId}</span>
    },
    { header: 'Full Name', accessor: 'fullName' },
    { header: 'Telephone', accessor: 'phone' },
    { header: 'NIC', accessor: 'nic', render: (row) => row.nic || '-' },
    { header: 'Gender / Age', render: (row) => `${row.gender} ${row.age ? `(${row.age} yrs)` : ''}` },
    {
      header: 'Action',
      render: (row) => (
        <Button
          size="sm"
          onClick={() => navigate(`/doctor/patient/${row._id}`)}
          icon={ArrowRight}
        >
          View Medical File
        </Button>
      )
    }
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Search Patient Records</h2>
        <p className="text-xs text-slate-500">
          Enter Telephone number, Patient ID, NIC, or Full Name to locate patient file
        </p>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <SearchBar
          value={query}
          onChange={handleSearch}
          onClear={() => {
            setQuery('');
            setResults([]);
          }}
          placeholder="Search by Telephone Number (e.g. 0771234567)..."
        />
      </div>

      <Table
        columns={columns}
        data={results}
        isLoading={loading}
        emptyMessage={query ? `No patients found for '${query}'.` : 'Type a telephone number or name above to search.'}
      />
    </div>
  );
};

export default SearchPatient;
