// NoteCard.jsx
import React from "react";
// ADD THESE IMPORTS:
import { FaEdit, FaTrash, FaCheckCircle, FaRegCircle, FaCalendarAlt, FaClock } from 'react-icons/fa';
import { format } from 'date-fns';

const NoteCard = ({ note, onEdit, deleteNote, toggleComplete }) => {
    const isOverdue = note.dueDate && new Date(note.dueDate) < new Date() && !note.completed;
    const isDueSoon = note.dueDate && !note.completed &&
        ((new Date(note.dueDate).getTime() - new Date().setHours(0,0,0,0)) / (1000 * 60 * 60 * 24)) <= 3 &&
        new Date(note.dueDate) >= new Date().setHours(0,0,0,0);

    const shortDescription = note.description.length > 120 ? note.description.substring(0, 120) + "..." : note.description;

    return (
        <div className={`bg-white p-5 rounded-xl shadow-md hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between border-l-4
            ${note.completed ? 'border-green-500 opacity-70' : ''}
            ${isOverdue ? 'border-red-500 animate-pulse-once' : ''}
            ${isDueSoon ? 'border-yellow-500' : ''}
            ${!note.completed && !isOverdue && !isDueSoon ? 'border-blue-300' : ''}
        `}>
            <div>
                <h2 className={`text-xl font-semibold mb-2 ${note.completed ? 'text-gray-500 line-through' : 'text-gray-800'}`}>
                    {note.title}
                </h2>
                <p className={`text-gray-600 text-sm mb-3 ${note.completed ? 'text-gray-400' : ''}`}>
                    {shortDescription}
                </p>
            </div>

            <div className="text-gray-500 text-xs mt-auto">
                <div className="flex items-center mb-1">
                    <FaCalendarAlt className="mr-2 text-blue-400" />
                    <span>Created: {format(new Date(note.date), 'MMM dd,yyyy')}</span>
                </div>
                {note.dueDate && (
                    <div className={`flex items-center mt-1 ${isOverdue ? 'text-red-600 font-semibold' : isDueSoon ? 'text-yellow-600 font-semibold' : 'text-gray-500'}`}>
                        <FaClock className="mr-2" />
                        <span>Due: {format(new Date(note.dueDate), 'MMM dd,yyyy')}</span>
                        {isOverdue && <span className="ml-2 text-red-500 text-xs">(Overdue)</span>}
                        {isDueSoon && <span className="ml-2 text-yellow-500 text-xs">(Due Soon)</span>}
                    </div>
                )}
            </div>

            <div className="flex justify-end items-center mt-4 border-t border-gray-200 pt-3">
                <button
                    className={`mr-3 ${note.completed ? 'text-green-500' : 'text-gray-400 hover:text-green-500'} transition-colors`}
                    onClick={() => toggleComplete(note._id, !note.completed)}
                    title={note.completed ? "Mark as Incomplete" : "Mark as Completed"}
                >
                    {note.completed ? <FaCheckCircle size={22} /> : <FaRegCircle size={22} />}
                </button>
                <button className="text-blue-500 hover:text-blue-600 mr-2 transition-colors" onClick={() => onEdit(note)}>
                    <FaEdit size={20} />
                </button>
                <button className="text-red-500 hover:text-red-600 transition-colors" onClick={() => deleteNote(note._id)}>
                    <FaTrash size={20} />
                </button>
            </div>
        </div>
    );
};

export default NoteCard;