"use client"
import React from 'react'
import { Models } from 'appwrite';
import { useAuthStore } from '@/store/Auth';
import { databases } from '@/models/client/config';
import { Query } from 'appwrite';
import { db, voteCollection } from '@/models/name';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import toast, { Toaster } from 'react-hot-toast';

function VoteButtons({
    type,
    id,
    upvotes,
    downvotes,
    className,
}: {
    type: "question" | "answer";
    id: string;
    upvotes: Models.DocumentList<Models.Document>;
    downvotes: Models.DocumentList<Models.Document>;
    className?: string;
}) {
    const [votedDocument, setVotedDocument] = React.useState<Models.Document | null>();
    const [voteResult, setVoteResult] = React.useState<number>(upvotes.total - downvotes.total);
    const { user } = useAuthStore()

    React.useEffect(() => {
        (async () => {
            if (user) {
                const response = await databases.listDocuments(db, voteCollection, [
                    Query.equal("type", type),
                    Query.equal("typeId", id),
                    Query.equal("votedById", user.$id),
                ]);
                setVotedDocument(() => response.documents[0] || null);
            }
        })();
    }, [user, id, type])

    const toggleUpvote = async () => {
        if (!user) {
            toast("Please log in to vote.", {
                icon: "🔒",
                duration: 3000,
            });
            return;
        }
        if (votedDocument === undefined) return
        try {
            const response = await fetch("/api/vote", {
                method: "POST",
                body: JSON.stringify({
                    votedById: user.$id,
                    voteStatus: "upvoted",
                    type,
                    typeId: id
                })
            })
            const data = await response.json()
            if (!response.ok) throw data

            setVoteResult(() => data.data.voteResult)
            setVotedDocument(() => data.data.document)
        } catch (error: any) {
            toast.error(error?.message || "Something went wrong");
        }
    }

    const toggleDownvote = async () => {
        if (!user) {
            toast("Please log in to vote.", {
                icon: "🔒",
                duration: 3000,
            });
            return;
        }

        if (votedDocument === undefined) return;

        try {
            const response = await fetch(`/api/vote`, {
                method: "POST",
                body: JSON.stringify({
                    votedById: user.$id,
                    voteStatus: "downvoted",
                    type,
                    typeId: id,
                }),
            });

            const data = await response.json();

            if (!response.ok) throw data;

            setVoteResult(() => data.data.voteResult);
            setVotedDocument(() => data.data.document);
        } catch (error: any) {
            toast.error(error?.message || "Something went wrong");
        }
    };
    const vote = votedDocument as (Models.Document & { voteStatus: string }) | null | undefined;
    const isUpvoted = vote?.voteStatus === "upvoted";
    const isDownvoted = vote?.voteStatus === "downvoted";
    const isPending = votedDocument === undefined;

    return (
        <div className={cn("flex shrink-0 flex-col items-center gap-3", className)}>
            <Toaster position="top-center" />
            {/* Upvote Button */}
            <button
                onClick={toggleUpvote}
                disabled={isPending}
                title="Upvote"
                className={cn(
                    "group flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-200",
                    "hover:scale-110 active:scale-95 disabled:cursor-wait",
                    isUpvoted
                        ? "border-orange-500 bg-orange-500/10 text-orange-400 shadow-[0_0_12px_2px_rgba(249,115,22,0.25)]"
                        : "border-white/20 text-white/50 hover:border-orange-400 hover:text-orange-400"
                )}
            >
                <ThumbsUp
                    size={18}
                    className={cn(
                        "transition-transform duration-200",
                        isUpvoted ? "fill-orange-400" : "group-hover:scale-110"
                    )}
                />
            </button>

            {/* Vote Score */}
            <span
                className={cn(
                    "text-base font-semibold tabular-nums tracking-tight",
                    voteResult > 0 ? "text-orange-400" :
                    voteResult < 0 ? "text-red-400" :
                    "text-white/60"
                )}
            >
                {voteResult > 0 ? `+${voteResult}` : voteResult}
            </span>

            {/* Downvote Button */}
            <button
                onClick={toggleDownvote}
                disabled={isPending}
                title="Downvote"
                className={cn(
                    "group flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-200",
                    "hover:scale-110 active:scale-95 disabled:cursor-wait",
                    isDownvoted
                        ? "border-red-500 bg-red-500/10 text-red-400 shadow-[0_0_12px_2px_rgba(239,68,68,0.25)]"
                        : "border-white/20 text-white/50 hover:border-red-400 hover:text-red-400"
                )}
            >
                <ThumbsDown
                    size={18}
                    className={cn(
                        "transition-transform duration-200",
                        isDownvoted ? "fill-red-400" : "group-hover:scale-110"
                    )}
                />
            </button>
        </div>
    )
}

export default VoteButtons