'use client';

import { usePathname, useRouter } from 'next/navigation';
import ControlHub from '../_components/_sharedcomponents/ControlHub/ControlHub';
import { useUser } from '../_contexts/User.context';
import React from 'react';

const Navbar = () => {
    const { user, logout } = useUser();
    const pathname = usePathname();
    const router = useRouter();

    return (
        <div className="fixed top-0 left-0 right-0 z-[1100] w-full">
            <ControlHub
                path={pathname}
                user={user}
                logout={logout}
                onTitleClick={() => router.push('/')}
            />
        </div>
    );
};

export default Navbar;
