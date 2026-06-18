import { databases } from "@/models/server/config";
import { db, answerCollection, questionCollection, voteCollection } from "@/models/name";
import { Query } from "node-appwrite";
import React from "react";

const Page = async ({
    params,
}: {
    params: Promise<{ userId: string; userSlug: string }>;
}) => {
    const { userId } = await params;

    const [questions, answers, votes] = await Promise.all([
        databases.listDocuments(db, questionCollection, [
            Query.equal("authorId", userId),
            Query.limit(1),
        ]),
        databases.listDocuments(db, answerCollection, [
            Query.equal("authorId", userId),
            Query.limit(1),
        ]),
        databases.listDocuments(db, voteCollection, [
            Query.equal("votedById", userId),
            Query.limit(1),
        ]),
    ]);

    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center">
                <p className="text-4xl font-bold text-orange-400">{questions.total}</p>
                <p className="mt-1 text-sm text-white/60">Questions asked</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center">
                <p className="text-4xl font-bold text-blue-400">{answers.total}</p>
                <p className="mt-1 text-sm text-white/60">Answers given</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center">
                <p className="text-4xl font-bold text-green-400">{votes.total}</p>
                <p className="mt-1 text-sm text-white/60">Votes cast</p>
            </div>
        </div>
    );
};

export default Page;
