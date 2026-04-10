import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { PlaySquare, Send } from 'lucide-react';

export default function Dashboard() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!url.includes('youtube.com') && !url.includes('youtu.be')) {
      setError('Please enter a valid YouTube URL');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/notes', { videoUrl: url });
      navigate(`/notes/${res.data.id}`);
    } catch (err) {
      setError('Failed to generate notes. Ensure the URL is correct or server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-12 bg-white p-8 rounded-2xl shadow-xl border border-slate-100 text-center animate-fade-in">
      <PlaySquare className="w-16 h-16 mx-auto text-red-500 mb-6 drop-shadow-md" />
      <h1 className="text-4xl font-extrabold text-slate-800 mb-4 bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-500">
        Generate AI Notes from YouTube
      </h1>
      <p className="text-slate-500 mb-8 max-w-lg mx-auto leading-relaxed">
        Paste any YouTube video URL below, and we'll automatically extract the transcript, summarize the key points, and create organized notes for you in seconds.
      </p>
      
      <form onSubmit={handleGenerate} className="flex flex-col gap-4 max-w-xl mx-auto">
        <div className="relative">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full bg-slate-50 border border-slate-200 p-4 pl-5 pr-16 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-slate-700 shadow-sm text-lg"
            required
            disabled={loading}
          />
          <button 
            type="submit" 
            disabled={loading || !url}
            className="absolute right-2 top-2 bottom-2 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-5 rounded-lg flex items-center transition-colors shadow-md"
          >
            {loading ? <PlaySquare className="w-5 h-5 animate-pulse" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
        {error && <p className="text-red-500 font-medium text-sm text-left px-2">{error}</p>}
      </form>
      
      {loading && (
        <div className="mt-12 text-slate-500 flex flex-col items-center animate-pulse">
          <div className="w-12 h-12 border-4 border-slate-100 border-t-primary-500 rounded-full animate-spin mb-5"></div>
          <p className="font-medium text-lg text-slate-700">Analyzing Video & Extracting Transcript...</p>
          <p className="text-sm mt-1 text-slate-400">Synthesizing key points via AI. This might take a moment.</p>
        </div>
      )}
    </div>
  );
}
