"use client";

import { account } from "@/models/client/config";
import { useAuthStore } from "@/store/Auth";
import { useParams, useRouter } from "next/navigation";
import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const Page = () => {
    const { user } = useAuthStore();
    const { userId } = useParams();
    const router = useRouter();

    const [name, setName] = React.useState(user?.name || "");
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState("");
    const [success, setSuccess] = React.useState("");

    // Redirect if not the owner
    React.useEffect(() => {
        if (user && user.$id !== userId) {
            router.back();
        }
    }, [user, userId, router]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!name.trim()) {
            setError("Name cannot be empty");
            return;
        }
        setLoading(true);
        setError("");
        setSuccess("");
        try {
            await account.updateName(name.trim());
            setSuccess("Profile updated successfully!");
        } catch (err: any) {
            setError(err?.message || "Something went wrong");
        }
        setLoading(false);
    };

    if (!user) {
        return (
            <div className="p-10 text-center text-white/60">
                Please log in to edit your profile.
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-lg px-4 py-10">
            <h1 className="mb-6 text-3xl font-bold">Edit Profile</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="rounded-xl border border-white/10 bg-white/5 p-6 space-y-4">
                    <h2 className="text-lg font-semibold">Homework</h2>
                    <div className="space-y-2">
                        <Label htmlFor="name">Display Name</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Your name"
                        />
                    </div>
                    {error && <p className="text-sm text-red-400">{error}</p>}
                    {success && <p className="text-sm text-green-400">{success}</p>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded bg-orange-500 px-6 py-2 font-bold text-white hover:bg-orange-600 disabled:opacity-50"
                    >
                        {loading ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Page;
