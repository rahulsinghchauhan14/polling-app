import { useState, useEffect } from 'react';
import { Search, Filter, BarChart3 } from 'lucide-react';
import PollCard from '../components/PollCard';

function HomePage() {
  const [polls, setPolls] = useState([]);
  const [filteredPolls, setFilteredPolls] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const apiUrl = import.meta.env.VITE_API_BASE_URL;


  useEffect(() => {
    fetch(`${apiUrl}/api/polls`)
      .then(res => res.json())
      .then(data => {
        setPolls(data);
        setFilteredPolls(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching poll data:', err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let filtered = polls;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(poll =>
        poll.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        poll.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
        poll.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(poll => poll.category === selectedCategory);
    }

    setFilteredPolls(filtered);
  }, [polls, searchTerm, selectedCategory]);

  const categories = ['all', ...new Set(polls.map(poll => poll.category))];
  const totalVotes = polls.reduce((sum, poll) => sum + poll.totalVotes, 0);
  const activePolls = polls.filter(poll => poll.isActive).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8 shadow-2xl">
          <div className="text-gray-600 text-lg">Loading polls...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <BarChart3 className="w-8 h-8" />
                Live Polling Hub
              </h1>
              <p className="text-white/80 mt-1">Participate in real-time polls and see live results</p>
            </div>
            <div className="flex items-center gap-6 text-white">
              <div className="text-center">
                <div className="text-2xl font-bold">{polls.length}</div>
                <div className="text-sm text-white/80">Total Polls</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{activePolls}</div>
                <div className="text-sm text-white/80">Active</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{totalVotes}</div>
                <div className="text-sm text-white/80">Total Votes</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search and Filter */}
        <div className="bg-white rounded-xl p-6 shadow-lg mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search polls..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="pl-10 pr-8 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Polls Grid */}
        {filteredPolls.length === 0 ? (
          <div className="bg-white rounded-xl p-12 shadow-lg text-center">
            <div className="text-gray-500 text-lg">No polls found matching your criteria</div>
            <p className="text-gray-400 mt-2">Try adjusting your search or filter settings</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPolls.map(poll => (
              <PollCard key={poll.id} poll={poll} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;