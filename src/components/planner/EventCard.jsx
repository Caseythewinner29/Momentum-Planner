import React from 'react';
import { format } from 'date-fns';
import { MapPin, Clock } from 'lucide-react';
import CategoryBadge from './CategoryBadge';
import { motion } from 'framer-motion';

export default function EventCard({ event, onClick }) {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.01 }}
      onClick={() => onClick(event)}
      className="bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all duration-200 cursor-pointer group"
    >
      <div className="flex gap-4">
        <div className="flex flex-col items-center justify-center min-w-[3.5rem] px-2 py-3 bg-indigo-50 rounded-lg text-indigo-700">
          <span className="text-xs font-semibold uppercase">{format(new Date(event.start_time), 'MMM')}</span>
          <span className="text-xl font-bold">{format(new Date(event.start_time), 'd')}</span>
        </div>
        
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <h3 className="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
              {event.title}
            </h3>
            <CategoryBadge category={event.category} />
          </div>
          
          <div className="mt-2 space-y-1.5">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>
                {format(new Date(event.start_time), 'h:mm a')} - {format(new Date(event.end_time), 'h:mm a')}
              </span>
            </div>
            
            {event.location && (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span>{event.location}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}