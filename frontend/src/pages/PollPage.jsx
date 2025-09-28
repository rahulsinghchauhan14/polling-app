import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users, Calendar, Tag, Zap } from 'lucide-react';
import { io } from 'socket.io-client';

function PollPage() {
  const { id } = useParams();
  const [poll, setPoll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasVoted, setHasVoted] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [recentVotes, setRecentVotes] = useState([]);
  const [socket, setSocket] = useState(null);

  const apiUrl = import.meta.env.VITE_API_BASE_URL;


useEffect(() => {
  setLoading(true);
  fetch(`${apiUrl}/api/pollById`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: parseInt(id, 10) })
  })
    .then(res => res.json())
    .then(data => {
      if (data) {
        setPoll({ ...data });
        setIsConnected(true);
      } else {
        setPoll(null);
        setIsConnected(false);
      }
      setLoading(false);
    })
    .catch(err => {
      console.error('Failed to fetch poll:', err);
      setLoading(false);
      setIsConnected(false);
    });
}, [id]);


useEffect(() => {
  const socket = io(apiUrl);

  socket.on('connect', () => {
    console.log('Connected to WebSocket');
  });

  socket.on('voteCast', ({ pollId, optionId, updatedPoll }) => {
    if (pollId === poll?.id) {
      setPoll(updatedPoll);
      
      // Show live notification or animation for optionId voted by other users
      const optionText = updatedPoll.options.find(opt => opt.id === optionId)?.text;
      setRecentVotes(prev => [
        { id: Date.now(), option: optionText, count: 1, isUser: false },
        ...prev.slice(0, 4),
      ]);
    }
  });

  return () => {
    socket.disconnect();
  };
}, [poll, apiUrl]);


  const handleVote = (optionId) => {
    if (!hasVoted && poll) {
      // Optimistically update vote count
      setPoll(prevPoll => ({
        ...prevPoll,
        options: prevPoll.options.map(option =>
          option.id === optionId
            ? { ...option, votes: option.votes + 1 }
            : option
        ),
        totalVotes: prevPoll.totalVotes + 1
      }));
      setHasVoted(true);

      // Add user's vote to recentVotes
      const optionText = poll.options.find(opt => opt.id === optionId)?.text;
      setRecentVotes(prev => [
        { id: Date.now(), option: optionText, count: 1, isUser: true },
        ...prev.slice(0, 4)
      ]);

      // Send vote to backend
      fetch(`${apiUrl}/api/poll/${poll.id}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optionId }),
      })
        .then(res => {
          if (!res.ok) throw new Error('Voting failed');
          return res.json();
        })
        .catch(err => {
          console.error(err);
          // Optional: implement rollback logic here
        });
    }
  };

  const resetVote = () => {
    setHasVoted(false);
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Technology': 'bg-blue-100 text-blue-800',
      'Web Development': 'bg-green-100 text-green-800',
      'Workplace': 'bg-purple-100 text-purple-800',
      'Lifestyle': 'bg-orange-100 text-orange-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8 shadow-2xl">
          <div className="text-gray-600 text-lg">Loading poll...</div>
        </div>
      </div>
    );
  }

  if (!poll) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8 shadow-2xl text-center">
          <div className="text-red-600 text-lg mb-4">Poll not found</div>
          <Link to="/" className="text-blue-600 hover:text-blue-700 font-medium">
            ← Back to all polls
          </Link>
        </div>
      </div>
    );
  }

  const totalVotes = poll.options?.reduce((sum, option) => sum + (option.votes || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link to="/" className="inline-flex items-center text-white hover:text-white/80 transition-colors">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to all polls
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Poll */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl p-8 shadow-2xl">
              {/* Poll Header */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(poll.category)}`}>
                    <Tag className="w-4 h-4 inline mr-1" />
                    {poll.category}
                  </span>
                  {poll.isActive && (
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium flex items-center gap-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      Live
                    </span>
                  )}
                  {isConnected && (
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      Real-time
                    </span>
                  )}
                </div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">{poll.title}</h1>
                <h2 className="text-xl text-gray-600 mb-4">{poll.question}</h2>
                <p className="text-gray-500">{poll.description}</p>
              </div>

              {/* Poll Options */}
              <div className="space-y-4 mb-6">
                {poll.options?.map((option) => {
                  const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
                  
                  return (
                    <div key={option.id} className="relative">
                      <button
                        className={`w-full p-4 border-2 rounded-lg transition-all duration-300 flex justify-between items-center text-left ${
                          hasVoted 
                            ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-70' 
                            : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50 hover:-translate-y-1 hover:shadow-lg cursor-pointer'
                        }`}
                        onClick={() => handleVote(option.id)}
                        disabled={hasVoted}
                      >
                        <span className="font-medium text-gray-800">{option.text}</span>
                        <span className="text-gray-600 text-sm">{option.votes || 0} votes</span>
                      </button>
                      
                      {hasVoted && (
                        <div className="relative mt-2 h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-1000 ease-out rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                          <span className="absolute -top-6 right-0 text-sm text-gray-600 font-medium">
                            {percentage}%
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              {/* Poll Actions */}
              <div className="text-center pt-6 border-t border-gray-200">
                <div className="flex items-center justify-center gap-6 mb-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{totalVotes} total votes</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Created {new Date(poll.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                {hasVoted && (
                  <button 
                    className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-300 font-medium"
                    onClick={resetVote}
                  >
                    Vote Again
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Live Activity Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-2xl">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-blue-500" />
                Live Activity
              </h3>
              
              {recentVotes.length === 0 ? (
                <div className="text-gray-500 text-sm text-center py-8">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Users className="w-6 h-6 text-gray-400" />
                  </div>
                  Waiting for votes...
                </div>
              ) : (
                <div className="space-y-3">
                  {recentVotes.map((vote, index) => (
                    <div 
                      key={vote.id}
                      className={`p-3 rounded-lg border transition-all duration-500 ${
                        vote.isUser 
                          ? 'bg-blue-50 border-blue-200' 
                          : 'bg-gray-50 border-gray-200'
                      } ${index === 0 ? 'animate-pulse' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-800">
                          {vote.isUser ? 'You' : 'Someone'} voted
                        </span>
                        <span className="text-xs text-gray-500">
                          +{vote.count}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        "{vote.option}"
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span>Live updates enabled</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PollPage;