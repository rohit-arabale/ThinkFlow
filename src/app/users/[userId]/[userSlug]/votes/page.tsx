import { databases } from "@/models/server/config";
import { db, voteCollection, questionCollection, answerCollection } from "@/models/name";
import { Query } from "node-appwrite";
import convertDateToRelativeTime from "@/utils/relativeTime";
import slugify from "@/utils/slugify";
import Link from "next/link";
import React from "react";
import { cn } from "@/lib/utils";

const Page = async ({
    params,
    searchParams,
}: {
    params: Promise<{ userId: string; userSlug: string }>;
    searchParams: Promise<{ filter?: string }>;
}) => {
    const { userId } = await params;
    const { filter = "all" } = await searchParams;

    const queries: string[] = [
        Query.equal("votedById", userId),
        Query.orderDesc("$createdAt"),
    ];

    if (filter === "upvotes") {
        queries.push(Query.equal("voteStatus", "upvoted"));
    } else if (filter === "downvotes") {
        queries.push(Query.equal("voteStatus", "downvoted"));
    }

    const votes = await databases.listDocuments(db, voteCollection, queries);

    // Enrich votes with related question/answer — use any cast for dynamic fields
    const enriched = await Promise.all(
        (votes.documents as any[]).map(async (vote: any) => {
            let relatedTitle = "";
            let relatedLink = "";
            try {
                if (vote.type === "question") {
                    const q = await databases.getDocument(db, questionCollection, vote.typeId);
                    relatedTitle = (q as any).title;
                    relatedLink = `/questions/${q.$id}/${slugify((q as any).title)}`;
                } else {
                    const a = await databases.getDocument(db, answerCollection, vote.typeId);
                    const q = await databases.getDocument(db, questionCollection, (a as any).questionId);
                    relatedTitle = `Answer on: ${(q as any).title}`;
                    relatedLink = `/questions/${q.$id}/${slugify((q as any).title)}`;
                }
            } catch {
                relatedTitle = "Deleted content";
                relatedLink = "#";
            }
            return { ...vote, relatedTitle, relatedLink };
        })
    );

    const filters = [
        { label: "All", value: "all" },
        { label: "Upvotes", value: "upvotes" },
        { label: "Downvotes", value: "downvotes" },
    ];

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                {filters.map(f => (
                    <Link
                        key={f.value}
                        href={`?filter=${f.value}`}
                        className={cn(
                            "rounded-full px-3 py-1 text-sm transition-colors",
                            filter === f.value
                                ? "bg-orange-500 text-white"
                                : "bg-white/10 text-white/60 hover:bg-white/20"
                        )}
                    >
                        {f.label}
                    </Link>
                ))}
            </div>

            <p className="text-sm text-white/60">{votes.total} votes</p>

            {enriched.length === 0 ? (
                <p className="text-white/40">No votes yet.</p>
            ) : (
                enriched.map((vote: any) => (
                    <div
                        key={vote.$id}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4"
                    >
                        <div className="flex items-center gap-3">
                            <span
                                className={cn(
                                    "rounded-full px-2 py-0.5 text-xs font-bold",
                                    vote.voteStatus === "upvoted"
                                        ? "bg-green-500/20 text-green-400"
                                        : "bg-red-500/20 text-red-400"
                                )}
                            >
                                {vote.voteStatus === "upvoted" ? "↑ Upvote" : "↓ Downvote"}
                            </span>
                            <Link
                                href={vote.relatedLink}
                                className="text-orange-400 hover:text-orange-300"
                            >
                                {vote.relatedTitle}
                            </Link>
                        </div>
                        <span className="text-xs text-white/40">
                            {convertDateToRelativeTime(new Date(vote.$createdAt))}
                        </span>
                    </div>
                ))
            )}
        </div>
    );
};

export default Page;
