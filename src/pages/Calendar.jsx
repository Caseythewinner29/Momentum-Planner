import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { localClient } from '@/api/localClient';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  isToday 
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, MapPin, Clock } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CreateEventModal from '../components/planner/CreateEventModal';
import { cn } from "../components/helpers";

export default function Calendar() {
  const queryClient = useQueryClient();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const { data: events, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => localClient.entities.Event.list({ limit: 100 }), // Fetch enough events
  });

  const createEventMutation = useMutation({
    mutationFn: (data) => localClient.entities.Event.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setIsModalOpen(false);
    }
  });

  const updateEventMutation = useMutation({
    mutationFn: (data) => localClient.entities.Event.update(data.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setIsModalOpen(false);
      setEditingEvent(null);
    }
  });

  const handleSubmit = (data) => {
    if (editingEvent) {
      updateEventMutation.mutate({ ...data, id: editingEvent.id });
    } else {
      createEventMutation.mutate(data);
    }
  };

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  // Calendar Grid Generation
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const getEventsForDay = (day) => {
    if (!events) return [];
    return events.filter(event => isSameDay(new Date(event.start_time), day));
  };

  const selectedDayEvents = getEventsForDay(selectedDate);

  // Quick helper for event colors
  const getEventColor = (category) => {
    switch(category) {
      case 'work': return 'bg-blue-500';
      case 'personal': return 'bg-purple-500';
      case 'health': return 'bg-green-500';
      case 'finance': return 'bg-amber-500';
      case 'social': return 'bg-pink-500';
      default: return 'bg-slate-500';
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-8rem)] gap-6">
      {/* Calendar View */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-[#D7E2F0] overflow-hidden flex flex-col">
        {/* Calendar Header */}
        <div className="p-6 border-b border-[#D7E2F0] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-slate-800">
              {format(currentDate, 'MMMM yyyy')}
            </h2>
            <div className="flex gap-1">
              <Button variant="outline" size="icon" onClick={prevMonth} className="h-8 w-8 rounded-full">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={nextMonth} className="h-8 w-8 rounded-full">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4 mr-2" /> New Event
          </Button>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 border-b border-[#D7E2F0] bg-[#EDF2F9]/50">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="flex-1 grid grid-cols-7 grid-rows-6">
          {calendarDays.map((day, idx) => {
            const dayEvents = getEventsForDay(day);
            const isSelected = isSameDay(day, selectedDate);
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isTodayDate = isToday(day);

            return (
              <div 
                key={day.toISOString()} 
                onClick={() => setSelectedDate(day)}
                className={cn(
                  "border-r border-b border-[#D7E2F0] p-2 transition-colors cursor-pointer relative min-h-[80px]",
                  !isCurrentMonth && "bg-[#EDF2F9]/30 text-slate-400",
                  isSelected && "bg-indigo-50/30",
                  "hover:bg-[#EDF2F9]"
                )}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className={cn(
                    "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full",
                    isTodayDate ? "bg-indigo-600 text-white" : isSelected ? "text-indigo-600" : "text-slate-700"
                  )}>
                    {format(day, 'd')}
                  </span>
                </div>
                
                {/* Event dots/indicators */}
                <div className="space-y-1">
                  {dayEvents.slice(0, 3).map((event) => (
                    <div 
                      key={event.id}
                      className="px-1.5 py-0.5 rounded text-[10px] font-medium truncate bg-opacity-20 text-slate-700 flex items-center gap-1"
                      style={{ backgroundColor: getEventColor(event.category).replace('bg-', 'var(--tw-bg-opacity)') }}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${getEventColor(event.category)}`} />
                      <span className="truncate">{event.title}</span>
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-[10px] text-slate-400 pl-2">
                      +{dayEvents.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Day Sidebar */}
      <div className="w-full lg:w-96 bg-white rounded-2xl shadow-sm border border-[#D7E2F0] p-6 overflow-y-auto">
        <h3 className="text-lg font-bold text-slate-900 mb-1">
          {isToday(selectedDate) ? 'Today' : format(selectedDate, 'EEEE')}
        </h3>
        <p className="text-slate-500 mb-6">{format(selectedDate, 'MMMM do, yyyy')}</p>

        <div className="space-y-4">
          {selectedDayEvents.length > 0 ? (
            selectedDayEvents.map(event => (
              <div 
                key={event.id} 
                onClick={() => { setEditingEvent(event); setIsModalOpen(true); }}
                className="group p-4 rounded-xl border border-[#D7E2F0] hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer bg-white"
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-slate-900 line-clamp-1">{event.title}</h4>
                  <Badge variant="outline" className="capitalize text-[10px] px-1.5 h-5">{event.category}</Badge>
                </div>
                <div className="space-y-2 text-sm text-slate-500">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{format(new Date(event.start_time), 'h:mm a')}</span>
                  </div>
                  {event.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{event.location}</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10">
              <div className="w-12 h-12 bg-[#EDF2F9] rounded-full flex items-center justify-center mx-auto mb-3">
                <CalendarIcon className="w-6 h-6 text-slate-300" />
              </div>
              <p className="text-slate-500">No events for this day</p>
              <Button 
                variant="link" 
                onClick={() => {
                  setEditingEvent({ start_time: selectedDate.toISOString() });
                  setIsModalOpen(true);
                }}
                className="text-indigo-600 mt-2"
              >
                Add Event
              </Button>
            </div>
          )}
        </div>
      </div>

      <CreateEventModal 
        open={isModalOpen} 
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if(!open) setEditingEvent(null);
        }}
        onSubmit={handleSubmit}
        initialData={editingEvent || { start_time: selectedDate.toISOString(), end_time: selectedDate.toISOString() }}
      />
    </div>
  );
}