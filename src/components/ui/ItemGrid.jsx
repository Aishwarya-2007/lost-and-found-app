import React from 'react';
import ItemCard from './ItemCard';

export default function ItemGrid({ items }) {
  if (!items || items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
          <span className="text-4xl text-slate-300">📦</span>
        </div>
        <h3 className="text-xl font-semibold text-slate-900 mb-2">No items found</h3>
        <p className="text-slate-500 max-w-sm">We couldn't find any items matching your criteria. Try adjusting your filters or search term.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {items.map(item => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}
