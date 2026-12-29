import React from 'react';
import { format } from 'date-fns';
import { Check, Clock, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import CategoryBadge from './CategoryBadge';
import { cn } from "../helpers";

export default function TaskCard({ task, onToggleComplete, onClick }) {
  const isOverdue = !task.is_completed && new Date(task.due_date) < new Date();
  
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      className={cn(
        "group relative bg-white p-4 rounded-xl border transition-all duration-200 cursor-pointer",
        task.is_completed ? "bg-[#EDF2F9] border-[#D7E2F0]" : "hover:shadow-md border-[#D7E2F0] hover:border-indigo-200",
        isOverdue && !task.is_completed && "border-red-200 bg-red-50/30"
      )}
      onClick={() => onClick(task)}
    >
      <div className="flex items-start gap-4">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleComplete(task);
          }}
          className={cn(
            "mt-1 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200",
            task.is_completed 
              ? "bg-green-500 border-green-500" 
              : "border-slate-300 hover:border-indigo-500"
          )}
        >
          {task.is_completed && <Check className="w-3.5 h-3.5 text-white" />}
        </button>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className={cn(
              "font-medium text-slate-900 truncate transition-all",
              task.is_completed && "text-slate-500 line-through"
            )}>
              {task.title}
            </h3>
            {task.priority === 'high' && !task.is_completed && (
              <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" title="High Priority" />
            )}
          </div>
          
          <p className={cn(
            "text-sm text-slate-500 line-clamp-2 mb-3",
            task.is_completed && "text-slate-400"
          )}>
            {task.description}
          </p>
          
          <div className="flex items-center justify-between mt-auto">
            <CategoryBadge category={task.category} />
            
            {task.due_date && (
              <div className={cn(
                "flex items-center gap-1.5 text-xs font-medium",
                isOverdue ? "text-red-600" : "text-slate-400"
              )}>
                {isOverdue ? <AlertCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                {format(new Date(task.due_date), "MMM d")}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}