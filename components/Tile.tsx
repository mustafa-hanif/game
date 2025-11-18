import React from 'react';
import { Tile as TileType, TileState, Crop } from '../types';

interface TileProps {
  tile: TileType;
  crop?: Crop;
  onClick: (tileId: number) => void;
}

export const Tile: React.FC<TileProps> = ({ tile, crop, onClick }) => {
  
  const getBackground = () => {
    if (tile.state === TileState.EMPTY) return 'bg-green-200 hover:bg-green-300';
    if (tile.state === TileState.PLOWED) {
      return tile.watered ? 'bg-soil-wet' : 'bg-soil';
    }
    return 'bg-green-200';
  };

  const handleClick = () => {
    onClick(tile.id);
  };

  const isReady = tile.progress >= 100;

  return (
    <div
      onClick={handleClick}
      className={`
        w-full h-20 sm:h-24 rounded-lg shadow-sm cursor-pointer relative overflow-hidden transition-colors duration-200
        ${getBackground()}
        border-2 border-opacity-20 border-black
      `}
    >
      {/* Soil Texture overlay */}
      {tile.state === TileState.PLOWED && (
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/dirt-texture.png')]"></div>
      )}

      {/* Progress Bar for growing crops */}
      {tile.cropId && !isReady && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
          <div 
            className="h-full bg-yellow-400 transition-all duration-1000"
            style={{ width: `${tile.progress}%` }}
          ></div>
        </div>
      )}

      {/* Crop Display */}
      {crop && (
        <div className={`absolute inset-0 flex items-center justify-center select-none pointer-events-none
            ${isReady ? 'animate-float' : ''}
        `}>
          {/* Growth scaling */}
          <span 
            className="text-4xl drop-shadow-md filter transition-transform duration-500"
            style={{ transform: `scale(${0.3 + (tile.progress / 100) * 0.7})` }}
          >
            {crop.emoji}
          </span>
        </div>
      )}

      {/* Ready Indicator */}
      {isReady && (
        <div className="absolute top-1 right-1 w-3 h-3 bg-yellow-400 rounded-full animate-ping"></div>
      )}
      
      {/* Water Droplet Indicator if just watered but not grown */}
      {tile.watered && !isReady && tile.state === TileState.PLOWED && (
        <div className="absolute top-1 right-1 text-xs">💧</div>
      )}
    </div>
  );
};