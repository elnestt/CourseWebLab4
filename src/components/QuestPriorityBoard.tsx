import { useState, type ReactNode } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, ScrollText } from 'lucide-react';
import Badge from '@/components/common/Badge';

function SortableQuestItem({ id, children }: { id: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </div>
  );
}

interface QuestTask {
  id: string;
  title: string;
  rank: string;
}

const INITIAL_QUESTS: QuestTask[] = [
  { id: 'q-1', title: 'Blood of Dawn — Очистити Драурен від прокляття Нірракса', rank: 'Головний контракт' },
  { id: 'q-2', title: 'DARK SOULS III — Перемогти Безіменного Короля', rank: 'Легендарний' },
  { id: 'q-3', title: 'Portal 2 — Завершити кооперативні випробування', rank: 'Гільдійський' },
];

export default function QuestPriorityBoard() {
  const [quests, setQuests] = useState<QuestTask[]>(() => {
    try {
      const saved = localStorage.getItem('questlog-priority-board');
      return saved ? JSON.parse(saved) : INITIAL_QUESTS;
    } catch {
      return INITIAL_QUESTS;
    }
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) {
      setQuests((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        const next = arrayMove(items, oldIndex, newIndex);
        localStorage.setItem('questlog-priority-board', JSON.stringify(next));
        return next;
      });
    }
  };

  return (
    <div className="parchment-card rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-medieval flex items-center gap-2 text-xl font-bold">
          <ScrollText className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <span>Черга пріоритетних квестів (Drag & Drop)</span>
        </h3>
        <span className="text-[11px] text-amber-900/65 dark:text-amber-200/65">
          Перетягуйте сувої мишею або клавіатурою
        </span>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={quests.map((q) => q.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2.5">
            {quests.map((quest, index) => (
              <SortableQuestItem key={quest.id} id={quest.id}>
                <div className="flex cursor-grab items-center justify-between gap-3 rounded-xl border border-amber-900/20 bg-[#fdf8ee] px-4 py-3 shadow-xs transition hover:border-amber-600 active:cursor-grabbing dark:border-amber-500/20 dark:bg-[#1c130c]">
                  <div className="flex items-center gap-3">
                    <GripVertical className="h-4 w-4 shrink-0 text-amber-700/60 dark:text-amber-300/60" />
                    <span className="font-medieval text-base font-bold text-amber-700 dark:text-amber-400">
                      #{index + 1}
                    </span>
                    <span className="text-xs font-semibold sm:text-sm">{quest.title}</span>
                  </div>
                  <Badge variant="primary">{quest.rank}</Badge>
                </div>
              </SortableQuestItem>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}