import { databases } from "@/models/server/config";
import { db, questionCollection, answerCollection } from "@/models/name";
import { Query } from "node-appwrite";
import QuestionCard from "@/components/QuestionCard";
import { users } from "@/models/server/config";
import { UserPrefs } from "@/store/Auth";
import { voteCollection } from "@/models/name";
import React from "react";

const Page = async ({
    params,
}: {
    params: Promise<{ userId: string; userSlug: string }>;
}) => {
    const { userId } = await params;

    const questions = await databases.listDocuments(db, questionCollection, [
        Query.equal("authorId", userId),
        Query.orderDesc("$createdAt"),
    ]);

    // Enrich with stats
    const enriched = await Promise.all(
        questions.documents.map(async ques => {
            const [author, answers, votes] = await Promise.all([
                users.get<UserPrefs>(ques.authorId),
                databases.listDocuments(db, answerCollection, [
                    Query.equal("questionId", ques.$id),
                    Query.limit(1),
                ]),
                databases.listDocuments(db, voteCollection, [
                    Query.equal("type", "question"),
                    Query.equal("typeId", ques.$id),
                    Query.limit(1),
                ]),
            ]);
            return {
                ...ques,
                totalAnswers: answers.total,
                totalVotes: votes.total,
                author: {
                    $id: author.$id,
                    reputation: author.prefs.reputation,
                    name: author.name,
                },
            };
        })
    );

    return (
        <div className="space-y-4">
            <p className="text-sm text-white/60">{questions.total} questions</p>
            {enriched.length === 0 ? (
                <p className="text-white/40">No questions yet.</p>
            ) : (
                enriched.map(q => <QuestionCard key={q.$id} ques={q} />)
            )}
        </div>
    );
};

export default Page;
