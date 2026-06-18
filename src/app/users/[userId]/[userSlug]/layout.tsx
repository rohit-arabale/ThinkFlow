import { users } from "@/models/server/config";
import { UserPrefs } from "@/store/Auth";
import { avatars } from "@/models/client/config";
import convertDateToRelativeTime from "@/utils/relativeTime";
import React from "react";
import Navbar from "./Navbar";
import EditButton from "./EditButton";

const Layout = async ({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ userId: string; userSlug: string }>;
}) => {
    const { userId } = await params;
    const user = await users.get<UserPrefs>(userId);
    // avatars from appwrite client SDK returns a URL object
    const avatarUrl = avatars.getInitials(user.name, 80, 80).toString();

    return (
        <div className="container mx-auto px-4 py-10">
            {/* Profile Header */}
            <div className="mb-8 flex flex-wrap items-start justify-between gap-6">
                <div className="flex items-center gap-4">
                    <picture>
                        <img
                            src={avatarUrl}
                            alt={user.name}
                            className="rounded-2xl"
                        />
                    </picture>
                    <div>
                        <h1 className="text-3xl font-bold">{user.name}</h1>
                        <p className="text-sm text-white/60">{user.email}</p>
                        <div className="mt-1 flex gap-4 text-xs text-white/40">
                            <span>
                                Joined {convertDateToRelativeTime(new Date(user.$createdAt))}
                            </span>
                            <span>
                                Last active {convertDateToRelativeTime(new Date(user.$updatedAt))}
                            </span>
                        </div>
                    </div>
                </div>
                <EditButton />
            </div>

            {/* Stats */}
            <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center">
                    <p className="text-2xl font-bold text-orange-400">{user.prefs.reputation ?? 0}</p>
                    <p className="text-sm text-white/60">Reputation</p>
                </div>
            </div>

            {/* Navigation */}
            <Navbar />

            {/* Page Content */}
            <div className="mt-6">{children}</div>
        </div>
    );
};

export default Layout;
