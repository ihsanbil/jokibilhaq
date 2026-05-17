import KanbanBoard from "@/components/admin/KanbanBoard";

export default function KanbanPage() {
  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col">
      <div className="flex-1 min-h-0">
         <KanbanBoard />
      </div>
    </div>
  );
}
