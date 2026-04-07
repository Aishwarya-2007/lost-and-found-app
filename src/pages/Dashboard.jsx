import React, { useState, useEffect } from 'react';
import { api } from '../api/mockApi';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ui/ItemCard';
import { Check, X, Clock, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  
  const [myItems, setMyItems] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [incomingClaims, setIncomingClaims] = useState([]);
  const [activeTab, setActiveTab] = useState('items'); // items, claims_made, claims_received

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const allItems = await api.getItems();
        const userItems = allItems.filter(i => i.ownerId === user.id);
        
        const userClaims = await api.getClaimsForUser(user.id);
        
        let receivedClaimsRaw = [];
        for (const item of userItems) {
          const claims = await api.getClaimsForItem(item.id);
          receivedClaimsRaw = [...receivedClaimsRaw, ...claims.map(c => ({...c, itemTitle: item.title, itemImage: item.image}))];
        }

        // Add item info to userClaims for display
        const populatedUserClaims = userClaims.map(c => {
          const item = allItems.find(i => i.id === c.itemId);
          return { ...c, itemTitle: item?.title || 'Unknown Item', itemImage: item?.image };
        });

        setMyItems(userItems);
        setMyClaims(populatedUserClaims);
        setIncomingClaims(receivedClaimsRaw);
        
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    
    if (user) {
      fetchData();
    }
  }, [user]);

  const handleClaimStatusUpdate = async (claimId, newStatus) => {
    try {
      await api.updateClaimStatus(claimId, newStatus);
      // Update local state optimistic UI
      setIncomingClaims(prev => prev.map(c => c.id === claimId ? { ...c, status: newStatus } : c));
    } catch (err) {
      console.error('Failed to update claim status', err);
    }
  };

  const StatusBadge = ({ status }) => {
    switch(status) {
      case 'approved':
        return <span className="flex items-center gap-1 text-xs font-bold text-green-700 bg-green-100 px-2.5 py-1 rounded-full"><Check size={12}/> Approved</span>;
      case 'rejected':
        return <span className="flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100 px-2.5 py-1 rounded-full"><X size={12}/> Rejected</span>;
      default:
        return <span className="flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full"><Clock size={12}/> Pending</span>;
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500 animate-pulse text-xl">Loading dashboard...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">My Dashboard</h1>
        <p className="text-slate-600">Manage your posts and claim requests.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 overflow-x-auto hide-scrollbar">
          <button 
            className={`px-8 py-4 font-medium text-sm transition-colors whitespace-nowrap outline-none ${activeTab === 'items' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
            onClick={() => setActiveTab('items')}
          >
            My Posted Items ({myItems.length})
          </button>
          <button 
            className={`px-8 py-4 font-medium text-sm transition-colors whitespace-nowrap outline-none ${activeTab === 'claims_made' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
            onClick={() => setActiveTab('claims_made')}
          >
            Claims I Made ({myClaims.length})
          </button>
          <div className="relative">
            <button 
              className={`px-8 py-4 font-medium text-sm transition-colors whitespace-nowrap outline-none ${activeTab === 'claims_received' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
              onClick={() => setActiveTab('claims_received')}
            >
              Requests on My Items
            </button>
            {incomingClaims.filter(c => c.status === 'pending').length > 0 && (
              <span className="absolute top-4 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
            )}
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6 md:p-8 bg-slate-50/50 min-h-[400px]">
          
          {activeTab === 'items' && (
            <div>
              {myItems.length === 0 ? (
                <div className="text-center py-16 text-slate-500">
                  <AlertCircle className="mx-auto h-12 w-12 text-slate-300 mb-4" />
                  <p>You haven't posted any items yet.</p>
                  <Link to="/post" className="text-indigo-600 font-medium hover:underline mt-2 inline-block">Post an item</Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {myItems.map(item => <ItemCard key={item.id} item={item} />)}
                </div>
              )}
            </div>
          )}

          {activeTab === 'claims_made' && (
            <div className="space-y-4">
              {myClaims.length === 0 ? (
                <div className="text-center py-16 text-slate-500">You haven't made any claims.</div>
              ) : (
                myClaims.map(claim => (
                  <div key={claim.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col md:flex-row gap-5 items-start shadow-sm hover:shadow-md transition-shadow">
                    <img src={claim.itemImage} alt="" className="w-24 h-24 rounded-lg object-cover bg-slate-100 shrink-0" />
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <Link to={`/item/${claim.itemId}`} className="font-bold text-lg text-slate-900 hover:text-indigo-600">{claim.itemTitle}</Link>
                        <StatusBadge status={claim.status} />
                      </div>
                      <p className="text-sm text-slate-600 mb-2"><strong>Message:</strong> {claim.message}</p>
                      <p className="text-sm text-slate-500 text-xs text-slate-400">Requested on: {new Date(claim.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'claims_received' && (
            <div className="space-y-4">
              {incomingClaims.length === 0 ? (
                <div className="text-center py-16 text-slate-500">No one has claimed your items yet.</div>
              ) : (
                incomingClaims.map(claim => (
                  <div key={claim.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col gap-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <div className="text-sm">
                        <span className="text-slate-500">Request for </span>
                        <Link to={`/item/${claim.itemId}`} className="font-bold text-slate-900 hover:text-indigo-600 transition-colors">{claim.itemTitle}</Link>
                      </div>
                      <StatusBadge status={claim.status} />
                    </div>
                    
                    <div>
                      <p className="text-sm text-slate-700 mb-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <strong className="block text-slate-900 mb-1 text-xs uppercase tracking-wider">Message</strong> 
                        {claim.message}
                      </p>
                      <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <strong className="block text-slate-900 mb-1 text-xs uppercase tracking-wider">Proof of Ownership</strong> 
                        {claim.proof}
                      </p>
                    </div>

                    {claim.status === 'pending' && (
                      <div className="flex justify-end gap-3 pt-2">
                        <button 
                          onClick={() => handleClaimStatusUpdate(claim.id, 'rejected')}
                          className="px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-sm font-bold transition-colors border border-red-100"
                        >
                          Decline
                        </button>
                        <button 
                          onClick={() => handleClaimStatusUpdate(claim.id, 'approved')}
                          className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg text-sm font-bold transition-colors shadow-sm shadow-indigo-200"
                        >
                          Approve Request
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
