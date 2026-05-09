import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const authContext = createContext();

const ContextProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    const login = (user) => {
        setUser(user);
    };

    const logout = () => {
        localStorage.removeItem("token"); // Clear token
        setUser(null); // Clear user data
        window.location.href = "/"; // Redirect to the home page
    };

    useEffect(() => {
        const verifyUser = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/auth/verify`, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                });
                if (res.data.success) {
                    setUser(res.data.user); // Set user on successful verification
                } else {
                    setUser(null); // Reset user on failure
                }
            } catch (error) {
                console.log(error);
                setUser(null); // Reset user on error
            }
        };
        verifyUser();
    }, []);

    return (
        <authContext.Provider value={{ user, login, logout }}>
            {children}
        </authContext.Provider>
    );
};

export const useAuth = () => useContext(authContext);
export default ContextProvider;