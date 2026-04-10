import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Search, FileText, Calendar } from 'lucide-react';

export default function NotesList() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotes();
  }, [search]);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notes', { params: { search } });
      setNotes(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Your Notes</h1>
          <p className="text-slate-500 mt-1">Manage and revisit your AI generated summaries</p>
        </div>
        <div className="relative w-full md:w-80 shadow-sm transition-all focus-within:shadow-md rounded-xl">
          <Search className="absolute left-3 top-3.5 text-slate-400 w-5 h-5 relative-icon" style={{ top: '14px' }} />
          <input
            type="text"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-slate-200 bg-white p-3 pr-3 text-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
            style={{ paddingLeft: '40px' }}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="bg-slate-200 h-48 rounded-2xl animate-pulse"></div>)}
        </div>
      ) : notes.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center">
          <FileText className="w-16 h-16 text-slate-300 mb-4" />
          <p className="text-slate-500 text-lg font-medium">No notes found.</p>
          <p className="text-slate-400 mb-6">Create your first AI summary from a YouTube link.</p>
          <Link to="/" className="text-white font-medium px-6 py-3 bg-primary-600 hover:bg-primary-700 rounded-xl shadow transition-colors">Start Generating</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {notes.map(note => (
            <Link key={note.id} to={`/notes/${note.id}`} className="block group">
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary-200 transition-all duration-300 transform group-hover:-translate-y-1 h-full flex flex-col relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-primary-400 to-primary-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                
                <h3 className="font-bold text-xl text-slate-800 line-clamp-2 mb-3 pr-2">{note.videoTitle}</h3>
                
                <p className="text-slate-600 text-sm line-clamp-3 mb-6 flex-grow whitespace-pre-wrap">
                  {note.summaryNotes.replace('Mocked Summary:', '').trim()}
                </p>
                
                <div className="flex items-center text-xs text-slate-400 mt-auto pt-4 border-t border-slate-50">
                  <Calendar className="w-3.5 h-3.5 mr-1.5" />
                  {new Date(note.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                  })}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
