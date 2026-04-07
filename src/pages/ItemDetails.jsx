import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Tag, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { api } from '../api/mockApi';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/ui/Modal';

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState(false);
  
  // Claim form state
  const [message, setMessage] = useState('');
  const [proof, setProof] = useState('');

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const data = await api.getItemById(id);
        setItem(data);
      } catch (err) {
        console.error('Failed to fetch item', err);
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  const handleClaim = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await api.createClaim({
        itemId: item.id,
        claimerId: user.id,
        message,
        proof
      });
      setClaimSuccess(true);
      setTimeout(() => {
        setIsModalOpen(false);
        setClaimSuccess(false);
        setMessage('');
        setProof('');
      }, 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 w-full animate-pulse">
        <div className="h-8 bg-slate-200 w-24 mb-6 rounded"></div>
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 flex flex-col md:flex-row">
          <div className="w-full md:w-1/2 h-64 md:h-96 bg-slate-200"></div>
          <div className="p-8 w-full md:w-1/2 space-y-4">
            <div className="h-4 bg-slate-200 w-20 rounded"></div>
            <div className="h-8 bg-slate-200 w-3/4 rounded"></div>
            <div className="h-24 bg-slate-200 w-full rounded mt-4"></div>
            <div className="h-12 bg-slate-200 w-full rounded-xl mt-8"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
    return <div className="text-center py-24 text-xl text-slate-500 font-medium">Item not found</div>;
  }

  const isLost = item.status === 'lost';
  const statusColor = isLost ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-6 transition-colors font-medium text-sm"
      >
        <ArrowLeft size={16} />
        Back to items
      </button>

      <div className="bg-white rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col md:flex-row">
        {/* Image Section */}
        <div className="w-full md:w-1/2 h-64 md:h-auto min-h-[400px] relative bg-slate-100">
          <img 
            src={item.image} 
            alt={item.title} 
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>

        {/* Details Section */}
        <div className="p-8 md:p-12 w-full md:w-1/2 flex flex-col">
          <div className="mb-4">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${statusColor}`}>
              {item.status}
            </span>
          </div>

          <h1 className="text-3xl font-extrabold text-slate-900 mb-4">{item.title}</h1>
          
          <div className="flex flex-wrap gap-2 mb-6">
            {item.tags.map((tag, idx) => (
              <span key={idx} className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-600 text-sm rounded-lg font-medium">
                <Tag size={14} className="text-slate-400" />
                {tag}
              </span>
            ))}
          </div>

          <div className="prose prose-slate mb-8 flex-1">
            <p className="text-slate-600 leading-relaxed">{item.description}</p>
          </div>

          <div className="flex flex-col gap-4 py-6 border-t border-slate-100">
            <div className="flex items-center gap-3 text-slate-500">
              <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100">
                <Calendar size={18} className="text-indigo-500" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-0.5">Date Posted</p>
                <p className="text-sm font-semibold text-slate-700">
                  {new Date(item.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
            </div>
          </div>

          {/* Action Button */}
          {user?.id !== item.ownerId && (
            <button 
              onClick={() => user ? setIsModalOpen(true) : navigate('/login')}
              className="mt-4 w-full py-4 text-center rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold tracking-wide transition-all shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:-translate-y-0.5"
            >
              {isLost ? 'I found this item' : 'Claim this item'}
            </button>
          )}
        </div>
      </div>

      {/* Claim Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title={isLost ? 'Report Found Item' : 'Claim Item'}
      >
        {claimSuccess ? (
          <div className="text-center py-8">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Request Submitted!</h3>
            <p className="text-slate-500">The original poster has been notified. They will review your matching request.</p>
          </div>
        ) : (
          <form onSubmit={handleClaim} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Message</label>
              <textarea
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                placeholder={isLost ? "Hi, I think I found your item..." : "Hi, I believe this is mine..."}
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Proof Description</label>
              <textarea
                required
                value={proof}
                onChange={(e) => setProof(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                placeholder="Please describe any distinguishing features not visible in the photo..."
              ></textarea>
            </div>
            <div className="pt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 font-medium rounded-xl hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-70 flex justify-center items-center gap-2"
              >
                {isSubmitting ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : 'Submit Request'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
