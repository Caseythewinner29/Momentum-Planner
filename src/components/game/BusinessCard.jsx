import React from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { DollarSign, ArrowUpCircle, Lock } from "lucide-react";
import { cn } from "../helpers";

export default function BusinessCard({ 
  id, 
  name, 
  count, 
  cost, 
  revenue, 
  icon: Icon, 
  color,
  onBuy, 
  canAfford,
  locked 
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "relative overflow-hidden rounded-xl border p-4 transition-all duration-200",
        locked ? "bg-[#EDF2F9] border-[#D7E2F0] opacity-75" : "bg-white border-[#D7E2F0] shadow-sm hover:shadow-md hover:border-indigo-200"
      )}
    >
      {locked && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#E4ECF7]/50 backdrop-blur-[1px]">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-200 rounded-full text-xs font-medium text-slate-500">
            <Lock className="w-3 h-3" /> Locked
          </div>
        </div>
      )}

      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center text-white shadow-sm", color)}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">{name}</h3>
            <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
              <DollarSign className="w-3 h-3" />
              {revenue}/sec
            </div>
          </div>
        </div>
        <Badge variant="secondary" className="text-xl font-bold font-mono min-w-[3rem] justify-center bg-[#E4ECF7]">
          {count}
        </Badge>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500">Next Cost</span>
          <span className={cn("font-bold", canAfford ? "text-green-600" : "text-red-500")}>
            ${cost.toLocaleString()}
          </span>
        </div>

        <Button 
          className={cn(
            "w-full gap-2 font-bold transition-all active:scale-95",
            canAfford ? "bg-indigo-600 hover:bg-indigo-700" : "opacity-50"
          )}
          disabled={!canAfford || locked}
          onClick={() => onBuy(id)}
        >
          <ArrowUpCircle className="w-4 h-4" />
          Buy
        </Button>
      </div>

      {count > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-50">
           <Progress value={(count % 10) * 10} className="h-1.5 bg-[#E4ECF7]" />
           <p className="text-[10px] text-center text-slate-400 mt-1">
             {10 - (count % 10)} to next milestone
           </p>
        </div>
      )}
    </motion.div>
  );
}