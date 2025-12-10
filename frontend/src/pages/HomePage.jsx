import React, { useState, useMemo, useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore'; 
import { useNavigate } from 'react-router-dom'; // Import useNavigate for redirection after logout

// Define how many users should be shown per page
const USERS_PER_PAGE = 10;

const HomePage = () => {
  // --- Zustand Store State and Actions ---
  // We still need the main user state/action for the user list
  const { allUsers, isFetchingUsers, fetchAllUsers, logout } = useAuthStore();
  
  const navigate = useNavigate(); // Hook for navigation

  // --- Local Component State ---
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('All'); 
  const [currentPage, setCurrentPage] = useState(1); // New state for pagination

  // --- Handlers ---
  const handleLogout = async () => {
    await logout();
    // Redirect to the login page after successful logout
    navigate('/login'); 
  };
  
  // Reset page when search/filter changes
  useEffect(() => {
      setCurrentPage(1);
  }, [searchTerm, selectedCity]);

  // --- Fetch Data Effect ---
  useEffect(() => {
    fetchAllUsers();
  }, [fetchAllUsers]); 

  // --- Filtering Logic (No Change Here) ---
  const cities = useMemo(() => {
    const uniqueCities = [...new Set(allUsers.map(user => user.city))];
    return ['All', ...uniqueCities].sort();
  }, [allUsers]);

  // First, filter the users based on search and city
  const filteredUsers = useMemo(() => {
    return allUsers.filter(user => {
      const searchLower = searchTerm.toLowerCase();
      
      const cityMatch = selectedCity === 'All' || user.city === selectedCity;

      const searchMatch = 
        user.fullName.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower);

      return cityMatch && searchMatch;
    });
  }, [searchTerm, selectedCity, allUsers]);


  // --- New Pagination Logic ---

  // 1. Calculate the data for the current page
  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);
  const indexOfLastUser = currentPage * USERS_PER_PAGE;
  const indexOfFirstUser = indexOfLastUser - USERS_PER_PAGE;
  
  // 2. Slice the filtered list to get only the users for the current page
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

  // 3. Pagination click handler
  const paginate = (pageNumber) => {
      if (pageNumber >= 1 && pageNumber <= totalPages) {
          setCurrentPage(pageNumber);
      }
  };
  
  // --- Conditional Rendering for Loading ---
  if (isFetchingUsers) {
    return (
      <div className='max-w-4xl mx-auto p-8 text-center text-xl text-blue-400'>
        <p>Loading user data...</p>
      </div>
    );
  }

  // --- Component Render ---
  return (
    <div className='max-w-4xl mx-auto p-4 md:p-8'>
      {/* Header and Logout Button */}
      <div className='flex justify-between items-center mb-6'>
        <h1 className='text-3xl font-bold text-cyan-400'>
          User Management Dashboard
        </h1>
        <button
          onClick={handleLogout}
          className='px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white font-medium transition duration-150'
        >
          Logout
        </button>
      </div>


      {/* --- Search and Filter Controls --- */}
      <div className='flex flex-col sm:flex-row gap-4 mb-6'>
        {/* Search Input */}
        <input
          type='text'
          placeholder='Search by name or email...'
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className='w-full sm:flex-1 p-3 border border-gray-700 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
        />

        {/* City Filter Dropdown */}
        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className='w-full sm:w-1/3 p-3 border border-gray-700 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer'
        >
          {cities.map(city => (
            <option key={city} value={city}>
              {city === 'All' ? 'Filter by City (All)' : city}
            </option>
          ))}
        </select>
      </div>

      {/* --- Users Table --- */}
      <div className='overflow-x-auto shadow-lg rounded-lg border border-gray-700'>
        <table className='min-w-full divide-y divide-gray-700'>
          {/* Table Head */}
          <thead className='bg-gray-700'>
            <tr>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'>
                Full Name
              </th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'>
                Email
              </th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'>
                City
              </th>
            </tr>
          </thead>
          {/* Table Body - Now mapping over currentUsers */}
          <tbody className='bg-gray-800 divide-y divide-gray-700'>
            {currentUsers.length > 0 ? (
              currentUsers.map((user) => (
                <tr key={user._id || user.id} className='hover:bg-gray-700 transition duration-150'>
                  <td className='px-6 py-4 whitespace-nowrap text-sm font-medium text-white'>
                    {user.fullName}
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-400'>
                    {user.email}
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-400'>
                    {user.city}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan='3' className='px-6 py-4 text-center text-sm text-gray-400'>
                  No users found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* --- Pagination Controls --- */}
      {totalPages > 1 && (
        <div className='flex justify-center items-center space-x-2 mt-6'>
          <button
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className='px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded disabled:opacity-50 text-white'
          >
            Previous
          </button>
          
          {/* Render page numbers (simple example) */}
          {[...Array(totalPages).keys()].map(number => (
            <button
              key={number + 1}
              onClick={() => paginate(number + 1)}
              className={`px-3 py-1 rounded transition-colors ${
                currentPage === number + 1 
                  ? 'bg-blue-600 text-white font-bold' 
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {number + 1}
            </button>
          ))}

          <button
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
            className='px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded disabled:opacity-50 text-white'
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default HomePage;