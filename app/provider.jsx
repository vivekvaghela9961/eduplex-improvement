"use client"
import { SelectedChapterIndexContext } from '@/context/SelectedChapterIndexContext';
import { UserDetailContext } from '@/context/UserDetailContext';
import { useUser } from '@clerk/nextjs'
import axios from 'axios'
import React, { createContext, useContext, useEffect, useState } from 'react'

export const ThemeContext = createContext({ dark: false, toggleDark: () => {} });
export const useTheme = () => useContext(ThemeContext);

function Provider({ children }) {
    const { user } = useUser();
    const [userDetail, setUserDetail] = useState();
    const [selectedChapterIndex, setSelectedChapterIndex] = useState(0);
    const [dark, setDark] = useState(false);

    // Persist theme — default to dark mode
    useEffect(() => {
        const saved = localStorage.getItem('eduplex-theme');
        // Default to dark mode if no preference saved
        if (saved !== 'light') {
            setDark(true);
            document.documentElement.classList.add('dark');
            if (!saved) localStorage.setItem('eduplex-theme', 'dark');
        }
    }, []);

    const toggleDark = () => {
        setDark(prev => {
            const next = !prev;
            if (next) {
                document.documentElement.classList.add('dark');
                localStorage.setItem('eduplex-theme', 'dark');
            } else {
                document.documentElement.classList.remove('dark');
                localStorage.setItem('eduplex-theme', 'light');
            }
            return next;
        });
    };

    useEffect(() => {
        user && CreateNewUser();
    }, [user])

    const CreateNewUser = async () => {
        const result = await axios.post('/api/user', {
            name: user?.fullName,
            email: user?.primaryEmailAddress?.emailAddress
        });
        setUserDetail(result.data);
    }

    return (
        <ThemeContext.Provider value={{ dark, toggleDark }}>
            <UserDetailContext.Provider value={{ userDetail, setUserDetail }}>
                <SelectedChapterIndexContext.Provider value={{ selectedChapterIndex, setSelectedChapterIndex }}>
                    <div>{children}</div>
                </SelectedChapterIndexContext.Provider>
            </UserDetailContext.Provider>
        </ThemeContext.Provider>
    )
}

export default Provider