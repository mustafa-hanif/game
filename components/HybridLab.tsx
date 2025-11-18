import React, { useState } from 'react';
import { Crop } from '../types';
import { generateHybridCrop } from '../services/geminiService';
import { FlaskConical, Sparkles, X } from 'lucide-react';

interface HybridLabProps {
  ownedCrops: Crop[]; // Only show crops player has harvested at least once
  inventory: Record<string, number>; // Need actual seeds to splice
  onClose: () => void;
  onCreateHybrid: (newCrop: Crop) => void;
}

export const HybridLab: React.FC<HybridLabProps> = ({ ownedCrops, inventory, onClose, onCreateHybrid }) => {
  const [slot1, setSlot1] = useState<Crop | null>(null);
  const [slot2, setSlot2] = useState<Crop | null>(null);
  const [loading, setLoading] = useState(false);

  // Only allow selection of crops where the user has at least 1 seed in inventory (consuming seeds to experiment)
  // For simplicity in this demo, we just check if they exist in "unlockedCrops" but usually you'd consume resources.
  // Let's implement: You must sacrifice 5 seeds of each parent to splice.
  
  const canSelect = (crop: Crop) => (inventory[crop.id] || 0) >= 5;

  const handleSplice = async () => {
    if (!slot1 || !slot2) return;
    setLoading(true);
    try {
      const hybrid = await generateHybridCrop(slot1, slot2);
      onCreateHybrid(hybrid);
      setSlot1(null);
      setSlot2(null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-purple-600 p-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-6 h-6" />
            <h2 className="text-xl font-bold">Gemini Genetic Splicer</h2>
          </div>
          <button onClick={onClose} className="hover:bg-purple-700 p-1 rounded"><X /></button>
        </div>

        {/* Main Content */}
        <div className="p-6 flex-1 overflow-y-auto">
          <p className="text-gray-600 mb-4 text-sm">
            Select two parent crops to create a new hybrid. Requires <span className="font-bold text-purple-600">5 seeds</span> of each parent to attempt an experiment.
          </p>

          {/* Slots */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <div 
                onClick={() => setSlot1(null)}
                className={`w-24 h-24 border-2 border-dashed rounded-xl flex items-center justify-center text-3xl cursor-pointer transition-all ${slot1 ? 'border-purple-500 bg-purple-50' : 'border-gray-300'}`}
            >
              {slot1 ? slot1.emoji : <span className="text-gray-300 text-sm">Slot 1</span>}
            </div>
            <span className="text-2xl font-bold text-gray-400">+</span>
            <div 
                onClick={() => setSlot2(null)}
                className={`w-24 h-24 border-2 border-dashed rounded-xl flex items-center justify-center text-3xl cursor-pointer transition-all ${slot2 ? 'border-purple-500 bg-purple-50' : 'border-gray-300'}`}
            >
              {slot2 ? slot2.emoji : <span className="text-gray-300 text-sm">Slot 2</span>}
            </div>
          </div>

          {/* Action */}
          <div className="flex justify-center mb-8">
             <button
              disabled={!slot1 || !slot2 || loading}
              onClick={handleSplice}
              className={`
                flex items-center gap-2 px-8 py-3 rounded-full font-bold text-white shadow-lg transition-all
                ${(!slot1 || !slot2 || loading) ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-purple-500 to-indigo-600 hover:scale-105'}
              `}
             >
                {loading ? (
                    <>
                    <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                    Splicing Genes...
                    </>
                ) : (
                    <>
                    <Sparkles className="w-5 h-5" />
                    Splice Seeds
                    </>
                )}
             </button>
          </div>

          {/* Selection Grid */}
          <h3 className="font-bold text-gray-700 mb-2">Available Samples (Need 5+ Seeds)</h3>
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
            {ownedCrops.map(crop => {
                const count = inventory[crop.id] || 0;
                const isEnough = count >= 5;
                const isSelected = slot1?.id === crop.id || slot2?.id === crop.id;

                return (
                    <button
                        key={crop.id}
                        disabled={!isEnough || isSelected}
                        onClick={() => !slot1 ? setSlot1(crop) : setSlot2(crop)}
                        className={`
                            flex flex-col items-center p-2 rounded-lg border transition-all
                            ${isEnough ? 'hover:bg-purple-50 border-gray-200' : 'opacity-50 grayscale border-transparent'}
                            ${isSelected ? 'ring-2 ring-purple-500 bg-purple-100' : ''}
                        `}
                    >
                        <span className="text-2xl mb-1">{crop.emoji}</span>
                        <span className="text-xs font-medium truncate w-full text-center">{crop.name}</span>
                        <span className={`text-[10px] font-bold ${isEnough ? 'text-green-600' : 'text-red-400'}`}>x{count}</span>
                    </button>
                );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};