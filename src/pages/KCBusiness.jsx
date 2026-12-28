import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Briefcase, 
  DollarSign, 
  TrendingUp, 
  Save, 
  Coffee, 
  Utensils, 
  ShoppingBag, 
  Car, 
  Building2, 
  Plane,
  Zap
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import BusinessCard from '../components/game/BusinessCard';
import { cn } from '../components/helpers';

// Game Configuration
const BUSINESSES = [
  { id: 'lemonade', name: 'Lemonade Stand', baseCost: 10, revenue: 1, icon: Coffee, color: 'bg-yellow-500' },
  { id: 'newspaper', name: 'Newspaper Route', baseCost: 100, revenue: 8, icon: Briefcase, color: 'bg-blue-500' },
  { id: 'carwash', name: 'Car Wash', baseCost: 500, revenue: 32, icon: Car, color: 'bg-cyan-500' },
  { id: 'pizza', name: 'Pizza Shop', baseCost: 2000, revenue: 100, icon: Utensils, color: 'bg-orange-500' },
  { id: 'boutique', name: 'Fashion Boutique', baseCost: 10000, revenue: 400, icon: ShoppingBag, color: 'bg-pink-500' },
  { id: 'tech', name: 'Tech Startup', baseCost: 50000, revenue: 1500, icon: Zap, color: 'bg-violet-500' },
  { id: 'realestate', name: 'Real Estate Firm', baseCost: 200000, revenue: 5000, icon: Building2, color: 'bg-emerald-500' },
  { id: 'airline', name: 'KC Airlines', baseCost: 1000000, revenue: 20000, icon: Plane, color: 'bg-indigo-600' },
];

export default function KCBusiness() {
  const queryClient = useQueryClient();
  const [gameState, setGameState] = useState(null);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  
  // Floating text animation state
  const [clicks, setClicks] = useState([]);

  // Fetch Save Game
  const { data: savedGame, isLoading } = useQuery({
    queryKey: ['kcgame'],
    queryFn: async () => {
      const result = await base44.entities.KCGame.list({ limit: 1 });
      return result[0] || null;
    }
  });

  // Initialize State
  useEffect(() => {
    if (savedGame) {
      setGameState({
        money: savedGame.money,
        inventory: savedGame.inventory || {},
        lifetime_earnings: savedGame.lifetime_earnings || savedGame.money,
      });
    } else if (!isLoading && !savedGame) {
      // Create new game if none exists
      const newGame = { money: 0, inventory: {}, lifetime_earnings: 0 };
      setGameState(newGame);
      base44.entities.KCGame.create(newGame).then(() => {
        queryClient.invalidateQueries(['kcgame']);
      });
    }
  }, [savedGame, isLoading]);

  // Save Mutation
  const saveGameMutation = useMutation({
    mutationFn: async (newState) => {
      if (savedGame) {
        return base44.entities.KCGame.update(savedGame.id, {
          money: newState.money,
          inventory: newState.inventory,
          lifetime_earnings: newState.lifetime_earnings,
          last_saved: new Date().toISOString()
        });
      } else {
        return base44.entities.KCGame.create(newState);
      }
    },
    onSuccess: () => {
      setUnsavedChanges(false);
      queryClient.invalidateQueries(['kcgame']);
    }
  });

  // Game Loop (Passive Income)
  useEffect(() => {
    if (!gameState) return;

    const interval = setInterval(() => {
      const revenuePerSecond = calculateRevenue(gameState.inventory);
      if (revenuePerSecond > 0) {
        setGameState(prev => ({
          ...prev,
          money: prev.money + (revenuePerSecond / 10), // Update every 100ms
          lifetime_earnings: prev.lifetime_earnings + (revenuePerSecond / 10)
        }));
        setUnsavedChanges(true);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [gameState?.inventory]);

  // Auto-save every 30 seconds if changes exist
  useEffect(() => {
    const saveInterval = setInterval(() => {
      if (unsavedChanges && gameState) {
        saveGameMutation.mutate(gameState);
      }
    }, 30000);
    return () => clearInterval(saveInterval);
  }, [gameState, unsavedChanges]);

  // Helper Calculations
  const calculateRevenue = (inventory) => {
    return BUSINESSES.reduce((total, bus) => {
      const count = inventory[bus.id] || 0;
      return total + (count * bus.revenue);
    }, 0);
  };

  const getCost = (id, currentCount) => {
    const business = BUSINESSES.find(b => b.id === id);
    return Math.floor(business.baseCost * Math.pow(1.15, currentCount));
  };

  // Actions
  const handleClick = (e) => {
    // Add click effect
    const id = Date.now();
    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setClicks(prev => [...prev, { id, x, y, value: 1 }]);
    setTimeout(() => setClicks(prev => prev.filter(c => c.id !== id)), 1000);

    setGameState(prev => ({
      ...prev,
      money: prev.money + 1,
      lifetime_earnings: prev.lifetime_earnings + 1
    }));
    setUnsavedChanges(true);
  };

  const buyBusiness = (businessId) => {
    if (!gameState) return;
    
    const count = gameState.inventory[businessId] || 0;
    const cost = getCost(businessId, count);

    if (gameState.money >= cost) {
      setGameState(prev => ({
        ...prev,
        money: prev.money - cost,
        inventory: {
          ...prev.inventory,
          [businessId]: count + 1
        }
      }));
      setUnsavedChanges(true);
    }
  };

  if (isLoading || !gameState) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin text-indigo-600">
          <Briefcase className="w-8 h-8" />
        </div>
      </div>
    );
  }

  const revenuePerSec = calculateRevenue(gameState.inventory);

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-[#F8F9FA]/95 backdrop-blur-sm pb-4 pt-2 border-b border-slate-200/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-8 h-8 text-indigo-600" />
              KC Business
            </h1>
            <p className="text-slate-500">Build your empire from a lemonade stand to an airline.</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm text-slate-500 font-medium uppercase tracking-wider">Net Worth</div>
              <div className="text-3xl font-black font-mono text-slate-900 flex items-center justify-end gap-1">
                <DollarSign className="w-6 h-6 text-green-600" />
                {Math.floor(gameState.money).toLocaleString()}
              </div>
              <div className="text-xs font-mono text-green-600 flex items-center justify-end gap-1">
                <TrendingUp className="w-3 h-3" />
                ${revenuePerSec.toLocaleString()}/sec
              </div>
            </div>
            
            <Button 
              size="icon"
              variant={unsavedChanges ? "default" : "outline"}
              onClick={() => saveGameMutation.mutate(gameState)}
              disabled={!unsavedChanges || saveGameMutation.isPending}
              className={cn("shrink-0 transition-all", unsavedChanges && "animate-pulse bg-green-600 hover:bg-green-700")}
            >
              <Save className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Clicker Area */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80')] opacity-10 bg-cover bg-center mix-blend-overlay" />
            
            <div className="relative z-10 flex flex-col items-center text-center space-y-6">
              <div className="space-y-2">
                <h2 className="text-xl font-medium opacity-90">Manual Labor</h2>
                <p className="text-sm opacity-70">Click to earn quick cash</p>
              </div>

              <div className="relative w-full aspect-square max-w-[200px]">
                <button
                  onClick={handleClick}
                  className="w-full h-full rounded-full bg-white/10 hover:bg-white/20 border-4 border-white/30 backdrop-blur-sm transition-all active:scale-95 flex items-center justify-center group relative"
                >
                  <DollarSign className="w-24 h-24 text-white drop-shadow-lg" />
                  <div className="absolute inset-0 rounded-full border border-white/50 animate-ping opacity-0 group-hover:opacity-100" />
                </button>
                
                {/* Click Particles */}
                <AnimatePresence>
                  {clicks.map(click => (
                    <motion.div
                      key={click.id}
                      initial={{ opacity: 1, y: 0, scale: 0.5 }}
                      animate={{ opacity: 0, y: -100, scale: 1.5 }}
                      exit={{ opacity: 0 }}
                      className="absolute pointer-events-none text-2xl font-bold text-green-300 font-mono"
                      style={{ left: click.x, top: click.y }}
                    >
                      +$1
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Statistics Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4">Empire Stats</h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Total Lifetime Earnings</span>
                <span className="font-mono font-medium">${Math.floor(gameState.lifetime_earnings).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Businesses Owned</span>
                <span className="font-mono font-medium">
                  {Object.values(gameState.inventory).reduce((a, b) => a + b, 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Last Saved</span>
                <span className="font-mono font-medium text-xs">
                  {gameState.last_saved ? new Date(savedGame?.last_saved || Date.now()).toLocaleTimeString() : 'Just now'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Business Shop */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-6">
            <h2 className="text-xl font-bold text-slate-900">Marketplace</h2>
            <Badge variant="secondary" className="bg-indigo-100 text-indigo-700">
              {BUSINESSES.length} Ventures
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BUSINESSES.map((bus, idx) => {
              const count = gameState.inventory[bus.id] || 0;
              const cost = getCost(bus.id, count);
              // Simple unlock logic: previous business must have at least 1, or it's the first one
              const locked = idx > 0 && (gameState.inventory[BUSINESSES[idx - 1].id] || 0) === 0;

              return (
                <BusinessCard
                  key={bus.id}
                  {...bus}
                  count={count}
                  cost={cost}
                  canAfford={gameState.money >= cost}
                  onBuy={buyBusiness}
                  locked={locked}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}