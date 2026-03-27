import { useContext } from "react";
import { TeamContext } from "../context/TeamContext";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { motion } from "framer-motion";

const COLUMNS = [
  { id: "To Do",       label: "To Do",       color: "#eab308", bg: "rgba(234,179,8,0.07)",  icon: "📌" },
  { id: "In Progress", label: "In Progress", color: "#3b82f6", bg: "rgba(59,130,246,0.07)", icon: "⚡" },
  { id: "Completed",   label: "Completed",   color: "#22c55e", bg: "rgba(34,197,94,0.07)",  icon: "✅" },
];

export default function KanbanBoard() {
  const { teams, setTeams, selectedTeam, updateTaskStatus } = useContext(TeamContext);

  if (!selectedTeam) {
    return (
      <div className="flex flex-col items-center justify-center py-20" style={{ color: "var(--muted)" }}>
        <p className="text-4xl mb-3">📋</p>
        <p>Select a team to view the Kanban board</p>
      </div>
    );
  }

  const onDragEnd = async (result) => {
    if (!result.destination) return;
    const { source, destination } = result;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const taskId = parseInt(result.draggableId);
    await updateTaskStatus(selectedTeam.id, taskId, destination.droppableId);
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="font-display text-3xl font-bold" style={{ color: "var(--text)" }}>
          Kanban Board
        </h2>
        <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
          {selectedTeam.name} · Drag cards to update status
        </p>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-3 gap-5">
          {COLUMNS.map((col) => {
            const tasks = selectedTeam.tasks.filter((t) => t.status === col.id);
            return (
              <div key={col.id}>
                {/* Column header */}
                <div className="flex items-center justify-between mb-4 px-1">
                  <div className="flex items-center gap-2">
                    <span>{col.icon}</span>
                    <h3 className="font-semibold text-sm" style={{ color: "var(--text)" }}>
                      {col.label}
                    </h3>
                  </div>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-bold"
                    style={{ color: col.color, background: `${col.color}22` }}
                  >
                    {tasks.length}
                  </span>
                </div>

                <Droppable droppableId={col.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className="rounded-2xl p-3 min-h-64 transition-all"
                      style={{
                        background: snapshot.isDraggingOver ? col.bg : "var(--surface)",
                        border: `1px solid ${snapshot.isDraggingOver ? col.color + "44" : "var(--border)"}`,
                        transition: "all 0.2s ease",
                      }}
                    >
                      {tasks.map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={task.id.toString()}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="mb-3"
                            >
                              <motion.div
                                className="p-4 rounded-xl cursor-grab active:cursor-grabbing"
                                style={{
                                  background: snapshot.isDragging ? "var(--surface2)" : "var(--surface2)",
                                  border: `1px solid ${snapshot.isDragging ? col.color + "60" : "var(--border)"}`,
                                  boxShadow: snapshot.isDragging ? "0 12px 40px rgba(0,0,0,0.5)" : "none",
                                  transform: snapshot.isDragging ? "rotate(2deg)" : "none",
                                  transition: "box-shadow 0.2s, border 0.2s",
                                }}
                                whileHover={{ y: -2 }}
                              >
                                <h4 className="text-sm font-semibold mb-1" style={{ color: "var(--text)" }}>
                                  {task.title}
                                </h4>
                                {task.description && (
                                  <p className="text-xs mb-2 line-clamp-2" style={{ color: "var(--muted)" }}>
                                    {task.description}
                                  </p>
                                )}
                                <div className="flex items-center justify-between">
                                  {task.dueDate && (
                                    <span className="text-xs" style={{ color: "var(--muted)" }}>
                                      📅 {task.dueDate}
                                    </span>
                                  )}
                                  {task.priority && (
                                    <span
                                      className="text-xs px-2 py-0.5 rounded-full"
                                      style={{
                                        color: task.priority === "High" ? "#f43f5e" : task.priority === "Low" ? "#22c55e" : "#eab308",
                                        background: task.priority === "High" ? "#f43f5e22" : task.priority === "Low" ? "#22c55e22" : "#eab30822",
                                      }}
                                    >
                                      {task.priority}
                                    </span>
                                  )}
                                </div>
                              </motion.div>
                            </div>
                          )}
                        </Draggable>
                      ))}

                      {provided.placeholder}

                      {tasks.length === 0 && !snapshot.isDraggingOver && (
                        <div
                          className="flex flex-col items-center justify-center py-10 text-center"
                          style={{ color: "var(--muted)" }}
                        >
                          <p className="text-2xl mb-2 opacity-40">{col.icon}</p>
                          <p className="text-xs opacity-60">Drop cards here</p>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}
