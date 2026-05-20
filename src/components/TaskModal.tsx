/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Calendar, User, MessageSquare, AlertCircle, Trash2, Check, ArrowRight, Plus, Link as LinkIcon, Folder, Tag, Users, Clock, History } from 'lucide-react';
import { Task, Status, Priority, ChecklistItem, Link, Comment, ActivityLogItem } from '../types';
import { AVAILABLE_OWNERS, PROJECTS, LABELS } from '../initialData';

interface TaskModalProps {
  task?: Task; // If provided, we're editing this task; otherwise creating a new one
  isOpen: boolean;
  initialStatus?: Status;
  onClose: () => void;
  onSave: (taskData: Partial<Task>) => void;
  onDelete?: (taskId: string) => void;
  onAddComment?: (taskId: string, commentText: string, author: string) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  task,
  isOpen,
  initialStatus,
  onClose,
  onSave,
  onDelete,
  onAddComment,
}) => {
  const isEditMode = !!task;

  // Form states and fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [owner, setOwner] = useState('');
  const [isCustomOwner, setIsCustomOwner] = useState(false);
  const [customOwnerName, setCustomOwnerName] = useState('');
  const [project, setProject] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [status, setStatus] = useState<Status>('Backlog');
  
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [estimatedEffort, setEstimatedEffort] = useState<number>(0);

  // Arrays/Collections
  const [labels, setLabels] = useState<string[]>([]);
  const [collaborators, setCollaborators] = useState<string[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [links, setLinks] = useState<Link[]>([]);

  // Sub-add forms
  const [newCheckItemText, setNewCheckItemText] = useState('');
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

  // Comment state
  const [newComment, setNewComment] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('Team Member');

  // Interactive deletion Confirmation state
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  // Form validation errors
  const [validationError, setValidationError] = useState('');

  // Sync state with selected task or defaults
  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      
      // Determine if owner is custom
      if (task.owner && !AVAILABLE_OWNERS.includes(task.owner)) {
        setIsCustomOwner(true);
        setOwner('__custom__');
        setCustomOwnerName(task.owner);
      } else {
        setIsCustomOwner(false);
        setOwner(task.owner || '');
        setCustomOwnerName('');
      }

      setProject(task.project || 'General');
      setPriority(task.priority);
      setStatus(task.status);
      setStartDate(task.startDate || '');
      setDueDate(task.dueDate || '');
      setEstimatedEffort(task.estimatedEffort || 0);

      setLabels(task.labels || []);
      setCollaborators(task.collaborators || []);
      setChecklist(task.checklist || []);
      setLinks(task.links || []);
      setValidationError('');
    } else {
      // Create defaults
      setTitle('');
      setDescription('');
      setOwner('');
      setIsCustomOwner(false);
      setCustomOwnerName('');
      setProject('General');
      setPriority('Medium');
      setStatus(initialStatus || 'Backlog');
      setStartDate('');
      setDueDate('');
      setEstimatedEffort(0);

      setLabels([]);
      setCollaborators([]);
      setChecklist([]);
      setLinks([]);
      setValidationError('');
    }
    setIsConfirmingDelete(false);
    setNewComment('');
    setNewCheckItemText('');
    setNewLinkLabel('');
    setNewLinkUrl('');
  }, [task, isOpen, initialStatus]);

  if (!isOpen) return null;

  const handleOwnerChange = (val: string) => {
    if (val === '__custom__') {
      setIsCustomOwner(true);
      setOwner('__custom__');
    } else {
      setIsCustomOwner(false);
      setOwner(val);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setValidationError('Task title is required.');
      return;
    }

    const finalOwner = isCustomOwner ? customOwnerName.trim() : owner;

    onSave({
      title: title.trim(),
      description: description.trim(),
      owner: finalOwner,
      project,
      priority,
      status,
      startDate: startDate || undefined,
      dueDate: dueDate || undefined,
      estimatedEffort: Number(estimatedEffort) || 0,
      labels,
      collaborators,
      checklist,
      links,
    });
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !task) return;
    
    const author = commentAuthor.trim() || 'Team Member';
    if (onAddComment) {
      onAddComment(task.id, newComment.trim(), author);
      setNewComment('');
    }
  };

  const handleConfirmDelete = () => {
    if (task && onDelete) {
      onDelete(task.id);
    }
  };

  // Checklist Item Helpers
  const addChecklistItem = () => {
    if (!newCheckItemText.trim()) return;
    const newItem: ChecklistItem = {
      id: `chk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      text: newCheckItemText.trim(),
      completed: false,
    };
    const updated = [...checklist, newItem];
    setChecklist(updated);
    setNewCheckItemText('');

    // If in edit mode, auto-trigger partial update
    if (isEditMode && task) {
      onSave({ ...task, checklist: updated });
    }
  };

  const toggleChecklistItem = (id: string) => {
    const updated = checklist.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    setChecklist(updated);

    // Auto-save changes if in active session edit
    if (isEditMode && task) {
      onSave({ ...task, checklist: updated });
    }
  };

  const deleteChecklistItem = (id: string) => {
    const updated = checklist.filter((item) => item.id !== id);
    setChecklist(updated);

    if (isEditMode && task) {
      onSave({ ...task, checklist: updated });
    }
  };

  // Link Helpers
  const addLinkItem = () => {
    if (!newLinkLabel.trim() || !newLinkUrl.trim()) return;
    const newLink: Link = {
      id: `lnk-${Date.now()}`,
      label: newLinkLabel.trim(),
      url: newLinkUrl.trim(),
    };
    const updated = [...links, newLink];
    setLinks(updated);
    setNewLinkLabel('');
    setNewLinkUrl('');

    if (isEditMode && task) {
      onSave({ ...task, links: updated });
    }
  };

  const deleteLinkItem = (id: string) => {
    const updated = links.filter((lnk) => lnk.id !== id);
    setLinks(updated);

    if (isEditMode && task) {
      onSave({ ...task, links: updated });
    }
  };

  // Labels Toggle Helpers
  const toggleLabel = (labelName: string) => {
    const updated = labels.includes(labelName)
      ? labels.filter((l) => l !== labelName)
      : [...labels, labelName];
    setLabels(updated);
  };

  // Collaborators Toggle Helpers
  const toggleCollaborator = (name: string) => {
    const updated = collaborators.includes(name)
      ? collaborators.filter((c) => c !== name)
      : [...collaborators, name];
    setCollaborators(updated);
  };

  // Date Formatting for display logs
  const formatDateTime = (iso?: string) => {
    if (!iso) return 'Not available';
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto backdrop-blur-xs transition-opacity duration-300">
      
      {/* Modal Container: Multi-grid expander */}
      <div 
        id="task-modal-container"
        className="relative flex flex-col w-full max-w-4xl rounded bg-white shadow-2xl border border-slate-300 max-h-[92vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150"
      >
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-205 px-4.5 py-3 bg-slate-50">
          <div className="flex items-center gap-2">
            <h2 className="font-sans text-xs font-black uppercase tracking-wider text-slate-800">
              {isEditMode ? 'Scope Work Detail Panel' : 'Draft New Team Work Item'}
            </h2>
            <span className="rounded bg-indigo-50 border border-indigo-100 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-indigo-700">
              {isEditMode ? 'Active Session' : 'Drafting'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Modal Main Body Scroll container */}
        <div className="flex-1 overflow-y-auto p-5">
          
          {/* Main Error Callout */}
          {validationError && (
            <div className="mb-4 flex items-start gap-2 rounded border border-red-200 bg-red-50 p-2 text-[11px] text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-650" />
              <div>
                <span className="font-bold">Error saving changes:</span> {validationError}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            
            {/* Left Column (Core Work scope declarations) - span 7 */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              
              {/* Task Title */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                  Task Heading / Milestone Definition <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="State the primary workload target..."
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (e.target.value.trim()) setValidationError('');
                  }}
                  className="mt-1 w-full text-xs rounded border border-slate-300 bg-white py-1.5 px-3 text-slate-900 font-bold focus:border-indigo-505 focus:ring-1 focus:ring-indigo-505 shadow-3xs outline-hidden"
                />
              </div>

              {/* Task Description */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-505">
                  Contextual Details & Objectives
                </label>
                <textarea
                  placeholder="Outline dependencies, success boundaries, and expected output parameters..."
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full text-xs rounded border border-slate-300 bg-white py-1.5 px-3 text-slate-850 focus:border-indigo-550 focus:ring-1 focus:ring-indigo-550 shadow-3xs outline-hidden"
                />
              </div>

              {/* Tags & Collaborators Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-slate-100 bg-slate-50/40 p-2.5 rounded">
                {/* Labels list */}
                <div>
                  <span className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
                    <Tag className="h-3 w-3 text-indigo-500" /> Label Tags
                  </span>
                  <div className="flex flex-wrap gap-1 max-h-[100px] overflow-y-auto p-1.5 bg-white rounded border border-slate-150">
                    {LABELS.map((lbl) => {
                      const isChecked = labels.includes(lbl);
                      return (
                        <button
                          type="button"
                          key={lbl}
                          onClick={() => toggleLabel(lbl)}
                          className={`px-1.5 py-0.5 rounded-2xs text-[8px] font-bold uppercase transition-all select-none border ${
                            isChecked
                              ? 'bg-indigo-600 border-indigo-700 text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {lbl}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Team Collaborators selections */}
                <div>
                  <span className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
                    <Users className="h-3 w-3 text-blue-500" /> Collaborators
                  </span>
                  <div className="flex flex-wrap gap-1 max-h-[100px] overflow-y-auto p-1.5 bg-white rounded border border-slate-150">
                    {AVAILABLE_OWNERS.map((cur) => {
                      const isColl = collaborators.includes(cur);
                      return (
                        <button
                          type="button"
                          key={cur}
                          onClick={() => toggleCollaborator(cur)}
                          className={`px-1.5 py-0.5 rounded-2xs text-[8px] font-bold uppercase transition-all select-none border ${
                            isColl
                              ? 'bg-indigo-100 border-indigo-250 text-indigo-700'
                              : 'bg-slate-50 border-slate-200 text-slate-650 hover:bg-slate-100'
                          }`}
                        >
                          {cur.split(' ')[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Subtasks Checklist Editor */}
              <div className="border border-slate-200 rounded p-3 bg-white">
                <span className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-505 mb-2 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <Check className="h-3.5 w-3.5 text-indigo-600" /> Work Checklist / Subtask Milestones
                </span>

                {/* Checklist Log List */}
                <div className="space-y-1.5 max-h-[130px] overflow-y-auto pr-0.5 mb-2">
                  {checklist.length > 0 ? (
                    checklist.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 p-1.5 rounded border border-slate-150 bg-slate-50/50 hover:bg-slate-50"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => toggleChecklistItem(item.id)}
                            className="h-3.5 w-3.5 text-indigo-600 rounded-sm border-slate-300 focus:ring-0 cursor-pointer"
                          />
                          <span className={`text-[11px] truncate select-none ${
                            item.completed ? 'line-through text-slate-400 font-medium' : 'text-slate-800 font-bold'
                          }`}>
                            {item.text}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteChecklistItem(item.id)}
                          className="text-slate-450 hover:text-rose-600 cursor-pointer p-0.5 rounded transition-all"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-2xs text-slate-400 font-bold uppercase tracking-widest bg-slate-50/40 rounded border border-dashed border-slate-150 select-none">
                      No checklist tasks declared
                    </div>
                  )}
                </div>

                {/* Checklist Add Field */}
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Enter micro-milestone parameter..."
                    value={newCheckItemText}
                    onChange={(e) => setNewCheckItemText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addChecklistItem();
                      }
                    }}
                    className="flex-1 text-[11px] rounded border border-slate-300 px-2 py-1 focus:border-indigo-505 focus:ring-0 outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={addChecklistItem}
                    className="px-2.5 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded text-3xs font-extrabold uppercase hover:bg-indigo-100 transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="h-3 w-3" /> Add item
                  </button>
                </div>
              </div>

              {/* Links and Attachments Manager */}
              <div className="border border-slate-200 rounded p-3 bg-white">
                <span className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-505 mb-2 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <LinkIcon className="h-3.5 w-3.5 text-blue-500" /> Reference Links & Attachments
                </span>

                {/* Added Links Lists */}
                <div className="space-y-1.5 max-h-[105px] overflow-y-auto pr-0.5 mb-2">
                  {links.length > 0 ? (
                    links.map((lnk) => (
                      <div
                        key={lnk.id}
                        className="flex items-center justify-between gap-1.5 p-1 rounded border border-slate-100 bg-slate-50"
                      >
                        <a
                          href={lnk.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-bold text-indigo-650 hover:underline flex items-center gap-1 truncate"
                        >
                          <LinkIcon className="h-2.5 w-2.5 text-indigo-400" />
                          {lnk.label}
                        </a>
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] font-mono text-slate-400 bg-white border border-slate-150 rounded px-1 max-w-[120px] truncate select-none">
                            {lnk.url}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteLinkItem(lnk.id)}
                            className="text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-2.5 text-2xs text-slate-400 uppercase tracking-widest select-none">
                      No document links attached
                    </div>
                  )}
                </div>

                {/* Add Link forms */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    placeholder="Document Label (e.g. Slide Deck)"
                    value={newLinkLabel}
                    onChange={(e) => setNewLinkLabel(e.target.value)}
                    className="text-[10px] rounded border border-slate-250 px-2 py-1 shadow-4xs outline-hidden"
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="URL (e.g. https://...)"
                      value={newLinkUrl}
                      onChange={(e) => setNewLinkUrl(e.target.value)}
                      className="flex-1 text-[10px] rounded border border-slate-250 px-2 py-1 shadow-4xs outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={addLinkItem}
                      className="px-2.5 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded text-3xs font-extrabold uppercase hover:bg-indigo-100 cursor-pointer shrink-0"
                    >
                      Attach
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column (Control tower and dates/history) - span 5 */}
            <div className="lg:col-span-5 flex flex-col gap-4 border-l lg:border-l border-slate-200 pl-0 lg:pl-5">
              
              {/* Form submit wrapper */}
              <form onSubmit={handleFormSubmit} className="space-y-4">
                
                {/* Status Column */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                    Status Lane & Stage
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Status)}
                    className="mt-1 w-full text-xs font-bold rounded border border-slate-305 bg-white py-1.5 px-2.5 text-indigo-800 shadow-3xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="Backlog">Backlog</option>
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="For Review">For Review</option>
                    <option value="Done">Done</option>
                  </select>
                </div>

                {/* Priority Column */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                    Priority Tier
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="mt-1 w-full text-xs font-bold rounded border border-slate-305 bg-white py-1.5 px-2.5 text-slate-800 shadow-3xs focus:border-indigo-550 focus:ring-1 focus:ring-indigo-550"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>

                {/* Owner Block */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-505">
                    Lead Assigned Owner
                  </label>
                  <select
                    value={isCustomOwner ? '__custom__' : owner}
                    onChange={(e) => handleOwnerChange(e.target.value)}
                    className="mt-1 w-full text-xs font-bold rounded border border-slate-305 bg-white py-1.5 px-2.5 text-slate-800 shadow-3xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">Unassigned (Open list)</option>
                    {AVAILABLE_OWNERS.map((cur) => (
                      <option key={cur} value={cur}>
                        {cur}
                      </option>
                    ))}
                    <option value="__custom__">+ Register Custom Assignee...</option>
                  </select>

                  {isCustomOwner && (
                    <input
                      type="text"
                      placeholder="Type custom owner name..."
                      value={customOwnerName}
                      onChange={(e) => setCustomOwnerName(e.target.value)}
                      className="mt-1.5 w-full text-2xs font-semibold rounded border border-slate-300 bg-slate-50 py-1 px-2 text-slate-900 shadow-4xs outline-hidden"
                    />
                  )}
                </div>

                {/* Project Chip selection */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                    Initiative / Project File
                  </label>
                  <select
                    value={project}
                    onChange={(e) => setProject(e.target.value)}
                    className="mt-1 w-full text-xs font-bold rounded border border-slate-305 bg-white py-1.5 px-2.5 text-slate-800 shadow-3xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  >
                    {PROJECTS.map((proj) => (
                      <option key={proj} value={proj}>
                        {proj}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Dates & Effort Block */}
                <div className="grid grid-cols-2 gap-2 border border-slate-200/60 bg-slate-50/50 p-2.5 rounded">
                  <div>
                    <label className="text-[9px] font-extrabold uppercase tracking-widest text-slate-505 block mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full text-2xs rounded border border-slate-300 bg-white px-2 py-1 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-extrabold uppercase tracking-widest text-slate-505 block mb-1">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full text-2xs rounded border border-slate-300 bg-white px-2 py-1 text-slate-800"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[9px] font-extrabold uppercase tracking-widest text-slate-505 block mb-1">
                      Estimated Effort (Hours)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={estimatedEffort}
                      onChange={(e) => setEstimatedEffort(Number(e.target.value) || 0)}
                      className="w-full text-2xs rounded border border-slate-300 bg-white px-2 py-1 text-slate-850 font-mono font-bold"
                    />
                  </div>
                </div>

                {/* Save and Controls buttons block */}
                <div className="flex flex-col gap-2 pt-2">
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-1.5 rounded bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700 active:bg-indigo-850 transition-all cursor-pointer shadow-3xs"
                  >
                    <Check className="h-4 w-4" />
                    {isEditMode ? 'Commit Tracked Scope' : 'Draft New Scope Item'}
                  </button>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex-1 text-center rounded border border-slate-305 bg-white px-3 py-1.5 text-2xs font-bold text-slate-650 hover:bg-slate-50 cursor-pointer"
                    >
                      Close Window
                    </button>
                    
                    {/* Delete Trigger section */}
                    {isEditMode && onDelete && (
                      <div className="flex-1">
                        {!isConfirmingDelete ? (
                          <button
                            type="button"
                            onClick={() => setIsConfirmingDelete(true)}
                            className="w-full flex items-center justify-center gap-1 rounded border border-rose-200 bg-rose-50 px-3 py-1.5 text-2xs font-bold text-rose-700 hover:bg-rose-100/60 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete Room
                          </button>
                        ) : (
                          <div className="fixed inset-x-0 bottom-4 mx-auto z-100 max-w-sm rounded bg-rose-600 text-white p-3 shadow-xl flex flex-col gap-2 animate-bounce">
                            <span className="text-2xs font-black uppercase tracking-wider">CRITICAL ACTIONS: PROCEEDING REMOVES WORKLOG FOREVER?</span>
                            <div className="flex gap-2 justify-end">
                              <button
                                type="button"
                                onClick={handleConfirmDelete}
                                className="px-3 py-1 bg-white text-rose-700 text-3xs font-black uppercase rounded shadow-xs"
                              >
                                CONFIRM DELETE
                              </button>
                              <button
                                type="button"
                                onClick={() => setIsConfirmingDelete(false)}
                                className="px-3 py-1 bg-rose-800 text-white text-3xs font-black uppercase rounded"
                              >
                                ABORT
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

              </form>

              {/* Created / updated dates indices */}
              {isEditMode && task && (
                <div className="text-[9px] text-slate-400 font-mono space-y-1 bg-slate-50 p-2 rounded border border-slate-150">
                  <div className="flex justify-between">
                    <span>CREATED AT:</span>
                    <span className="font-bold text-slate-550">{formatDateTime(task.createdAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>LATEST SYNC:</span>
                    <span className="font-bold text-slate-550">{formatDateTime(task.updatedAt)}</span>
                  </div>
                  {task.completedAt && (
                    <div className="flex justify-between text-emerald-650 font-bold border-t border-emerald-100 pt-1 mt-1">
                      <span>COMPLETED AT:</span>
                      <span>{formatDateTime(task.completedAt)}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Activity history timeline log */}
              {isEditMode && task && task.activityLog && (
                <div className="border border-slate-200 rounded p-3 bg-slate-55/40">
                  <span className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-505 mb-2.5 flex items-center gap-1">
                    <History className="h-3.5 w-3.5 text-indigo-650" /> Audited Scope Timeline
                  </span>

                  <div className="space-y-2 max-h-[120px] overflow-y-auto pr-0.5">
                    {task.activityLog.slice().reverse().map((log) => (
                      <div key={log.id} className="border-l-2 border-slate-250 pl-2 py-0.5 font-mono text-[9px]">
                        <p className="text-slate-700 font-bold leading-tight">{log.action}</p>
                        <span className="text-slate-400 text-[8px]">
                          {new Date(log.createdAt).toLocaleTimeString(undefined, {
                            hour: 'numeric',
                            minute: '2-digit',
                            second: '2-digit'
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Task Detail Thread Discussions column */}
              {isEditMode && (
                <div className="border border-slate-200 rounded p-3 bg-indigo-50/15">
                  <div className="flex items-center gap-1 mb-2">
                    <MessageSquare className="h-3.5 w-3.5 text-indigo-600" />
                    <h3 className="font-sans text-[10px] font-extrabold uppercase tracking-wide text-indigo-805">
                      Collaborator Updates Threads ({task?.comments?.length || 0})
                    </h3>
                  </div>

                  {/* Comments lists */}
                  <div className="space-y-2 max-h-[125px] overflow-y-auto pr-0.5 bg-white/70 p-2 rounded border border-slate-150 mb-2.5">
                    {task?.comments && task.comments.length > 0 ? (
                      task.comments.map((comment) => (
                        <div key={comment.id} className="border-b border-slate-150 pb-1.5 last:border-none last:pb-0">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-bold text-slate-705">
                              {comment.author || 'Anonymous'}
                            </span>
                            <span className="text-slate-400 text-[8px] font-mono">
                              {new Date(comment.createdAt).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-650 bg-white/60 p-1.5 rounded border border-slate-100">
                            {comment.text}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Zero annotations logged
                      </div>
                    )}
                  </div>

                  {/* Add Comments block */}
                  {onAddComment && (
                    <form onSubmit={handleCommentSubmit} className="space-y-1.5 border-t border-slate-150 pt-2">
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          placeholder="Your identity..."
                          value={commentAuthor}
                          onChange={(e) => setCommentAuthor(e.target.value)}
                          className="w-1/3 text-[10px] rounded border border-slate-300 px-2 py-1 outline-hidden"
                        />
                        <div className="relative flex-1">
                          <input
                            type="text"
                            placeholder="Add clear feedback commentary..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            className="w-full text-[10px] rounded border border-slate-300 py-1 pl-2 pr-7 outline-hidden focus:border-indigo-500"
                          />
                          <button
                            type="submit"
                            disabled={!newComment.trim()}
                            className="absolute right-0.5 top-0.5 rounded bg-indigo-650 p-1 text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer"
                          >
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
                </div>
              )}

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
