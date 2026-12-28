import type { ReactNode } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { EyeOff, GripVertical } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { WidgetKey } from "../layoutStore";

interface Widget<T extends WidgetKey> {
  key: T;
  label: string;
  content: ReactNode;
  /** Lebar dasar. Sisa ruang di setiap baris dibagi, jadi tidak ada celah saat widget lain disembunyikan. */
  className: string;
}

interface WidgetGridProps<T extends WidgetKey> {
  /** Widget yang tampil, sesuai urutannya. */
  widgets: Widget<T>[];
  isEditing: boolean;
  onReorder: (keys: T[]) => void;
  onHide: (key: T) => void;
}

const BUTTON =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-gray-500 transition-colors duration-200 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-digital-blue-500 dark:text-gray-400 dark:hover:bg-white/10";

const SortableWidget = <T extends WidgetKey>({ widget, onHide }: { widget: Widget<T>; onHide: (key: T) => void }) => {
  const { t } = useTranslation();
  const { key, label, content, className } = widget;
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging, isOver } = useSortable({
    id: key,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={`${className} flex min-w-0 grow flex-col rounded-xl border border-dashed p-2 ${
        isDragging
          ? "relative z-10 border-gray-300 bg-gray-50 opacity-90 shadow-xl dark:border-white/20 dark:bg-dark-raised"
          : isOver
            ? "border-digital-blue-500 ring-2 ring-digital-blue-500"
            : "border-gray-300 dark:border-white/20"
      }`}
    >
      <div className="mb-2 flex items-center gap-1">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={t("dashboard.move", { name: label })}
          className={`${BUTTON} cursor-grab touch-none active:cursor-grabbing`}
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <span aria-hidden="true" className="min-w-0 flex-1 truncate text-sm text-gray-600 dark:text-gray-400">
          {label}
        </span>
        <button
          type="button"
          onClick={() => onHide(key)}
          aria-label={t("dashboard.hide", { name: label })}
          className={BUTTON}
        >
          <EyeOff className="h-4 w-4" />
        </button>
      </div>
      <div className="grid min-w-0 flex-1">{content}</div>
    </div>
  );
};

/** Deretan widget. Dalam mode atur, widget bisa digeser dengan mouse, sentuhan, atau keyboard, dan disembunyikan. */
export const WidgetGrid = <T extends WidgetKey>({ widgets, isEditing, onReorder, onHide }: WidgetGridProps<T>) => {
  const { t } = useTranslation();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  if (!widgets.length) return null;

  if (!isEditing) {
    return (
      <div className="flex flex-wrap gap-6">
        {widgets.map(({ key, content, className }) => (
          <div key={key} className={`${className} grid min-w-0 grow`}>
            {content}
          </div>
        ))}
      </div>
    );
  }

  const keys = widgets.map(({ key }) => key);
  const getLabel = (id: UniqueIdentifier) => widgets.find(({ key }) => key === id)?.label;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return;
        onReorder(arrayMove(keys, keys.indexOf(active.id as T), keys.indexOf(over.id as T)));
      }}
      accessibility={{
        screenReaderInstructions: { draggable: t("dashboard.dnd.instructions") },
        announcements: {
          onDragStart: ({ active }) => t("dashboard.dnd.picked", { name: getLabel(active.id) }),
          onDragOver: ({ active, over }) =>
            over ? t("dashboard.dnd.over", { name: getLabel(active.id), target: getLabel(over.id) }) : undefined,
          onDragEnd: ({ active, over }) =>
            over ? t("dashboard.dnd.dropped", { name: getLabel(active.id), target: getLabel(over.id) }) : undefined,
          onDragCancel: ({ active }) => t("dashboard.dnd.cancelled", { name: getLabel(active.id) }),
        },
      }}
    >
      {/* Lebar widget berbeda-beda, jadi yang lain tetap di tempat dan tujuannya ditandai garis */}
      <SortableContext items={keys} strategy={() => null}>
        <div className="flex flex-wrap gap-6">
          {widgets.map((widget) => (
            <SortableWidget key={widget.key} widget={widget} onHide={onHide} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
};
