"use client";

import { useState, useEffect } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// --- Types ---
type WorkStatus = "QUEUED" | "IN_PROGRESS" | "REVISION" | "COMPLETED";

interface Transaction {
  id: string;
  orderId: string;
  customerName: string;
  customerWhatsapp?: string;
  customerNotes?: string;
  workStatus: WorkStatus;
  package?: { name: string };
}

const COLUMNS: { id: WorkStatus; title: string; color: string; accent: string; icon: string }[] = [
  { id: "QUEUED", title: "Antrian", color: "from-slate-50 to-slate-100 border-slate-200 text-slate-700", accent: "bg-slate-500", icon: "pending_actions" },
  { id: "IN_PROGRESS", title: "Proses", color: "from-blue-50 to-blue-100 border-blue-200 text-blue-700", accent: "bg-blue-500", icon: "construction" },
  { id: "REVISION", title: "Revisi", color: "from-amber-50 to-amber-100 border-amber-200 text-amber-700", accent: "bg-amber-500", icon: "rate_review" },
  { id: "COMPLETED", title: "Selesai", color: "from-emerald-50 to-emerald-100 border-emerald-200 text-emerald-700", accent: "bg-emerald-500", icon: "task_alt" },
];

export default function KanbanBoard() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string | null }>({ isOpen: false, id: null });
  const [newTask, setNewTask] = useState({ customerName: "", taskTitle: "", customerWhatsapp: "" });

  // Sensors for drag detection - Optimized for Mobile Scrolling
  // Sensors for drag detection - Optimized for Mobile & Desktop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Requires 8px movement to start drag (prevents accidental clicks)
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const fetchItems = () => {
      fetch("/api/admin/kanban")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setItems(data.data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load kanban items", err);
        setLoading(false);
      });
  }

  // Fetch initial data
  useEffect(() => {
    fetchItems();
  }, []);

  // --- Actions ---
  const handleCreateTask = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
          const res = await fetch('/api/admin/kanban', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(newTask)
          });
          if (res.ok) {
              setIsModalOpen(false);
              setNewTask({ customerName: "", taskTitle: "", customerWhatsapp: "" });
              fetchItems(); 
          }
      } catch (err) {
          alert("Gagal membuat task");
      }
  };

  const openDeleteModal = (id: string) => {
      setDeleteModal({ isOpen: true, id });
  };

  const confirmDeleteTask = async () => {
      if (!deleteModal.id) return;
      
      try {
          const res = await fetch(`/api/admin/kanban?id=${deleteModal.id}`, { method: 'DELETE' });
          if (res.ok) {
              setItems(prev => prev.filter(i => i.id !== deleteModal.id));
              setDeleteModal({ isOpen: false, id: null });
          }
      } catch (err) {
          alert("Gagal menghapus task");
      }
  };


  // --- Drag Handlers ---

  const findContainer = (id: string): WorkStatus | undefined => {
    if (COLUMNS.find((c) => c.id === (id as WorkStatus))) {
      return id as WorkStatus;
    }
    return items.find((item) => item.id === id)?.workStatus;
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    const overId = over?.id;

    if (!overId || active.id === overId) return;

    const activeContainer = findContainer(active.id as string);
    const overContainer = findContainer(overId as string);

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    setItems((prev) => {
      const activeItems = prev.filter((i) => i.workStatus === activeContainer);
      const overItems = prev.filter((i) => i.workStatus === overContainer);
      const activeIndex = activeItems.findIndex((i) => i.id === active.id);
      const overIndex = overItems.findIndex((i) => i.id === overId);

      let newIndex;
      if (COLUMNS.find((c) => c.id === (overId as WorkStatus))) {
        newIndex = overItems.length + 1; 
      } else {
        const isBelowOverItem =
          over &&
          active.rect.current.translated &&
          active.rect.current.translated.top >
            over.rect.top + over.rect.height;

        const modifier = isBelowOverItem ? 1 : 0;
        newIndex = overIndex >= 0 ? overIndex + modifier : overItems.length + 1;
      }

      return prev.map((item) => {
        if (item.id === active.id) {
          return { ...item, workStatus: overContainer };
        }
        return item;
      });
    });
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    const activeContainer = findContainer(active.id as string);
    const overContainer = over ? findContainer(over.id as string) : null;

    if (
      activeContainer &&
      overContainer &&
      activeContainer !== overContainer
    ) {
        const itemToUpdate = items.find(i => i.id === active.id);
        if (itemToUpdate) {
            try {
                await fetch('/api/admin/kanban', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        id: active.id,
                        workStatus: overContainer
                    })
                });
            } catch (err) {
                console.error("Failed to save status", err);
                fetchItems(); 
            }
        }
    }
    
    if (activeContainer && overContainer && activeContainer === overContainer && over) {
         const activeIndex = items.findIndex((i) => i.id === active.id);
         const overIndex = items.findIndex((i) => i.id === over.id);
         if (activeIndex !== overIndex) {
              setItems((items) => arrayMove(items, activeIndex, overIndex));
         }
    }

    setActiveId(null);
  };

  if (loading) return <div className="p-10 text-center">Loading Kanban...</div>;

  return (
    <div className="flex flex-col h-full relative">
       {/* Responsive Header embedded in Board */}
       <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 px-1">
          <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Workspace Joki</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Pantau progres pengerjaan skripsi/tugas secara realtime.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="self-start md:self-auto btn-primary text-sm flex items-center gap-2 shadow-lg hover:shadow-xl transition-all"
          >
            <span className="material-symbols-outlined text-lg">add_task</span>
            Task Baru
          </button>
       </div>

       {/* Create Task Modal */}
       {isModalOpen && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
               <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md p-6 border border-slate-100 dark:border-slate-700 transform transition-all scale-100">
                   <div className="flex items-center gap-2 mb-6 text-primary">
                        <span className="material-symbols-outlined">add_circle</span>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Tambah Task Baru</h3>
                   </div>
                   
                   <form onSubmit={handleCreateTask} className="space-y-4">
                       <div>
                           <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Judul Task</label>
                           <div className="relative">
                               <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-400 text-[20px]">edit_note</span>
                               <input 
                                  type="text" 
                                  required
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                                  value={newTask.taskTitle}
                                  onChange={e => setNewTask({...newTask, taskTitle: e.target.value})}
                                  placeholder="Misal: Revisi Bab 1"
                               />
                           </div>
                       </div>
                       <div>
                           <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Nama Client</label>
                           <div className="relative">
                               <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-400 text-[20px]">person</span>
                               <input 
                                  type="text" 
                                  required
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                                  value={newTask.customerName}
                                  onChange={e => setNewTask({...newTask, customerName: e.target.value})}
                                  placeholder="Nama Client"
                               />
                           </div>
                       </div>
                       <div>
                           <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">WhatsApp (Opsional)</label>
                           <div className="relative">
                               <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-400 text-[20px]">call</span>
                               <input 
                                  type="text" 
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                                  value={newTask.customerWhatsapp}
                                  onChange={e => setNewTask({...newTask, customerWhatsapp: e.target.value})}
                                  placeholder="08..."
                               />
                           </div>
                       </div>
                       <div className="flex justify-end gap-3 mt-8">
                           <button 
                                type="button" 
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                           >
                               Batal
                           </button>
                           <button type="submit" className="btn-primary text-sm shadow-md shadow-primary/20">Simpan Task</button>
                       </div>
                   </form>
               </div>
           </div>
       )}

       {/* Delete Confirmation Modal */}
       {deleteModal.isOpen && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-sm p-6 border border-slate-100 dark:border-slate-700">
                    <div className="text-center">
                        <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
                            <span className="material-symbols-outlined text-red-600 dark:text-red-500 text-2xl">warning</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Hapus Task Ini?</h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
                            Tindakan ini tidak dapat dibatalkan. Task yang dihapus akan hilang permanen.
                        </p>
                        <div className="flex justify-center gap-3">
                            <button 
                                onClick={() => setDeleteModal({ isOpen: false, id: null })}
                                className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            >
                                Batal
                            </button>
                            <button 
                                onClick={confirmDeleteTask}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-md shadow-red-600/20 transition-colors"
                            >
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                </div>
           </div>
       )}


      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {/* Main Board Layout: Column on Mobile, ROW on Desktop */}
        <div className="flex-1 overflow-y-auto md:overflow-hidden">
          <div className="flex flex-col md:flex-row h-auto md:h-full gap-6 px-1 pb-4 md:px-0 md:pb-0"> 
            
            {COLUMNS.map((col) => (
              <div 
                key={col.id} 
                className={`w-full md:flex-1 md:min-w-[280px] rounded-xl flex flex-col md:h-full bg-gradient-to-b ${col.color} border shadow-lg shadow-slate-200/50 dark:shadow-none bg-white dark:bg-slate-800 backdrop-blur-sm`}
              >
                {/* Column Header */}
                <div className={`p-4 border-b ${col.color.split(' ')[2]} flex items-center justify-between`}>
                    <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg ${col.accent} flex items-center justify-center text-white shadow-md`}>
                            <span className="material-symbols-outlined text-[20px]">
                                {col.icon}
                            </span>
                        </div>
                        <h3 className={`font-bold ${col.color.split(' ').pop()} dark:text-slate-100`}>{col.title}</h3>
                    </div>
                    <span className="bg-white/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 px-3 py-0.5 rounded-full text-xs font-bold ring-1 ring-slate-900/5">
                        {items.filter(i => i.workStatus === col.id).length}
                    </span>
                </div>
              
              <SortableContext
                id={col.id}
                items={items.filter((i) => i.workStatus === col.id).map((i) => i.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="flex-1 md:overflow-y-auto p-3 space-y-3 min-h-[100px] md:custom-scrollbar">
                  {items
                    .filter((item) => item.workStatus === col.id)
                    .map((item) => (
                      <SortableItem key={item.id} item={item} accent={col.accent} onDelete={() => openDeleteModal(item.id)} />
                    ))}
                </div>
              </SortableContext>
            </div>
          ))}
          </div>
        </div>

        <DragOverlay>
          {activeId ? (
            <ItemCard item={items.find((i) => i.id === activeId)!} accent="bg-slate-500" />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

// --- Sub Components ---

function SortableItem({ item, onDelete, accent }: { item: Transaction, onDelete: () => void, accent: string }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group relative touch-none"
    >
      <ItemCard item={item} accent={accent} />
      <button 
        onClick={(e) => {
            e.stopPropagation(); 
            onDelete();
        }}
        className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all shadow-sm bg-white/80 dark:bg-slate-800/80 backdrop-blur"
        title="Hapus Task"
        onPointerDown={(e) => e.stopPropagation()} 
      >
          <span className="material-symbols-outlined text-[18px]">delete</span>
      </button>
    </div>
  );
}

function ItemCard({ item, accent }: { item: Transaction, accent: string }) {
  return (
    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700/60 hover:shadow-md hover:border-primary/50 dark:hover:border-primary/50 transition-all cursor-grab active:cursor-grabbing group relative overflow-hidden">
      {/* Accent Left Border */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${accent}`}></div>
      
      <div className="pl-2">
        <div className="flex justify-between items-start mb-3">
            <span className="text-[10px] font-bold font-mono bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-1 rounded">
            #{item.orderId}
            </span>
        </div>
        
        <div className="flex items-start gap-2 mb-1">
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm line-clamp-1">
                {item.customerName}
            </h4>
        </div>
        
        <div className="flex items-start gap-2 mb-3">
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {item.package?.name || item.customerNotes || "Manual Task"}
            </p>
        </div>
        
        <div className="flex items-center justify-between pt-3 border-t border-slate-50 dark:border-slate-800/50">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
            </div>
            
            {item.package ? (
                <span className="text-[10px] font-bold px-2 py-0.5 bg-primary/5 text-primary rounded-full uppercase tracking-wide">
                    Paket
                </span>
            ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-full uppercase tracking-wide">
                    Manual
                </span>
            )}
        </div>
      </div>
    </div>
  );
}
