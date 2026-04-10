import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Trash2, Edit3, Save, X, Download, FileText, LayoutList, AlignLeft, Calendar } from 'lucide-react';

export default function NoteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editSummary, setEditSummary] = useState('');
  const [editKeyPoints, setEditKeyPoints] = useState('');
  const [activeTab, setActiveTab] = useState('summary');

  useEffect(() => {
    fetchNote();
  }, [id]);

  const fetchNote = async () => {
    try {
      const res = await api.get(`/notes/${id}`);
      setNote(res.data);
      setEditSummary(res.data.summaryNotes);
      setEditKeyPoints(res.data.keyPoints);
    } catch (err) {
      console.error(err);
      navigate('/notes');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this note?")) {
      await api.delete(`/notes/${id}`);
      navigate('/notes');
    }
  };

  const handleSave = async () => {
    try {
      const res = await api.put(`/notes/${id}`, {
        summaryNotes: editSummary,
        keyPoints: editKeyPoints
      });
      setNote({ ...note, summaryNotes: res.data.summaryNotes, keyPoints: res.data.keyPoints });
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadTxt = () => {
    if (!note) return;
    const content = `Title: ${note.videoTitle}\n\nKey Points:\n${note.keyPoints}\n\nSummary:\n${note.summaryNotes}\n\nOriginal Video: ${note.videoUrl}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.videoTitle.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '_')}_notes.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto mt-10 animate-pulse">
      <div className="h-10 bg-slate-200 rounded w-2/3 mb-6"></div>
      <div className="h-64 bg-slate-100 rounded-xl"></div>
    </div>
  );
  if (!note) return null;

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 leading-tight">{note.videoTitle}</h1>
          <div className="flex items-center gap-4 mt-3 text-sm text-slate-500">
            <a href={note.videoUrl} target="_blank" rel="noreferrer" className="text-primary-600 hover:text-primary-800 font-medium hover:underline flex items-center">
              Watch Video 
            </a>
            <span className="flex items-center"><Calendar className="w-4 h-4 mr-1"/> {new Date(note.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isEditing ? (
            <>
              <button onClick={() => setIsEditing(true)} className="flex items-center px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg transition font-medium">
                <Edit3 className="w-4 h-4 mr-2" /> Edit
              </button>
              <button onClick={handleDownloadTxt} className="flex items-center px-4 py-2 bg-slate-800 text-white hover:bg-slate-900 rounded-lg transition font-medium shadow-sm">
                <Download className="w-4 h-4 mr-2" /> Download Formatted .TXT
              </button>
              <button onClick={handleDelete} className="flex items-center px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition font-medium border border-red-100">
                <Trash2 className="w-4 h-4 mr-2" /> Delete
              </button>
            </>
          ) : (
            <>
              <button onClick={handleSave} className="flex items-center px-4 py-2 bg-primary-600 text-white hover:bg-primary-700 rounded-lg transition font-medium shadow-sm">
                <Save className="w-4 h-4 mr-2" /> Save Changes
              </button>
              <button onClick={() => setIsEditing(false)} className="flex items-center px-4 py-2 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded-lg transition font-medium">
                <X className="w-4 h-4 mr-2" /> Cancel
              </button>
            </>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="flex border-b border-slate-200">
          <button 
            className={`flex-1 flex justify-center items-center gap-2 py-4 font-medium transition-colors ${activeTab === 'summary' ? 'bg-primary-50 text-primary-700 border-b-2 border-primary-600' : 'text-slate-500 hover:bg-slate-50'}`}
            onClick={() => setActiveTab('summary')}
          >
            <LayoutList className="w-5 h-5"/> Summary & Key Points
          </button>
          <button 
            className={`flex-1 flex justify-center items-center gap-2 py-4 font-medium transition-colors ${activeTab === 'transcript' ? 'bg-primary-50 text-primary-700 border-b-2 border-primary-600' : 'text-slate-500 hover:bg-slate-50'}`}
            onClick={() => setActiveTab('transcript')}
          >
            <AlignLeft className="w-5 h-5"/> Full Transcript
          </button>
        </div>

        <div className="p-8">
          {activeTab === 'summary' && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h3 className="text-xl font-bold flex items-center text-slate-800 mb-4 border-b pb-2"><FileText className="w-5 h-5 mr-2 text-primary-600"/> Key Points</h3>
                {isEditing ? (
                  <textarea 
                    value={editKeyPoints} 
                    onChange={e => setEditKeyPoints(e.target.value)}
                    className="w-full h-48 border border-primary-300 rounded-xl p-4 focus:outline-none focus:ring-4 focus:ring-primary-500/20 text-slate-700"
                  />
                ) : (
                  <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 whitespace-pre-wrap text-slate-700 leading-relaxed shadow-sm">
                    {note.keyPoints}
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold flex items-center text-slate-800 mb-4 border-b pb-2"><AlignLeft className="w-5 h-5 mr-2 text-primary-600"/> Detailed Summary</h3>
                {isEditing ? (
                  <textarea 
                    value={editSummary} 
                    onChange={e => setEditSummary(e.target.value)}
                    className="w-full h-48 border border-primary-300 rounded-xl p-4 focus:outline-none focus:ring-4 focus:ring-primary-500/20 text-slate-700"
                  />
                ) : (
                  <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 whitespace-pre-wrap text-slate-700 leading-relaxed shadow-sm">
                    {note.summaryNotes}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'transcript' && (
            <div className="animate-fade-in">
              <div className="bg-slate-900 text-slate-300 p-6 rounded-xl font-mono text-sm whitespace-pre-wrap h-[600px] overflow-y-auto leading-relaxed border border-slate-800 shadow-inner">
                {note.transcript}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
