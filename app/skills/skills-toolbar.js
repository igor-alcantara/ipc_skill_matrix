'use client';

import SearchInput from '../components/SearchInput';
import SortSelect from '../components/SortSelect';
import SkillsFilter from './skills-filter';
import styles from './skills.module.css';

export default function SkillsToolbar({
    categories,
    search, onSearchChange,
    filter, onFilterChange,
    sort, onSortChange
}) {
    const sortOptions = [
        { label: 'Name (A-Z)', value: 'name_asc' },
        { label: 'Name (Z-A)', value: 'name_desc' },
        { label: 'Category (A-Z)', value: 'category_asc' },
        { label: 'Category (Z-A)', value: 'category_desc' },
    ];

    return (
        <div className={styles.toolbar}>
            <div className={styles.searchGroup}>
                <SearchInput
                    placeholder="Search skills..."
                    value={search}
                    onChange={onSearchChange}
                />
            </div>
            <div className={styles.filterGroup}>
                <SkillsFilter
                    categories={categories}
                    value={filter}
                    onChange={onFilterChange}
                />
                <SortSelect
                    options={sortOptions}
                    value={sort}
                    onChange={onSortChange}
                />
            </div>
        </div>
    );
}
