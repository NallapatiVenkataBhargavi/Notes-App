// NoteModal.jsx
import React, { useState, useEffect, useRef } from "react";
import Calendar from "react-calendar";
import 'react-calendar/dist/Calendar.css';
import { format, parseISO } from 'date-fns';

const NoteModal = ({ closeModal, addNote, currentNote, editNote }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date()); // State for the 'created date' Date object
  const [showCreatedDateCalendar, setShowCreatedDateCalendar] = useState(false); // To toggle created date calendar visibility

  const [selectedDueDate, setSelectedDueDate] = useState(null); // State for the 'due date' Date object
  const [showDueDateCalendar, setShowDueDateCalendar] = useState(false); // To toggle due date calendar visibility

  const createdDateInputRef = useRef(null); // Ref for the created date input field
  const dueDateInputRef = useRef(null); // Ref for the due date input field
  const modalContentRef = useRef(null); // Ref for the modal's scrollable content area

  useEffect(() => {
    if (currentNote) {
      setTitle(currentNote.title);
      setDescription(currentNote.description);
      setSelectedDate(new Date(currentNote.date)); // Initialize created date from existing note
      setSelectedDueDate(currentNote.dueDate ? parseISO(currentNote.dueDate) : null); // Initialize due date from existing note
    } else {
      setTitle("");
      setDescription("");
      setSelectedDate(new Date()); // Default to current date for new note
      setSelectedDueDate(null); // No due date for new note by default
    }
  }, [currentNote]);

  // Handle clicks outside the calendars to close them
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if click is outside created date input and calendar
      if (createdDateInputRef.current && !createdDateInputRef.current.contains(event.target) &&
          !event.target.closest('.react-calendar')) {
        setShowCreatedDateCalendar(false);
      }
      // Check if click is outside due date input and calendar
      if (dueDateInputRef.current && !dueDateInputRef.current.contains(event.target) &&
          !event.target.closest('.react-calendar')) {
        setShowDueDateCalendar(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const noteData = {
      title,
      description,
      date: format(selectedDate, 'yyyy-MM-dd'), // Format created date for backend
      dueDate: selectedDueDate ? format(selectedDueDate, 'yyyy-MM-dd') : null, // Format due date for backend, or null
      completed: currentNote ? currentNote.completed : false, // Preserve completion status or default
    };

    if (currentNote) {
      editNote(currentNote._id, noteData);
    } else {
      addNote(noteData);
    }
  };

  const handleCreatedDateChange = (date) => {
    setSelectedDate(date);
    setShowCreatedDateCalendar(false); // Hide calendar after selection
  };

  const handleDueDateChange = (date) => {
    setSelectedDueDate(date);
    setShowDueDateCalendar(false); // Hide calendar after selection
  };

  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex justify-center items-center z-50 p-4"> {/* Added p-4 for padding on small screens */}
      <div ref={modalContentRef} className="bg-white p-6 rounded-md shadow-lg w-full max-w-md max-h-full overflow-y-auto relative"> {/* Added max-h-full and overflow-y-auto */}
        <h2 className="text-xl font-semibold mb-4">{currentNote ? "Edit Note" : "Add New Note"}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-gray-700 text-sm font-bold mb-2">Title</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note Title"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              required
            />
          </div>
          <div>
            <label htmlFor="description" className="block text-gray-700 text-sm font-bold mb-2">Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Note Description"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              rows="3"
              required
            />
          </div>
          {/* Compact Created Date Input */}
          <div className="relative">
            <label className="block text-gray-700 text-sm font-bold mb-2">Created Date</label>
            <input
              type="text"
              ref={createdDateInputRef}
              value={selectedDate ? format(selectedDate, 'MMM dd,yyyy') : ''}
              readOnly // Make it read-only
              onClick={() => setShowCreatedDateCalendar(!showCreatedDateCalendar)} // Toggle calendar on click
              placeholder="Select Created Date"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline cursor-pointer"
              required
            />
            {showCreatedDateCalendar && (
              <div className="absolute top-full left-0 mt-2 z-20 bg-white rounded border shadow-lg"> {/* Increased z-index */}
                <Calendar
                  onChange={handleCreatedDateChange}
                  value={selectedDate}
                />
              </div>
            )}
          </div>
          {/* Compact Due Date Input */}
          <div className="relative">
            <label className="block text-gray-700 text-sm font-bold mb-2">Due Date (Optional)</label>
            <input
              type="text"
              ref={dueDateInputRef}
              value={selectedDueDate ? format(selectedDueDate, 'MMM dd,yyyy') : ''}
              readOnly
              onClick={() => setShowDueDateCalendar(!showDueDateCalendar)}
              placeholder="Select a Due Date"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline cursor-pointer"
            />
            {showDueDateCalendar && (
              <div className="absolute top-full left-0 mt-2 z-20 bg-white rounded border shadow-lg"> {/* Increased z-index */}
                <Calendar
                  onChange={handleDueDateChange}
                  value={selectedDueDate}
                  minDate={new Date()} // Optional: Prevent selecting past due dates
                />
                 <button
                    type="button"
                    onClick={() => { setSelectedDueDate(null); setShowDueDateCalendar(false); }}
                    className="w-full text-center py-2 text-sm text-red-600 hover:bg-gray-100 rounded-b"
                >
                    Clear Due Date
                </button>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button type="button" className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline mr-2" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">
              {currentNote ? "Update Note" : "Add Note"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NoteModal;