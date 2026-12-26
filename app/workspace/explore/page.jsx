"use client"
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useUser } from '@clerk/nextjs';
import axios from 'axios';
import { Compass, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import CourseCard from '../_components/CourseCard';

const DEBOUNCE_MS = 300;

function extractCategories(courses) {
    const seen = new Map();
    for (const course of courses) {
        const raw = course?.category || course?.courseJson?.course?.category || '';
        if (typeof raw !== 'string') continue;
        for (const part of raw.split(',')) {
            const trimmed = part.trim();
            if (!trimmed) continue;
            const key = trimmed.toLowerCase();
            if (!seen.has(key)) {
                seen.set(key, trimmed);
            }
        }
    }
    return ['All', ...Array.from(seen.values()).sort((a, b) => a.localeCompare(b))];
}

function ExploreCourses() {
    const [courseList, setCourseList] = useState([]);
    const [categories, setCategories] = useState(['All']);
    const hasLoadedCategoriesRef = useRef(false);
    const [searchInput, setSearchInput] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedLevel, setSelectedLevel] = useState('all');
    const [loading, setLoading] = useState(true);
    const { user } = useUser();

    // Debounce search input before hitting the API
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchInput.trim());
        }, DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const fetchCourses = useCallback(async (signal) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ courseId: '0' });
            if (debouncedSearch) params.set('search', debouncedSearch);
            if (selectedCategory && selectedCategory !== 'All') {
                params.set('category', selectedCategory);
            }
            if (selectedLevel && selectedLevel !== 'all') {
                params.set('level', selectedLevel);
            }

            const result = await axios.get(`/api/courses?${params.toString()}`, {
                signal,
            });
            const rows = Array.isArray(result.data) ? result.data : [];
            setCourseList(rows);

            // Capture available categories once from the unfiltered initial load
            if (
                !hasLoadedCategoriesRef.current &&
                !debouncedSearch &&
                selectedCategory === 'All' &&
                selectedLevel === 'all'
            ) {
                setCategories(extractCategories(rows));
                hasLoadedCategoriesRef.current = true;
            }
        } catch (err) {
            if (axios.isCancel(err) || err?.name === 'CanceledError') return;
            toast.error('Failed to load courses. Please try again.');
            setCourseList([]);
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, [debouncedSearch, selectedCategory, selectedLevel]);

    useEffect(() => {
        if (!user) return;
        const controller = new AbortController();
        fetchCourses(controller.signal);
        return () => controller.abort();
    }, [user, fetchCourses]);

    const hasActiveFilters =
        Boolean(debouncedSearch) ||
        selectedCategory !== 'All' ||
        selectedLevel !== 'all';

    const resetFilters = () => {
        setSearchInput('');
        setDebouncedSearch('');
        setSelectedCategory('All');
        setSelectedLevel('all');
    };

    return (
        <div>
            {/* Header */}
            <div className='mb-6'>
                <div className='flex items-center gap-2 mb-1'>
                    <Compass className='h-6 w-6 text-primary' />
                    <h1 className='text-2xl font-bold text-foreground'>Explore Courses</h1>
                </div>
                <p className='text-sm text-muted-foreground'>
                    Discover AI-generated courses across all topics
                </p>
            </div>

            {/* Search + Difficulty controls */}
            <div className='flex flex-col sm:flex-row gap-3 mb-4'>
                <div className='relative flex-1 max-w-md'>
                    <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
                    <Input
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder='Search by course name or description…'
                        className='pl-10 pr-9 rounded-xl border-border/60 bg-secondary/40
                            placeholder:text-muted-foreground/50
                            focus:border-primary/40 focus:ring-primary/20 transition-all duration-200'
                    />
                    {searchInput && (
                        <button
                            type='button'
                            onClick={() => setSearchInput('')}
                            aria-label='Clear search'
                            className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors'
                        >
                            <X className='h-4 w-4' />
                        </button>
                    )}
                </div>

                <div className='flex items-center gap-2'>
                    <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                        <SelectTrigger className='w-full sm:w-44 rounded-xl border-border/60 bg-secondary/40 focus:border-primary/40'>
                            <SlidersHorizontal className='h-4 w-4 mr-2 text-muted-foreground' />
                            <SelectValue placeholder='Difficulty' />
                        </SelectTrigger>
                        <SelectContent className='rounded-xl border-border/60 bg-popover'>
                            <SelectItem value='all'>All Levels</SelectItem>
                            <SelectItem value='beginner'>Beginner</SelectItem>
                            <SelectItem value='intermediate'>Intermediate</SelectItem>
                            <SelectItem value='advanced'>Advanced</SelectItem>
                        </SelectContent>
                    </Select>

                    {hasActiveFilters && (
                        <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            onClick={resetFilters}
                            className='rounded-xl text-muted-foreground hover:text-foreground flex-shrink-0'
                        >
                            <RotateCcw className='h-3.5 w-3.5 mr-1.5' />
                            Reset
                        </Button>
                    )}
                </div>
            </div>

            {/* Category filter chips */}
            {categories.length > 1 && (
                <div className='flex flex-wrap gap-2 mb-6'>
                    {categories.map((category) => {
                        const active = selectedCategory === category;
                        return (
                            <button
                                key={category}
                                type='button'
                                onClick={() => setSelectedCategory(category)}
                                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 border ${
                                    active
                                        ? 'gradient-primary text-white border-transparent shadow-sm shadow-pink-500/25'
                                        : 'bg-secondary/40 text-muted-foreground border-border/60 hover:text-foreground hover:border-primary/40 hover:bg-secondary'
                                }`}
                            >
                                {category}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Stats row */}
            {!loading && (
                <div className='mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground'>
                    <span>
                        {courseList.length} course{courseList.length !== 1 ? 's' : ''} found
                        {debouncedSearch && ` for "${debouncedSearch}"`}
                    </span>
                    {selectedCategory !== 'All' && (
                        <span className='rounded-full border border-border/60 bg-secondary/50 px-2 py-0.5 text-[11px] font-medium text-foreground'>
                            {selectedCategory}
                        </span>
                    )}
                    {selectedLevel !== 'all' && (
                        <span className='rounded-full border border-border/60 bg-secondary/50 px-2 py-0.5 text-[11px] font-medium text-foreground capitalize'>
                            {selectedLevel}
                        </span>
                    )}
                </div>
            )}

            {/* Grid */}
            <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'>
                {loading
                    ? [0, 1, 2, 3, 4, 5].map((item) => (
                        <div key={item} className='rounded-2xl border border-border/60 overflow-hidden'>
                            <Skeleton className='h-44 w-full' />
                            <div className='p-4 space-y-3'>
                                <Skeleton className='h-4 w-3/4' />
                                <Skeleton className='h-3 w-full' />
                                <Skeleton className='h-3 w-2/3' />
                                <Skeleton className='h-8 w-24' />
                            </div>
                        </div>
                    ))
                    : courseList.map((course, index) => (
                        <CourseCard course={course} key={course?.cid || index} />
                    ))
                }
            </div>

            {/* Clean empty state */}
            {!loading && courseList.length === 0 && (
                <div className='flex flex-col items-center justify-center rounded-3xl border border-dashed border-border/70 bg-secondary/20 px-6 py-20 text-center'>
                    <div className='mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/60 border border-border/60'>
                        <Compass className='h-7 w-7 text-muted-foreground/60' />
                    </div>
                    <h3 className='text-lg font-bold text-foreground'>
                        No courses match your filters
                    </h3>
                    <p className='mt-1.5 max-w-sm text-sm text-muted-foreground'>
                        {hasActiveFilters
                            ? 'Try broadening your search term, choosing a different category, or switching difficulty level.'
                            : 'No published courses are available yet. Generate a course to get started!'}
                    </p>
                    {hasActiveFilters && (
                        <Button
                            type='button'
                            onClick={resetFilters}
                            variant='outline'
                            className='mt-5 rounded-xl border-border/70 hover:border-primary/40'
                        >
                            <RotateCcw className='h-4 w-4 mr-2' />
                            Reset Filters
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}

export default ExploreCourses;
