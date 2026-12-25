// Connects list items to pointer and keyboard sorting with announcements.
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Equal } from 'lucide-react';
import { reorderById } from './reorder';

export function SortableList({ items, setItems, disabled, className, children }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const itemName = id => items.find(item => item.id === id)?.name ?? 'item';

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter}
      accessibility={{ announcements: {
        onDragStart: ({ active }) => `Picked up ${itemName(active.id)}.`,
        onDragOver: ({ active, over }) => over ? `${itemName(active.id)} is over ${itemName(over.id)}.` : '',
        onDragEnd: ({ active, over }) => over ? `Dropped ${itemName(active.id)} near ${itemName(over.id)}.` : 'Reordering cancelled.',
        onDragCancel: () => 'Reordering cancelled.'
      } }}
      onDragEnd={({ active, over }) => {
        if (!disabled && over) setItems(current => reorderById(current, active.id, over.id));
      }}>
      <SortableContext items={items.map(item => item.id)} strategy={verticalListSortingStrategy}>
        <ul className={className}>{children}</ul>
      </SortableContext>
    </DndContext>
  );
}

export function SortableItem({ id, name, disabled, className, children }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id, disabled });

  return (
    <li ref={setNodeRef} className={className} style={{
      transform: CSS.Translate.toString(transform),
      transition,
      position: 'relative',
      zIndex: isDragging ? 1 : undefined,
      opacity: isDragging ? 0.7 : undefined
    }}>
      <button ref={setActivatorNodeRef} type="button" className="sort-handle" {...attributes} {...listeners}
        aria-label={`Reorder ${name}`} disabled={disabled}>
        <Equal aria-hidden="true" size={18} />
      </button>
      {children}
    </li>
  );
}
