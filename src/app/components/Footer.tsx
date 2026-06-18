import React from "react";
import Link from "next/link";

const Footer = () => {
    const items = [
        {
            title: "Home",
            href: "/",
        },
        {
            title: "About",
            href: "/about",
        },
        {
            title: "Privacy Policy",
            href: "/privacy-policy",
        },
        {
            title: "Terms of Service",
            href: "/terms-of-service",
        },
        {
            title: "Questions",
            href: "/questions",
        },
    ];
    return (
        <footer className="border-t border-white/10 py-6 bg-transparent">
            <div className="container mx-auto px-4">
                <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mb-3">
                    {items.map(item => (
                        <li key={item.href}>
                            <Link
                                href={item.href}
                                className="text-sm text-white/50 hover:text-white/80 transition-colors duration-200"
                            >
                                {item.title}
                            </Link>
                        </li>
                    ))}
                </ul>
                <div className="text-center text-xs text-white/30">
                    &copy; {new Date().getFullYear()} ThinkFlow. All rights reserved.
                </div>
            </div>
        </footer>
    );
};

export default Footer;