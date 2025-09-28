import { Calendar, Users, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';

function PollCard({ poll }) {
  const getCategoryColor = (category) => {
    const colors = {
      'Technology': 'bg-blue-100 text-blue-800',
      'Web Development': 'bg-green-100 text-green-800',
      'Workplace': 'bg-purple-100 text-purple-800',
      'Lifestyle': 'bg-orange-100 text-orange-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Link to={`/poll/${poll.id}`} className="block group">
      <div className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(poll.category)}`}>
                <Tag className="w-3 h-3 inline mr-1" />
                {poll.category}
              </span>
              {poll.isActive && (
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                  Active
                </span>
              )}
            </div>
            <h3 className="text-xl font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
              {poll.title}
            </h3>
            <p className="text-gray-600 mt-2 line-clamp-2">
              {poll.description}
            </p>
          </div>
        </div>
        
        <div className="flex items-center justify-between text-sm text-gray-500 mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{poll.totalVotes} votes</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{new Date(poll.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
          <div className="text-blue-600 font-medium group-hover:text-blue-700">
            Vote Now →
          </div>
        </div>
      </div>
    </Link>
  );
}

export default PollCard;