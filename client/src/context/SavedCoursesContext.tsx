import React, { createContext, useContext, useEffect, useState } from 'react';

interface SavedCoursesContextValue {
  savedIds: number[];
  toggleSaved: (courseId: number) => void;
  isSaved: (courseId: number) => boolean;
}

const SavedCoursesContext = createContext<SavedCoursesContextValue | null>(null);

export const SavedCoursesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [savedIds, setSavedIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('naita_saved_courses');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('naita_saved_courses', JSON.stringify(savedIds));
    } catch {
      // ignore storage errors
    }
  }, [savedIds]);

  const toggleSaved = (courseId: number) => {
    setSavedIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  const isSaved = (courseId: number) => savedIds.includes(courseId);

  return (
    <SavedCoursesContext.Provider value={{ savedIds, toggleSaved, isSaved }}>
      {children}
    </SavedCoursesContext.Provider>
  );
};

export function useSavedCourses() {
  const ctx = useContext(SavedCoursesContext);
  if (!ctx) throw new Error('useSavedCourses must be used inside SavedCoursesProvider');
  return ctx;
}
