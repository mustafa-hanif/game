import React, { useState, useEffect, useCallback } from 'react';
import { INITIAL_MONEY, INITIAL_CROPS, INITIAL_TILES, INITIAL_INVENTORY, TOOLS, GRID_SIZE } from './constants';
import { GameState, Tile, TileState, ToolType, Crop } from './types';
import { Tile as TileComponent } from './components/Tile';
import { HybridLab } from './components/HybridLab';
import { ShoppingBag, Hammer, Sprout, Coins, Dna, ArrowUpCircle } from 'lucide-react';

const App: React.FC = () => {
  // --- Game State ---
  const [money, setMoney] = useState(INITIAL_MONEY);
  const [tiles, setTiles] = useState<Tile[]>(INITIAL_TILES);
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [harvested, setHarvested] = useState<Record<string, number>>({});
  const [unlockedCrops, setUnlockedCrops] = useState<Crop[]>(INITIAL_CROPS);
  
  // --- UI State ---
  const [selectedTool, setSelectedTool] = useState<ToolType>(ToolType.HOE);
  const [selectedSeedId, setSelectedSeedId] = useState<string | null>(INITIAL_CROPS[0].id);
  const [showShop, setShowShop] = useState(false);
  const [showLab, setShowLab] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // --- Game Logic ---

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // Growth Tick Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setTiles(currentTiles => 
        currentTiles.map(tile => {
          if (tile.state === TileState.PLOWED && tile.cropId && tile.watered && tile.progress < 100) {
            const crop = unlockedCrops.find(c => c.id === tile.cropId);
            if (!crop) return tile;
            
            // Calculate increment based on crop growth time (1 tick = 1000ms)
            const progressIncrement = (1000 / crop.growthTimeMs) * 100;
            const newProgress = Math.min(100, tile.progress + progressIncrement);
            
            // Reset watered status if fully grown, or keep it? 
            // Mechanics: water once per day? Let's make it simple: Water once, it grows until done.
            // But to make it interactive, let's say water evaporates if we wanted complexity. 
            // For this simplified version: Water once -> Grows to 100%.
            
            return { ...tile, progress: newProgress };
          }
          return tile;
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [unlockedCrops]);

  const handleTileClick = (tileId: number) => {
    setTiles(prev => {
      const newTiles = [...prev];
      const tile = { ...newTiles[tileId] };

      // 1. Harvest (HAND)
      if (selectedTool === ToolType.HAND) {
        if (tile.cropId && tile.progress >= 100) {
            const crop = unlockedCrops.find(c => c.id === tile.cropId);
            if (crop) {
                setHarvested(h => ({ ...h, [crop.id]: (h[crop.id] || 0) + 1 }));
                // Chance to get seed back?
                if (Math.random() > 0.7) {
                    setInventory(i => ({ ...i, [crop.id]: (i[crop.id] || 0) + 1 }));
                    notify(`Harvested ${crop.name} + 1 Seed!`);
                } else {
                    notify(`Harvested ${crop.name}`);
                }
                // Reset Tile
                tile.cropId = null;
                tile.progress = 0;
                tile.watered = false; 
                // Keep plowed
            }
        } else {
            // notify("Nothing to harvest here.");
        }
      }

      // 2. Plow (HOE)
      else if (selectedTool === ToolType.HOE) {
        if (tile.state === TileState.EMPTY) {
            tile.state = TileState.PLOWED;
        }
      }

      // 3. Water (WATER)
      else if (selectedTool === ToolType.WATER) {
        if (tile.state === TileState.PLOWED && !tile.watered) {
            tile.watered = true;
        }
      }

      // 4. Plant (SEED)
      else if (selectedTool === ToolType.SEED) {
        if (selectedSeedId && tile.state === TileState.PLOWED && !tile.cropId) {
            const seedCount = inventory[selectedSeedId] || 0;
            if (seedCount > 0) {
                setInventory(i => ({ ...i, [selectedSeedId]: i[selectedSeedId] - 1 }));
                tile.cropId = selectedSeedId;
                tile.progress = 0;
                tile.watered = false; // Need to water after planting usually? Let's say soil retains water if already wet.
                // Actually, let's keep water status if it was already watered.
            } else {
                notify("Not enough seeds!");
            }
        }
      }

      newTiles[tileId] = tile;
      return newTiles;
    });
  };

  const buySeed = (crop: Crop) => {
    if (money >= crop.buyPrice) {
        setMoney(m => m - crop.buyPrice);
        setInventory(i => ({ ...i, [crop.id]: (i[crop.id] || 0) + 1 }));
    } else {
        notify("Not enough money!");
    }
  };

  const sellCrop = (crop: Crop) => {
      const count = harvested[crop.id] || 0;
      if (count > 0) {
          setHarvested(h => ({ ...h, [crop.id]: h[crop.id] - 1 }));
          setMoney(m => m + crop.sellPrice);
      }
  };

  const handleCreateHybrid = (newCrop: Crop) => {
      // Add to unlocked crops
      setUnlockedCrops(prev => [...prev, newCrop]);
      // Add 5 seeds to inventory to start
      setInventory(prev => ({ ...prev, [newCrop.id]: 5 }));
      // Deduct 5 seeds of parents
      // (The hybrid lab component handles the UI, but here we technically should deduct cost if we were strict.
      // For this implementation, we assume the lab handled validation, but we need to deduct parent seeds.)
      // *Simplification*: We won't deduct again here to prevent complex state passing, 
      // we assume the 'cost' was the time/effort. Or we can just give the new seeds as a reward.
      notify(`New Hybrid Unlocked: ${newCrop.name}!`);
      setShowLab(false);
  };

  return (
    <div className="min-h-screen flex flex-col relative">
        {/* Notification Toast */}
        {notification && (
            <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-gray-800 text-white px-6 py-2 rounded-full shadow-lg animate-bounce">
                {notification}
            </div>
        )}

        {/* Header */}
        <header className="bg-white bg-opacity-90 backdrop-blur-md border-b border-green-200 p-4 sticky top-0 z-30 shadow-sm">
            <div className="max-w-4xl mx-auto flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className="bg-green-500 text-white p-2 rounded-lg">
                        <Sprout className="w-6 h-6" />
                    </div>
                    <h1 className="text-2xl font-bold text-green-800 hidden sm:block">Gemini Harvest</h1>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 bg-yellow-100 px-4 py-2 rounded-full border border-yellow-300">
                        <Coins className="text-yellow-600 w-5 h-5" />
                        <span className="font-bold text-yellow-800">{money}</span>
                    </div>
                    
                    <button 
                        onClick={() => setShowLab(true)}
                        className="flex items-center gap-2 bg-purple-100 hover:bg-purple-200 text-purple-700 px-4 py-2 rounded-full font-semibold transition-colors"
                    >
                        <Dna className="w-5 h-5" />
                        <span className="hidden sm:inline">Genetics Lab</span>
                    </button>
                </div>
            </div>
        </header>

        {/* Main Game Area */}
        <main className="flex-1 max-w-4xl mx-auto w-full p-4 pb-32">
            <div className="grid grid-cols-5 gap-2 sm:gap-4 mb-8 bg-green-800/10 p-4 rounded-2xl">
                {tiles.map(tile => (
                    <TileComponent 
                        key={tile.id} 
                        tile={tile} 
                        crop={tile.cropId ? unlockedCrops.find(c => c.id === tile.cropId) : undefined}
                        onClick={handleTileClick}
                    />
                ))}
            </div>
        </main>

        {/* Bottom Controls Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.1)] border-t border-gray-100 z-40">
            <div className="max-w-4xl mx-auto p-2 sm:p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
                
                {/* Tools Selector */}
                <div className="flex gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
                    {TOOLS.map(tool => (
                        <button
                            key={tool.type}
                            onClick={() => setSelectedTool(tool.type)}
                            className={`
                                flex flex-col items-center justify-center p-3 min-w-[70px] rounded-xl transition-all
                                ${selectedTool === tool.type ? 'bg-green-600 text-white shadow-lg scale-105' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}
                            `}
                        >
                            <span className="text-2xl mb-1">{tool.emoji}</span>
                            <span className="text-xs font-bold">{tool.name}</span>
                        </button>
                    ))}
                </div>

                {/* Seed Selector (Only if Plant tool is active) */}
                {selectedTool === ToolType.SEED && (
                    <div className="flex gap-2 overflow-x-auto w-full sm:w-auto border-l pl-0 sm:pl-4 border-gray-200">
                        {unlockedCrops.map(crop => {
                            const count = inventory[crop.id] || 0;
                            if (count === 0) return null; // Hide empty seeds
                            return (
                                <button
                                    key={crop.id}
                                    onClick={() => setSelectedSeedId(crop.id)}
                                    className={`
                                        relative p-2 rounded-lg border transition-all flex flex-col items-center min-w-[60px]
                                        ${selectedSeedId === crop.id ? 'border-green-500 bg-green-50' : 'border-gray-200'}
                                    `}
                                >
                                    <span className="text-xl">{crop.emoji}</span>
                                    <span className="text-[10px] font-bold text-gray-500">x{count}</span>
                                    {crop.isHybrid && <span className="absolute -top-1 -right-1 w-2 h-2 bg-purple-500 rounded-full"></span>}
                                </button>
                            );
                        })}
                        {Object.values(inventory).every(v => v === 0) && (
                             <span className="text-sm text-red-500 italic self-center">No seeds! Buy some.</span>
                        )}
                    </div>
                )}

                 {/* Shop Toggle */}
                 <button 
                    onClick={() => setShowShop(!showShop)}
                    className="ml-auto bg-orange-500 hover:bg-orange-600 text-white p-4 rounded-full shadow-lg flex items-center gap-2 font-bold"
                >
                    <ShoppingBag />
                    <span className="hidden sm:inline">{showShop ? 'Close Shop' : 'Shop'}</span>
                </button>
            </div>
        </div>

        {/* Shop Overlay */}
        {showShop && (
             <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center pointer-events-none">
                <div className="absolute inset-0 bg-black bg-opacity-20 pointer-events-auto" onClick={() => setShowShop(false)}></div>
                <div className="bg-white w-full max-w-3xl h-[70vh] sm:h-[60vh] rounded-t-2xl sm:rounded-2xl shadow-2xl pointer-events-auto flex flex-col overflow-hidden animate-grow origin-bottom">
                    <div className="bg-orange-500 text-white p-4 flex justify-between items-center">
                        <h2 className="text-xl font-bold flex items-center gap-2"><ShoppingBag /> General Store</h2>
                        <button onClick={() => setShowShop(false)} className="hover:bg-orange-600 p-1 rounded">Close</button>
                    </div>
                    
                    <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Sell Section */}
                        <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                            <h3 className="font-bold text-green-800 mb-4 flex items-center gap-2"><ArrowUpCircle /> Sell Crops</h3>
                            <div className="space-y-2">
                                {unlockedCrops.map(crop => {
                                    const count = harvested[crop.id] || 0;
                                    if (count === 0) return null;
                                    return (
                                        <div key={crop.id} className="flex justify-between items-center bg-white p-3 rounded-lg shadow-sm">
                                            <div className="flex items-center gap-2">
                                                <span className="text-2xl">{crop.emoji}</span>
                                                <div>
                                                    <div className="font-bold">{crop.name}</div>
                                                    <div className="text-xs text-gray-500">Owned: {count}</div>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => sellCrop(crop)}
                                                className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm font-bold"
                                            >
                                                Sell ${crop.sellPrice}
                                            </button>
                                        </div>
                                    )
                                })}
                                {Object.values(harvested).every(c => c === 0) && <p className="text-gray-500 text-sm italic">Harvest crops to sell them here.</p>}
                            </div>
                        </div>

                        {/* Buy Section */}
                        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                            <h3 className="font-bold text-blue-800 mb-4 flex items-center gap-2"><Sprout /> Buy Seeds</h3>
                            <div className="space-y-2">
                                {unlockedCrops.map(crop => (
                                     <div key={crop.id} className="flex justify-between items-center bg-white p-3 rounded-lg shadow-sm">
                                        <div className="flex items-center gap-2">
                                            <span className="text-2xl">{crop.emoji}</span>
                                            <div>
                                                <div className="font-bold">{crop.name}</div>
                                                <div className="text-xs text-gray-500 line-clamp-1">{crop.description}</div>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => buySeed(crop)}
                                            disabled={money < crop.buyPrice}
                                            className={`px-3 py-1 rounded text-sm font-bold ${money >= crop.buyPrice ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-gray-300 text-gray-500'}`}
                                        >
                                            Buy ${crop.buyPrice}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
             </div>
        )}

        {/* Lab Overlay */}
        {showLab && (
            <HybridLab 
                ownedCrops={unlockedCrops}
                inventory={inventory}
                onClose={() => setShowLab(false)}
                onCreateHybrid={handleCreateHybrid}
            />
        )}
    </div>
  );
};

export default App;