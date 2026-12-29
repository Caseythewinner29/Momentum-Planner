import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { localClient } from '@/api/localClient';
import { format, isToday, isPast, isFuture, startOfDay, endOfDay } from 'date-fns';
import { Plus, CheckCircle2, ListTodo, Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { createPageUrl } from '../components/helpers';
import TaskCard from '../components/planner/TaskCard';
import EventCard from '../components/planner/EventCard';
import CreateTaskModal from '../components/planner/CreateTaskModal';
import CreateEventModal from '../components/planner/CreateEventModal';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const queryClient = useQueryClient();
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);

  // Queries
  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => localClient.entities.Task.list({ sort: { due_date: 1 } }),
  });

  const { data: events, isLoading: eventsLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => localClient.entities.Event.list({ sort: { start_time: 1 } }),
  });

  // Mutations
  const createTaskMutation = useMutation({
    mutationFn: (data) => localClient.entities.Task.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setIsTaskModalOpen(false);
    }
  });

  const updateTaskMutation = useMutation({
    mutationFn: (data) => localClient.entities.Task.update(data.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setIsTaskModalOpen(false);
      setEditingTask(null);
    }
  });

  const createEventMutation = useMutation({
    mutationFn: (data) => localClient.entities.Event.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setIsEventModalOpen(false);
    }
  });

  const updateEventMutation = useMutation({
    mutationFn: (data) => localClient.entities.Event.update(data.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setIsEventModalOpen(false);
      setEditingEvent(null);
    }
  });

  // Derived Data
  const todayTasks = tasks?.filter(task => 
    !task.is_completed && task.due_date && isToday(new Date(task.due_date))
  ) || [];

  const overdueTasks = tasks?.filter(task => 
    !task.is_completed && task.due_date && isPast(new Date(task.due_date)) && !isToday(new Date(task.due_date))
  ) || [];

  const upcomingEvents = events?.filter(event => 
    isFuture(new Date(event.start_time)) || isToday(new Date(event.start_time))
  ).slice(0, 3) || []; // Show next 3 events

  const completedTodayCount = tasks?.filter(task => 
    task.is_completed && isToday(new Date(task.updated_date || new Date())) // approximate
  ).length || 0;

  const handleTaskSubmit = (data) => {
    if (editingTask) {
      updateTaskMutation.mutate({ ...data, id: editingTask.id });
    } else {
      createTaskMutation.mutate(data);
    }
  };

  const handleEventSubmit = (data) => {
    if (editingEvent) {
      updateEventMutation.mutate({ ...data, id: editingEvent.id });
    } else {
      createEventMutation.mutate(data);
    }
  };

  const toggleTaskComplete = (task) => {
    updateTaskMutation.mutate({ ...task, is_completed: !task.is_completed });
  };

  if (tasksLoading || eventsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Stats */}
      <header className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{getTimeGreeting()}, Casey</h1>
            <p className="text-slate-500 mt-2 text-lg">
              You have {todayTasks.length} tasks due today and {upcomingEvents.length} upcoming events.
            </p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => setIsEventModalOpen(true)} variant="outline" className="gap-2">
              <Plus className="w-4 h-4" /> Add Event
            </Button>
            <Button onClick={() => setIsTaskModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 gap-2">
              <Plus className="w-4 h-4" /> Add Task
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200">
            <div className="flex items-center gap-3 mb-2 opacity-80">
              <CheckCircle2 className="w-5 h-5" />
              <span className="font-medium">Completed Today</span>
            </div>
            <p className="text-4xl font-bold">{completedTodayCount}</p>
          </div>
          
          <div className="bg-white rounded-2xl p-6 border border-[#D7E2F0] shadow-sm">
             <div className="flex items-center gap-3 mb-2 text-orange-600">
              <ListTodo className="w-5 h-5" />
              <span className="font-medium">Due Today</span>
            </div>
            <p className="text-4xl font-bold text-slate-900">{todayTasks.length}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#D7E2F0] shadow-sm">
             <div className="flex items-center gap-3 mb-2 text-blue-600">
              <CalendarIcon className="w-5 h-5" />
              <span className="font-medium">Upcoming Events</span>
            </div>
            <p className="text-4xl font-bold text-slate-900">{upcomingEvents.length}</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Column: Tasks */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              Today's Tasks
              <span className="text-sm font-normal text-slate-400 bg-[#E4ECF7] px-2 py-0.5 rounded-full">{todayTasks.length}</span>
            </h2>
            <div className="space-y-3">
              {todayTasks.length > 0 ? (
                todayTasks.map(task => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    onToggleComplete={toggleTaskComplete}
                    onClick={(t) => { setEditingTask(t); setIsTaskModalOpen(true); }}
                  />
                ))
              ) : (
                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-[#D7E2F0]">
                  <p className="text-slate-500">No tasks due today. Enjoy your day!</p>
                </div>
              )}
            </div>
          </div>

          {overdueTasks.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-red-600 mb-4 flex items-center gap-2">
                Overdue
                <span className="text-sm font-normal text-red-100 bg-red-50 px-2 py-0.5 rounded-full">{overdueTasks.length}</span>
              </h2>
              <div className="space-y-3">
                {overdueTasks.map(task => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    onToggleComplete={toggleTaskComplete}
                    onClick={(t) => { setEditingTask(t); setIsTaskModalOpen(true); }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Side Column: Events */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Coming Up</h2>
          <div className="space-y-4">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map(event => (
                <EventCard 
                  key={event.id} 
                  event={event} 
                  onClick={(e) => { setEditingEvent(e); setIsEventModalOpen(true); }}
                />
              ))
            ) : (
              <div className="text-center py-8 bg-[#EDF2F9] rounded-xl">
                <p className="text-slate-400 text-sm">No upcoming events</p>
              </div>
            )}
            
            <Button 
              variant="ghost" 
              className="w-full text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
              onClick={() => window.location.href = createPageUrl('Calendar')}
            >
              View Full Calendar
            </Button>
          </div>
        </div>
      </div>

      <CreateTaskModal 
        open={isTaskModalOpen} 
        onOpenChange={(open) => {
          setIsTaskModalOpen(open);
          if(!open) setEditingTask(null);
        }}
        onSubmit={handleTaskSubmit}
        initialData={editingTask}
      />

      <CreateEventModal 
        open={isEventModalOpen} 
        onOpenChange={(open) => {
          setIsEventModalOpen(open);
          if(!open) setEditingEvent(null);
        }}
        onSubmit={handleEventSubmit}
        initialData={editingEvent}
      />
    </div>
  );
}