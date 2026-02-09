'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useDebounce } from 'use-debounce';

export default function SearchInput({ placeholder = 'Search...', value, onChange }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // Mode: Controlled (props provided) vs Uncontrolled (URL-based)
    const isControlled = value !== undefined && onChange !== undefined;

    // Internal state for uncontrolled mode or for debouncing controlled input if needed
    // However, for controlled input, usually the parent handles debounce or we debounce the callback.
    // Let's keep it simple: if controlled, we assume parent handles everything OR we just use internal state to drive input and debounce the callback.

    // Actually, we need to show what the user types immediately.
    const [internalText, setInternalText] = useState(isControlled ? value : (searchParams.get('search') || ''));
    const [query] = useDebounce(internalText, 300);

    // Sync internal text when prop value changes (for controlled)
    useEffect(() => {
        if (isControlled) {
            setInternalText(value);
        }
    }, [value, isControlled]);

    // Sync internal text when URL changes (for uncontrolled)
    useEffect(() => {
        if (!isControlled) {
            setInternalText(searchParams.get('search') || '');
        }
    }, [searchParams, isControlled]);

    // Effect to trigger updates (URL or Callback)
    useEffect(() => {
        if (isControlled) {
            // We want to fire onChange only when query changes (debounced)? 
            // Or usually onChange is immediate for inputs. 
            // But for "Search" filtering, we usually want debounced.
            // Let's pass the DEBOUNCED query to the parent if they want it.
            // BUT, standard input onChange is immediate. 
            // Let's assume the parent might want the immediate value for the UI input, but maybe we should expose `onSearch`?
            // Existing `onChange` prop usually implies event. 
            // Let's add a confusing factor: `value` in this component was "text".

            // To support the existing pattern:
            // Input prints `internalText`.
            // onChange updates `internalText`.
            // Debounce triggers side effect.
        } else {
            // Uncontrolled (URL) Logic
            const params = new URLSearchParams(searchParams);
            if (query) {
                params.set('search', query);
            } else {
                params.delete('search');
            }
            if (query !== (searchParams.get('search') || '')) {
                router.replace(`${pathname}?${params.toString()}`);
            }
        }
    }, [query, router, pathname, searchParams, isControlled]);

    // Dedicated effect for Controlled Debounced Callback
    useEffect(() => {
        if (isControlled && onChange) {
            // We pass the debounced query to the parent's "onSearch" handler logic? 
            // Or does the parent want the event? 
            // Let's assume `onChange` expects the STRING value for simplicity here, not event.
            // Wait, if I use `onChange` prop for the input `onChange`, that's immediate.
            // If I want to debounce the filter, I should probably do it here.

            // Let's change the prop contract slightly:
            // `onSearch` is the debounced callback.
            // `onChange` is the immediate callback (optional).
            // But to keep it simple and compatible with "controlled" pattern:
            // We'll stick to local state driving the input, and `onSearch` prop for the result.
        }
    }, [query]);

    // RE-THINK: simple "isControlled" check inside the existing effect is cleanest.
    const handleChange = (e) => {
        setInternalText(e.target.value);
        if (isControlled && onChange) {
            // If parent wants immediate updates (e.g. to update their state that is passed back to `value`)
            onChange(e.target.value);
        }
    };

    return (
        <input
            type="text"
            value={internalText}
            onChange={handleChange}
            placeholder={placeholder}
            style={{
                padding: '0.4rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid var(--border-color)',
                background: 'var(--background)',
                color: 'var(--foreground)',
                minWidth: '200px'
            }}
        />
    );
}
