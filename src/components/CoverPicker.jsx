import { X, Image } from 'lucide-react';

export default function CoverPicker({ covers, currentCover, onSelect, onClose }) {
  return (
    <div className="absolute top-full left-0 right-0 mt-2 z-40 bg-surface rounded-2xl shadow-xl border border-border-light p-4 animate-scale-in">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-text-primary">Choose Cover</h3>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-surface-secondary text-text-tertiary transition-colors"
        >
          <X size={16} />
        </button>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {covers.map((cover, i) => (
          <button
            key={i}
            onClick={() => { onSelect(cover); onClose(); }}
            className={`h-12 rounded-xl transition-all hover:scale-105 hover:shadow-md
              ${currentCover === cover ? 'ring-2 ring-ios-blue ring-offset-2' : ''}`}
            style={{ background: cover }}
          />
        ))}
        <button
          onClick={() => { onSelect(null); onClose(); }}
          className="h-12 rounded-xl border-2 border-dashed border-border-light hover:border-ios-gray3
            flex items-center justify-center text-text-tertiary transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
