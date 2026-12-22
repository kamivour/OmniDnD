import { ListTodo } from 'lucide-react';
import { Link } from 'react-router';
import { dueUpkeep } from '../../engine/calc/upkeep';
import { useTodo } from './useTodo';

/** Shows how many decisions and due costs are waiting and opens the list. Nothing when none. */
export function TodoBadge({ className = '' }: { className?: string }) {
  const { characterId, state, open } = useTodo();
  const count = open.length + dueUpkeep(state.live).length;
  if (count === 0) return null;
  return (
    <Link
      to={`/characters/${characterId}/todo`}
      data-tour="todo"
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-btn border border-accent bg-surface px-3 text-xs text-accent ${className}`}
    >
      <ListTodo size={14} aria-hidden />
      To do
      <span className="font-semibold">{count}</span>
    </Link>
  );
}
