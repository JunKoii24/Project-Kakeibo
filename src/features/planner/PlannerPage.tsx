import React, { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import type { DateSelectArg, EventClickArg, EventDropArg } from '@fullcalendar/core';
import type { EventResizeDoneArg } from '@fullcalendar/interaction';
import {
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  Circle,
  Clock,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { Badge, Button, Input, Modal, Panel, Select } from '@/design-system/components';
import { bentoContainerVariants, bentoItemVariants } from '@/design-system/motion';
import { formatDateTimeVi, toLocalDateTimeInput } from '@/core/format';
import { useAppStore } from '@/core/store';
import type {
  Assignment,
  AssignmentInput,
  AssignmentPriority,
  AssignmentStatus,
  CalendarEvent,
  CalendarEventInput,
  RecurrenceType,
} from '@/core/types';
import {
  BUCKET_META,
  expandEventsForCalendar,
  groupAssignmentsByBucket,
  type AssignmentBucket,
} from './logic';

const EVENT_COLORS = [
  { label: 'Vàng Kogane', value: '#D4AF72' },
  { label: 'Xanh lá', value: '#43B581' },
  { label: 'Xanh dương', value: '#6495ED' },
  { label: 'Đỏ san hô', value: '#E57373' },
  { label: 'Tím dịu', value: '#BA87D6' },
];

const BUCKET_ORDER: AssignmentBucket[] = [
  'overdue',
  'today',
  'tomorrow',
  'next_7_days',
  'upcoming',
  'done',
];

export const PlannerPage: React.FC = () => {
  const {
    events,
    assignments,
    createEvent,
    updateEvent,
    deleteEvent,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    startPomodoroForAssignment,
  } = useAppStore();

  const calendarRef = useRef<FullCalendar | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [visibleRange, setVisibleRange] = useState<{ start: Date; end: Date }>(() => ({
    start: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
    end: new Date(new Date().getFullYear(), new Date().getMonth() + 2, 0),
  }));

  // Event modal state
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [evForm, setEvForm] = useState<CalendarEventInput>({
    title: '',
    start: toLocalDateTimeInput(),
    end: toLocalDateTimeInput(new Date(Date.now() + 3600_000)),
    allDay: false,
    category: 'Học tập',
    color: '#D4AF72',
    location: '',
    note: '',
    recurrence: 'none',
    reminderMinutes: 15,
  });

  // Assignment modal state
  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [asForm, setAsForm] = useState<AssignmentInput>({
    title: '',
    subject: '',
    deadline: toLocalDateTimeInput(new Date(Date.now() + 24 * 3600_000)),
    priority: 'medium',
    status: 'todo',
    description: '',
    estimatedMinutes: 60,
  });

  const calendarItems = useMemo(
    () => expandEventsForCalendar(events, assignments, visibleRange.start, visibleRange.end),
    [events, assignments, visibleRange],
  );

  const groupedAssignments = useMemo(() => groupAssignmentsByBucket(assignments), [assignments]);

  const openNewEvent = (startStr?: string, endStr?: string, allDay = false) => {
    setEditingEvent(null);
    const start = startStr ? startStr.slice(0, 16) : toLocalDateTimeInput();
    const end = endStr
      ? endStr.slice(0, 16)
      : toLocalDateTimeInput(new Date(new Date(start).getTime() + 3600_000));
    setEvForm({
      title: '',
      start,
      end,
      allDay,
      category: 'Học tập',
      color: '#D4AF72',
      location: '',
      note: '',
      recurrence: 'none',
      reminderMinutes: 15,
    });
    setEventModalOpen(true);
  };

  const openEditEvent = (ev: CalendarEvent) => {
    setEditingEvent(ev);
    setEvForm({
      title: ev.title,
      start: ev.start.slice(0, 16),
      end: (ev.end || ev.start).slice(0, 16),
      allDay: ev.allDay,
      category: ev.category,
      color: ev.color,
      location: ev.location,
      note: ev.note,
      recurrence: ev.recurrence,
      reminderMinutes: ev.reminderMinutes,
    });
    setEventModalOpen(true);
  };

  const openNewAssignment = () => {
    setEditingAssignment(null);
    setAsForm({
      title: '',
      subject: '',
      deadline: toLocalDateTimeInput(new Date(Date.now() + 24 * 3600_000)),
      priority: 'medium',
      status: 'todo',
      description: '',
      estimatedMinutes: 60,
    });
    setAssignmentModalOpen(true);
  };

  const openEditAssignment = (a: Assignment) => {
    setEditingAssignment(a);
    setAsForm({
      title: a.title,
      subject: a.subject,
      deadline: a.deadline.slice(0, 16),
      priority: a.priority,
      status: a.status,
      description: a.description,
      estimatedMinutes: a.estimatedMinutes,
    });
    setAssignmentModalOpen(true);
  };

  const handleCalendarSelect = (info: DateSelectArg) => {
    openNewEvent(info.startStr, info.endStr, info.allDay);
  };

  const handleEventClick = (info: EventClickArg) => {
    const ext = info.event.extendedProps as { kind?: string };
    if (ext.kind === 'assignment') {
      const aid = info.event.id.replace('assignment::', '');
      const found = assignments.find((a) => a.id === aid);
      if (found) openEditAssignment(found);
      return;
    }
    const sourceId = info.event.id.split('::')[0];
    const foundEv = events.find((e) => e.id === sourceId);
    if (foundEv) openEditEvent(foundEv);
  };

  const handleEventDropOrResize = async (info: EventDropArg | EventResizeDoneArg) => {
    const sourceId = info.event.id.split('::')[0];
    const existing = events.find((e) => e.id === sourceId);
    if (!existing) {
      info.revert();
      return;
    }
    const start = info.event.start ? toLocalDateTimeInput(info.event.start) : existing.start;
    const end = info.event.end
      ? toLocalDateTimeInput(info.event.end)
      : toLocalDateTimeInput(new Date((info.event.start?.getTime() ?? Date.now()) + 3600_000));
    await updateEvent(existing.id, {
      title: existing.title,
      start,
      end,
      allDay: info.event.allDay,
      category: existing.category,
      color: existing.color,
      location: existing.location,
      note: existing.note,
      recurrence: existing.recurrence,
      reminderMinutes: existing.reminderMinutes,
    });
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evForm.title.trim()) return;
    if (editingEvent) {
      await updateEvent(editingEvent.id, evForm);
    } else {
      await createEvent(evForm);
    }
    setEventModalOpen(false);
  };

  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!asForm.title.trim()) return;
    if (editingAssignment) {
      await updateAssignment(editingAssignment.id, asForm);
    } else {
      await createAssignment(asForm);
    }
    setAssignmentModalOpen(false);
  };

  const toggleAssignmentDone = async (a: Assignment) => {
    const nextStatus: AssignmentStatus = a.status === 'done' ? 'todo' : 'done';
    await updateAssignment(a.id, {
      title: a.title,
      subject: a.subject,
      deadline: a.deadline,
      priority: a.priority,
      status: nextStatus,
      description: a.description,
      estimatedMinutes: a.estimatedMinutes,
    });
  };

  return (
    <motion.div
      variants={shouldReduceMotion ? undefined : bentoContainerVariants}
      initial={shouldReduceMotion ? false : 'hidden'}
      animate="visible"
      className="space-y-5"
    >
      <motion.div
        variants={shouldReduceMotion ? undefined : bentoItemVariants}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Thời gian biểu & Bài tập</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Kéo thả sự kiện trên lịch · Deadline bài tập tự động đồng bộ lên Calendar
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => openNewEvent()}>
            <CalendarPlus className="w-3.5 h-3.5" /> Thêm sự kiện
          </Button>
          <Button variant="primary" size="sm" onClick={openNewAssignment}>
            <Plus className="w-3.5 h-3.5" /> Thêm bài tập
          </Button>
        </div>
      </motion.div>

      <motion.div
        variants={shouldReduceMotion ? undefined : bentoItemVariants}
        className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start"
      >
        {/* Calendar */}
        <Panel className="xl:col-span-8 p-4">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            locale="vi"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
            }}
            buttonText={{
              today: 'Hôm nay',
              month: 'Tháng',
              week: 'Tuần',
              day: 'Ngày',
              list: 'Danh sách',
            }}
            selectable
            editable
            dayMaxEvents={3}
            height="auto"
            events={calendarItems}
            select={handleCalendarSelect}
            eventClick={handleEventClick}
            eventDrop={handleEventDropOrResize}
            eventResize={handleEventDropOrResize}
            datesSet={(arg) => setVisibleRange({ start: arg.start, end: arg.end })}
          />
        </Panel>

        {/* Assignment Tracker */}
        <Panel className="xl:col-span-4 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-gold" /> Bài tập & Deadline
            </h2>
            <span className="text-xs text-[var(--text-secondary)]">
              {assignments.filter((a) => a.status !== 'done').length} đang mở
            </span>
          </div>

          {assignments.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--text-secondary)]">
              Chưa có bài tập nào. Nhấn “Thêm bài tập” để theo dõi deadline và liên kết Pomodoro.
            </div>
          ) : (
            <div className="space-y-4">
              {BUCKET_ORDER.map((bucket) => {
                const items = groupedAssignments[bucket];
                if (items.length === 0) return null;
                const meta = BUCKET_META[bucket];
                return (
                  <div key={bucket} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                      <span className="text-[11px] text-[var(--text-secondary)]">{items.length}</span>
                    </div>

                    <div className="space-y-2">
                      {items.map((a) => (
                        <div
                          key={a.id}
                          className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] p-3 space-y-2"
                        >
                          <div className="flex items-start gap-2">
                            <button
                              onClick={() => toggleAssignmentDone(a)}
                              className="mt-0.5 text-[var(--text-secondary)] hover:text-income cursor-pointer"
                              title="Đánh dấu hoàn thành"
                            >
                              {a.status === 'done' ? (
                                <CheckCircle2 className="w-4 h-4 text-income" />
                              ) : (
                                <Circle className="w-4 h-4" />
                              )}
                            </button>
                            <div className="flex-1 min-w-0">
                              <div
                                className={`text-sm font-medium ${
                                  a.status === 'done' ? 'line-through text-[var(--text-secondary)]' : ''
                                }`}
                              >
                                {a.title}
                              </div>
                              <div className="text-[11px] text-[var(--text-secondary)] flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                                {a.subject && <span>{a.subject}</span>}
                                <span>· Hạn: {formatDateTimeVi(a.deadline)}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1 text-[11px] text-[var(--text-secondary)]">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {a.focusedMinutes}/{a.estimatedMinutes} phút
                            </span>
                            <div className="flex items-center gap-1">
                              {a.status !== 'done' && (
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={() => startPomodoroForAssignment(a.id)}
                                  title="Bắt đầu Pomodoro cho bài tập này"
                                >
                                  <Play className="w-3 h-3" /> Focus
                                </Button>
                              )}
                              <button
                                onClick={() => openEditAssignment(a)}
                                className="p-1 hover:text-[var(--text-primary)] cursor-pointer"
                                title="Sửa"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => deleteAssignment(a.id)}
                                className="p-1 hover:text-expense cursor-pointer"
                                title="Xóa"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      </motion.div>

      {/* Event Modal */}
      <Modal
        open={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        title={editingEvent ? 'Chi tiết sự kiện' : 'Tạo sự kiện mới'}
      >
        <form className="space-y-3" onSubmit={handleSaveEvent}>
          <div>
            <label className="text-xs text-[var(--text-secondary)]">Tiêu đề</label>
            <Input
              className="mt-1"
              placeholder="Họp nhóm, Học thuật toán..."
              value={evForm.title}
              onChange={(e) => setEvForm({ ...evForm, title: e.target.value })}
              required
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="ev-allday"
              type="checkbox"
              checked={evForm.allDay}
              onChange={(e) => setEvForm({ ...evForm, allDay: e.target.checked })}
            />
            <label htmlFor="ev-allday" className="text-xs">
              Sự kiện cả ngày
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Bắt đầu</label>
              <Input
                className="mt-1"
                type={evForm.allDay ? 'date' : 'datetime-local'}
                value={evForm.allDay ? evForm.start.slice(0, 10) : evForm.start.slice(0, 16)}
                onChange={(e) => setEvForm({ ...evForm, start: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Kết thúc</label>
              <Input
                className="mt-1"
                type={evForm.allDay ? 'date' : 'datetime-local'}
                value={evForm.allDay ? evForm.end.slice(0, 10) : evForm.end.slice(0, 16)}
                onChange={(e) => setEvForm({ ...evForm, end: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Màu sắc</label>
              <Select
                className="mt-1"
                value={evForm.color}
                onChange={(e) => setEvForm({ ...evForm, color: e.target.value })}
              >
                {EVENT_COLORS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Lặp lại</label>
              <Select
                className="mt-1"
                value={evForm.recurrence}
                onChange={(e) => setEvForm({ ...evForm, recurrence: e.target.value as RecurrenceType })}
              >
                <option value="none">Không lặp</option>
                <option value="daily">Hàng ngày</option>
                <option value="weekly">Hàng tuần</option>
                <option value="monthly">Hàng tháng</option>
              </Select>
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Nhắc trước (phút)</label>
              <Input
                className="mt-1"
                type="number"
                min={0}
                value={evForm.reminderMinutes}
                onChange={(e) => setEvForm({ ...evForm, reminderMinutes: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              placeholder="Danh mục (Học tập, Cá nhân...)"
              value={evForm.category}
              onChange={(e) => setEvForm({ ...evForm, category: e.target.value })}
            />
            <Input
              placeholder="Địa điểm (tùy chọn)"
              value={evForm.location}
              onChange={(e) => setEvForm({ ...evForm, location: e.target.value })}
            />
          </div>

          <Input
            placeholder="Ghi chú (tùy chọn)"
            value={evForm.note}
            onChange={(e) => setEvForm({ ...evForm, note: e.target.value })}
          />

          <div className="flex items-center justify-between pt-2">
            {editingEvent ? (
              <Button
                type="button"
                variant="danger"
                onClick={async () => {
                  await deleteEvent(editingEvent.id);
                  setEventModalOpen(false);
                }}
              >
                Xóa sự kiện
              </Button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={() => setEventModalOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" variant="primary">
                Lưu
              </Button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Assignment Modal */}
      <Modal
        open={assignmentModalOpen}
        onClose={() => setAssignmentModalOpen(false)}
        title={editingAssignment ? 'Chỉnh sửa bài tập' : 'Thêm bài tập mới'}
      >
        <form className="space-y-3" onSubmit={handleSaveAssignment}>
          <div>
            <label className="text-xs text-[var(--text-secondary)]">Tên bài tập</label>
            <Input
              className="mt-1"
              placeholder="Ví dụ: Đồ án Cấu trúc dữ liệu"
              value={asForm.title}
              onChange={(e) => setAsForm({ ...asForm, title: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Môn học</label>
              <Input
                className="mt-1"
                placeholder="CS101"
                value={asForm.subject}
                onChange={(e) => setAsForm({ ...asForm, subject: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Deadline</label>
              <Input
                className="mt-1"
                type="datetime-local"
                value={asForm.deadline.slice(0, 16)}
                onChange={(e) => setAsForm({ ...asForm, deadline: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Ưu tiên</label>
              <Select
                className="mt-1"
                value={asForm.priority}
                onChange={(e) => setAsForm({ ...asForm, priority: e.target.value as AssignmentPriority })}
              >
                <option value="low">Thấp</option>
                <option value="medium">Trung bình</option>
                <option value="high">Cao</option>
              </Select>
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Trạng thái</label>
              <Select
                className="mt-1"
                value={asForm.status}
                onChange={(e) => setAsForm({ ...asForm, status: e.target.value as AssignmentStatus })}
              >
                <option value="todo">Cần làm</option>
                <option value="in_progress">Đang làm</option>
                <option value="done">Hoàn thành</option>
              </Select>
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Dự kiến (phút)</label>
              <Input
                className="mt-1"
                type="number"
                min={5}
                value={asForm.estimatedMinutes}
                onChange={(e) => setAsForm({ ...asForm, estimatedMinutes: Number(e.target.value) })}
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-[var(--text-secondary)]">Mô tả</label>
            <Input
              className="mt-1"
              placeholder="Ghi chú nội dung cần làm..."
              value={asForm.description}
              onChange={(e) => setAsForm({ ...asForm, description: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setAssignmentModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" variant="primary">
              Lưu
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};
