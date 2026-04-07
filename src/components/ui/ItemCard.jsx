import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin } from 'lucide-react';

export default function ItemCard({ item }) {
  const isLost = item.status === 'lost';
  const statusColor = isLost ? 'bg-red-100 text-red-700 border-red-200' : 'bg-green-100 text-green-700 border-green-200';
  
  const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <Link to={`/item/${item.id}`} className="group relative bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img 
          src={item.image} 
          alt={item.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 right-3">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider backdrop-blur-md border ${statusColor}`}>
            {item.status}
          </span>
        </div>
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-bold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1 mb-2">
          {item.title}
        </h3>
        
        <div className="flex flex-wrap gap-2 mb-4 mt-auto">
          {item.tags.slice(0, 3).map((tag, idx) => (
            <span key={idx} className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs rounded-lg font-medium">
              #{tag}
            </span>
          ))}
        </div>
        
        <div className="flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            <Calendar size={14} className="text-slate-400" />
            <span>{formattedDate}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
