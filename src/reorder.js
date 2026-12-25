// Reorders a list by item IDs while ignoring invalid drop targets.
import { arrayMove } from '@dnd-kit/sortable';

export function reorderById(items, activeId, overId) {
  const from = items.findIndex(item => item.id === activeId);
  const to = items.findIndex(item => item.id === overId);
  if (from < 0 || to < 0 || from === to) return items;
  return arrayMove(items, from, to);
}
