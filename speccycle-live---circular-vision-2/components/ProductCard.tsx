
import React from 'react';
import { SpecItem } from '../types';

interface ProductCardProps {
  item: SpecItem;
  onAddToCart: (item: SpecItem) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ item, onAddToCart }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow group">
      <div className="relative h-56 overflow-hidden">
        <img 
          src={item.imageUrl} 
          alt={`${item.brand} ${item.model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-indigo-700 shadow-sm border border-indigo-100">
            {item.type}
          </span>
          <span className="px-2 py-1 bg-indigo-600 text-xs font-semibold rounded-full text-white shadow-sm">
            {item.condition}
          </span>
        </div>
      </div>
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{item.brand}</h3>
            <p className="text-sm text-slate-500">{item.model}</p>
          </div>
          <span className="text-lg font-bold text-slate-900">₹{item.resalePrice?.toLocaleString('en-IN')}</span>
        </div>
        <p className="text-sm text-slate-600 line-clamp-2 mb-4">
          {item.description}
        </p>
        <button 
          onClick={() => onAddToCart(item)}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
