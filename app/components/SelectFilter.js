'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';

export default function SelectFilter({ label, options, paramName, value, onChange }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // Controlled vs Uncontrolled
    const isControlled = value !== undefined && onChange !== undefined;
    const currentValue = isControlled ? value : (searchParams.get(paramName) || '');

    const handleChange = (e) => {
        const val = e.target.value;

        if (isControlled) {
            onChange(val);
            return;
        }

        // Uncontrolled (URL) Logic
        const params = new URLSearchParams(searchParams);
        if (val) {
            params.set(paramName, val);
        } else {
            params.delete(paramName);
        }
        router.push(`${pathname}?${params.toString()}`);
    };

    return (
        <select
            value={currentValue}
            onChange={handleChange}
            style={{
                padding: '0.4rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid var(--border-color)',
                background: 'var(--background)',
                color: 'var(--foreground)',
                minWidth: '150px'
            }}
        >
            <option value="">{label}</option>
            {options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                    {opt.label}
                </option>
            ))}
        </select>
    );
}
