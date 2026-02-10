'use client';

import SearchInput from '../components/SearchInput';
import SortSelect from '../components/SortSelect';
import SelectFilter from '../components/SelectFilter';
import styles from './employees.module.css';

export default function EmployeesToolbar({ teams, offices }) {
    const sortOptions = [
        { label: 'First Name (A-Z)', value: 'first_name_asc' },
        { label: 'First Name (Z-A)', value: 'first_name_desc' },
        { label: 'Last Name (A-Z)', value: 'last_name_asc' },
        { label: 'Last Name (Z-A)', value: 'last_name_desc' },
        { label: 'Title (A-Z)', value: 'title_asc' },
        { label: 'Title (Z-A)', value: 'title_desc' },
    ];

    const teamOptions = teams.map(t => ({ label: t.NAME, value: t.TEAM_ID }));
    const officeOptions = offices.map(o => ({ label: o.NAME, value: o.OFFICE_ID }));

    return (
        <div className={styles.toolbar}>
            <div className={styles.searchGroup}>
                <SearchInput placeholder="Search employees..." />
            </div>
            <div className={styles.filterGroup}>
                <SelectFilter
                    label="All Teams"
                    options={teamOptions}
                    paramName="team"
                />
                <SelectFilter
                    label="All Offices"
                    options={officeOptions}
                    paramName="office"
                />
                <SortSelect options={sortOptions} />
            </div>
        </div>
    );
}
