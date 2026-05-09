// Home.jsx
import React, { useEffect, useState, useMemo } from "react";
import Navbar from "../components/Navbar";
import NoteModal from "../components/NoteModal";
import NoteCard from "../components/NoteCard";
import axios from "axios";
import Calendar from "react-calendar";
import 'react-calendar/dist/Calendar.css';
import { toast } from "react-toastify";
import { format, startOfDay, addDays, isToday, isPast, isAfter } from 'date-fns';
// ADD THESE IMPORTS:
import { FaPlusCircle, FaFilter, FaSortAlphaDown, FaSortAlphaUp, FaSortNumericDown, FaSortNumericUp, FaStickyNote, FaCheckCircle, FaClock } from 'react-icons/fa';


const Home = () => {
    const [isModalOpen, setModalOpen] = useState(false);
    const [notes, setNotes] = useState([]);
    const [currentNote, setCurrentNote] = useState(null);
    const [query, setQuery] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date()); // For the main calendar filter
    const [currentPage, setCurrentPage] = useState(1);
    const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'completed', 'incomplete'
    const [sortBy, setSortBy] = useState('dateCreatedDesc'); // 'dateCreatedDesc', 'dateCreatedAsc', 'dueDateAsc', 'dueDateDesc', 'titleAsc', 'titleDesc'
    const notesPerPage = 9;

    useEffect(() => {
        fetchNotes();
    }, []);

    const fetchNotes = async () => {
        try {
            const { data } = await axios.get("http://localhost:5000/api/note", {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                }
            });
            setNotes(data.notes);
        } catch (error) {
            console.error("Error fetching notes:", error);
            toast.error("Failed to fetch notes. Please log in again.");
        }
    };

    const closeModal = () => {
        setModalOpen(false);
        setCurrentNote(null);
        fetchNotes();
    };

    const onEdit = (note) => {
        setCurrentNote(note);
        setModalOpen(true);
    };

    const addNote = async (noteData) => {
        try {
            const response = await axios.post(
                'http://localhost:5000/api/note/add',
                noteData,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                }
            );
            if (response.data.success) {
                toast.success("Note Added Successfully");
                closeModal();
            }
        } catch (error) {
            console.error("Error adding note:", error);
            toast.error("Failed to add note.");
        }
    };

    const editNote = async (id, noteData) => {
        try {
            const response = await axios.put(
                `http://localhost:5000/api/note/${id}`,
                noteData,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                }
            );
            if (response.data.success) {
                closeModal();
                toast.success("Note Updated Successfully");
            }
        } catch (error) {
            console.error("Error editing note:", error);
            toast.error("Failed to update note.");
        }
    };

    const deleteNote = async (id) => {
        try {
            const response = await axios.delete(
                `http://localhost:5000/api/note/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    }
                }
            );
            if (response.data.success) {
                toast.success("Note Deleted");
                fetchNotes();
            }
        } catch (error) {
            console.error("Error deleting note:", error);
            toast.error("Failed to delete note.");
        }
    };

    const toggleComplete = async (id, completedStatus) => {
        try {
            const noteToUpdate = notes.find(note => note._id === id);
            if (!noteToUpdate) return;

            const response = await axios.put(
                `http://localhost:5000/api/note/${id}`,
                { ...noteToUpdate, completed: completedStatus },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                }
            );
            if (response.data.success) {
                toast.success(completedStatus ? "Note Marked Complete!" : "Note Marked Incomplete!");
                fetchNotes();
            }
        } catch (error) {
            console.error("Error toggling completion status:", error);
            toast.error("Failed to update completion status.");
        }
    };

    // Memoized filtering and sorting logic
    const processedNotes = useMemo(() => {
        const dateKey = format(selectedDate, 'yyyy-MM-dd');

        let tempNotes = notes.filter(note =>
            note.date === dateKey &&
            (note.title.toLowerCase().includes(query.toLowerCase()) ||
             note.description.toLowerCase().includes(query.toLowerCase()))
        );

        // Apply completion status filter
        if (filterStatus === 'completed') {
            tempNotes = tempNotes.filter(note => note.completed);
        } else if (filterStatus === 'incomplete') {
            tempNotes = tempNotes.filter(note => !note.completed);
        }

        // Apply sorting
        tempNotes.sort((a, b) => {
            if (sortBy === 'dateCreatedAsc') {
                return new Date(a.date) - new Date(b.date);
            } else if (sortBy === 'dateCreatedDesc') {
                return new Date(b.date) - new Date(a.date);
            } else if (sortBy === 'dueDateAsc') {
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1; // Null due dates go to the end
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            } else if (sortBy === 'dueDateDesc') {
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1; // Null due dates go to the end
                if (!b.dueDate) return -1;
                return new Date(b.dueDate) - new Date(a.dueDate);
            } else if (sortBy === 'titleAsc') {
                return a.title.localeCompare(b.title);
            } else if (sortBy === 'titleDesc') {
                return b.title.localeCompare(a.title);
            }
            return 0;
        });

        return tempNotes;
    }, [notes, query, selectedDate, filterStatus, sortBy]);

    // Pagination Logic
    const indexOfLastNote = currentPage * notesPerPage;
    const indexOfFirstNote = indexOfLastNote - notesPerPage;
    const currentNotes = processedNotes.slice(indexOfFirstNote, indexOfLastNote);
    const totalPages = Math.ceil(processedNotes.length / notesPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    // Function to add custom classes to calendar tiles based on notes
    const getTileClassName = ({ date, view }) => {
        if (view === 'month') {
            const formattedDate = format(date, 'yyyy-MM-dd');
            const hasNotes = notes.some(note => note.date === formattedDate);
            const today = startOfDay(new Date());

            const notesDueOnThisDate = notes.filter(note => note.dueDate === formattedDate);
            const notesOverdue = notesDueOnThisDate.some(note => isPast(new Date(note.dueDate)) && !isToday(new Date(note.dueDate)) && !note.completed);
            const notesDueTodayOrSoon = notesDueOnThisDate.some(note =>
                !note.completed &&
                (isToday(new Date(note.dueDate)) || isAfter(new Date(note.dueDate), today) && (new Date(note.dueDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24) <= 3)
            );

            let classes = '';
            if (hasNotes) {
                classes += 'has-notes ';
            }
            if (isToday(date)) {
                classes += 'today ';
            }
            if (notesOverdue) {
                classes += 'overdue-notes ';
            } else if (notesDueTodayOrSoon) {
                classes += 'due-soon-notes ';
            }
            return classes.trim();
        }
        return null;
    };


    return (
        <div className="bg-gray-100 min-h-screen pb-10">
            <Navbar setQuery={setQuery} />

            <div className="container mx-auto p-6">
                <h1 className="text-3xl font-extrabold text-gray-800 mb-8 text-center">Your Personal Note Dashboard</h1>

                {/* Dashboard Overview Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium opacity-80">Total Notes</p>
                            <p className="text-3xl font-bold">{notes.length}</p>
                        </div>
                        <FaStickyNote size={40} className="opacity-70" />
                    </div>
                    <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium opacity-80">Completed</p>
                            <p className="text-3xl font-bold">{notes.filter(n => n.completed).length}</p>
                        </div>
                        <FaCheckCircle size={40} className="opacity-70" />
                    </div>
                    <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white p-6 rounded-lg shadow-lg flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium opacity-80">Pending</p>
                            <p className="text-3xl font-bold">{notes.filter(n => !n.completed).length}</p>
                        </div>
                        <FaClock size={40} className="opacity-70" />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Calendar and Filters Column */}
                    <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md h-fit sticky top-4">
                        <h2 className="text-xl font-semibold text-gray-700 mb-4">Select a Date</h2>
                        <div className="mx-auto">
                            <Calendar
                                onChange={setSelectedDate}
                                value={selectedDate}
                                tileClassName={getTileClassName}
                            />
                        </div>

                        <div className="mt-8">
                            <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center"><FaFilter className="mr-2 text-blue-500" />Filter Notes</h3>
                            <div className="flex flex-col space-y-3">
                                <label className="inline-flex items-center">
                                    <input
                                        type="radio"
                                        className="form-radio text-blue-600"
                                        name="filterStatus"
                                        value="all"
                                        checked={filterStatus === 'all'}
                                        onChange={() => setFilterStatus('all')}
                                    />
                                    <span className="ml-2 text-gray-700">All Notes</span>
                                </label>
                                <label className="inline-flex items-center">
                                    <input
                                        type="radio"
                                        className="form-radio text-green-600"
                                        name="filterStatus"
                                        value="completed"
                                        checked={filterStatus === 'completed'}
                                        onChange={() => setFilterStatus('completed')}
                                    />
                                    <span className="ml-2 text-gray-700">Completed</span>
                                </label>
                                <label className="inline-flex items-center">
                                    <input
                                        type="radio"
                                        className="form-radio text-red-600"
                                        name="filterStatus"
                                        value="incomplete"
                                        checked={filterStatus === 'incomplete'}
                                        onChange={() => setFilterStatus('incomplete')}
                                    />
                                    <span className="ml-2 text-gray-700">Pending</span>
                                </label>
                            </div>
                        </div>

                        <div className="mt-6">
                            <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center"><FaSortAlphaDown className="mr-2 text-purple-500" />Sort By</h3>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm"
                            >
                                <option value="dateCreatedDesc">Created Date (Newest First)</option>
                                <option value="dateCreatedAsc">Created Date (Oldest First)</option>
                                <option value="dueDateAsc">Due Date (Soonest First)</option>
                                <option value="dueDateDesc">Due Date (Latest First)</option>
                                <option value="titleAsc">Title (A-Z)</option>
                                <option value="titleDesc">Title (Z-A)</option>
                            </select>
                        </div>
                    </div>

                    {/* Notes Display Column */}
                    <div className="lg:col-span-3">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-800">Notes for {format(selectedDate, 'MMM dd,yyyy')}</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {currentNotes.length > 0 ? (
                                currentNotes.map(note => (
                                    <NoteCard
                                        key={note._id}
                                        note={note}
                                        onEdit={onEdit}
                                        deleteNote={deleteNote}
                                        toggleComplete={toggleComplete}
                                    />
                                ))
                            ) : (
                                <div className="col-span-full bg-white p-8 rounded-lg shadow-md text-center text-gray-600">
                                    <p className="text-lg mb-2">No notes found for this date with current filters.</p>
                                    <p className="text-sm">Try adding a new note, or select a different date/filter.</p>
                                </div>
                            )}
                        </div>

                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                            <div className="flex justify-center mt-8 mb-4">
                                {[...Array(totalPages).keys()].map(number => (
                                    <button
                                        key={number + 1}
                                        onClick={() => paginate(number + 1)}
                                        className={`px-4 py-2 mx-1 rounded-lg font-medium transition-colors duration-200
                                            ${currentPage === number + 1 ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}
                                        `}
                                    >
                                        {number + 1}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <button
                onClick={() => setModalOpen(true)}
                className="fixed right-8 bottom-8 bg-blue-600 text-white
                text-3xl font-bold p-4 rounded-full flex items-center justify-center shadow-xl hover:bg-blue-700 transition-colors duration-300 transform hover:scale-110 z-50"
                title="Add New Note"
            >
                <FaPlusCircle />
            </button>

            {isModalOpen && (
                <NoteModal
                    closeModal={closeModal}
                    addNote={addNote}
                    currentNote={currentNote}
                    editNote={editNote}
                />
            )}
        </div>
    );
};

export default Home;