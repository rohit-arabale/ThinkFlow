"use client";
import React from "react";
import { FloatingNav } from "@/components/ui/floating-navbar";
import { IconHome, IconMessage, IconWorldQuestion } from "@tabler/icons-react";
import { useAuthStore } from "@/store/Auth";
import slugify from "@/utils/slugify";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Header() {
    const { user, logout } = useAuthStore();
    const router = useRouter();

    const navItems = [
        {
            name: "Home",
            link: "/",
            icon: <IconHome className="h-4 w-4 text-neutral-500 dark:text-white" />,
        },
        {
            name: "Questions",
            link: "/questions",
            icon: <IconWorldQuestion className="h-4 w-4 text-neutral-500 dark:text-white" />,
        },
    ];

    // Add "Ask Question" link only for logged-in users
    if (user) {
        navItems.push({
            name: "Ask Question",
            link: "/questions/ask",
            icon: <IconMessage className="h-4 w-4 text-neutral-500 dark:text-white" />,
        });
    }

    const handleLogout = async () => {
        await logout();
        router.push("/");
    };

    // Create CTA button based on auth state
    const ctaButton = user ? (
        <div className="flex items-center gap-2">
            <Link href={`/users/${user.$id}/${slugify(user.name)}`}>
                <button className="relative rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-neutral-800 hover:shadow-lg hover:shadow-neutral-900/20 dark:bg-white dark:text-black dark:hover:bg-neutral-100 dark:hover:shadow-white/20">
                    <span>Profile</span>
                </button>
            </Link>
            <button
                onClick={handleLogout}
                className="relative rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-900 transition-all hover:bg-neutral-100 hover:shadow-lg dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
            >
                <span>Logout</span>
            </button>
        </div>
    ) : (
        <Link href="/login">
            <button className="relative rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-neutral-800 hover:shadow-lg hover:shadow-neutral-900/20 dark:bg-white dark:text-black dark:hover:bg-neutral-100 dark:hover:shadow-white/20">
                <span>Login</span>
            </button>
        </Link>
    );

    return (
        <div className="relative w-full">
            <FloatingNav navItems={navItems} ctaButton={ctaButton} />
        </div>
    );
}