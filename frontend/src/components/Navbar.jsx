// Navbar.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/ContextProvider";
// ADD THESE IMPORTS:
import { FaStickyNote, FaUserCircle } from 'react-icons/fa';

const Navbar = ({ setQuery }) => {
    const { user, logout } = useAuth();

    return (
        <nav className="bg-gradient-to-r from-gray-800 to-gray-900 p-4 text-white shadow-lg flex justify-between items-center z-40">
            <div className="flex items-center text-xl font-bold">
                <Link to="/" className="flex items-center hover:text-gray-200 transition-colors">
                    <FaStickyNote className="mr-2 text-teal-400" size={24} /> {/* Icon for branding */}
                    NoteApp
                </Link>
            </div>
            <input
                type="text"
                placeholder="Search notes..."
                className="bg-gray-700 text-white placeholder-gray-400 px-4 py-2 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 w-1/3 md:w-1/4"
                onChange={(e) => setQuery(e.target.value)}
            />
            <div className="flex items-center">
                {!user ? (
                    <>
                        <Link to="/login" className="bg-blue-600 px-4 py-2 rounded-lg mr-3 hover:bg-blue-700 transition-colors">
                            Login
                        </Link>
                        <Link to="/signup" className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                            Signup
                        </Link>
                    </>
                ) : (
                    <div className="flex items-center relative group">
                        <FaUserCircle className="text-gray-400 mr-2" size={24} /> {/* User icon */}
                        <span className="font-medium mr-4 cursor-pointer group-hover:text-gray-300 transition-colors">
                            {user.name}
                        </span>
                        {/* Simple Dropdown for Logout */}
                        <div className="absolute right-0 top-full mt-2 w-max bg-gray-700 text-white rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform group-hover:scale-100 scale-95 origin-top-right">
                            <button
                                className="w-full text-left px-4 py-2 rounded-md hover:bg-red-600 flex items-center transition-colors"
                                onClick={logout}
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;