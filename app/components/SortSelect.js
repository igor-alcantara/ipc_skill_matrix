'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';

export default function SortSelect({ options, value, onChange }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // Controlled vs Uncontrolled
    const isControlled = value !== undefined && onChange !== undefined;
    const currentSort = isControlled ? value : (searchParams.get('sort') || '');

    const handleSortChange = (e) => {
        const sort = e.target.value;

        if (isControlled) {
            onChange(sort);
            return;
        }

        // Uncontrolled (URL) Logic
        const params = new URLSearchParams(searchParams);
        if (sort) {
            params.set('sort', sort);
        } else {
            params.delete('sort');
        }
        router.push(`${pathname}?${params.toString()}`);
    };

    return (
        <select
            value={currentSort}
            onChange={handleSortChange}
            style={{
                padding: '0.4rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid var(--border-color)',
                background: 'var(--background)',
                color: 'var(--foreground)',
            }}
        >
            <option value="">Sort By...</option>
            {options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                    {opt.label}
                </option>
            ))}
        </select>
    );
}
