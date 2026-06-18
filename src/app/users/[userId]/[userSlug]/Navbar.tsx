"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import React from "react";
import { cn } from "@/lib/utils";

const navItems = [
    { name: "Profile", href: "" },
    { name: "Questions", href: "/questions" },
    { name: "Answers", href: "/answers" },
    { name: "Votes", href: "/votes" },
];

const Navbar = () => {
    const { userId, userSlug } = useParams();
    const pathname = usePathname();
    const base = `/users/${userId}/${userSlug}`;

    return (
        <nav className="border-b border-white/10">
            <ul className="flex gap-1">
                {navItems.map(item => {
                    const href = `${base}${item.href}`;
                    const isActive = item.href === ""
                        ? pathname === base
                        : pathname.startsWith(href);

                    return (
                        <li key={item.name}>
                            <Link
                                href={href}
                                className={cn(
                                    "block px-4 py-2 text-sm font-medium transition-colors hover:text-orange-400",
                                    isActive
                                        ? "border-b-2 border-orange-500 text-orange-400"
                                        : "text-white/60"
                                )}
                            >
                                {item.name}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
};

export default Navbar;
