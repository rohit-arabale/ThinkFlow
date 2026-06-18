import React from "react";
import { databases, users } from "@/models/server/config";
import { db, questionCollection, answerCollection, voteCollection } from "@/models/name";
import { Query } from "node-appwrite";
import { UserPrefs } from "@/store/Auth";
import QuestionCard from "@/components/QuestionCard";
import Link from "next/link";

const Page = async ({
    searchParams,
}: {
    searchParams: Promise<{ tag?: string; page?: string }>;
}) => {
    const { tag, page } = await searchParams;
    const pageNum = Number(page) || 1;
    const limit = 25;
    const offset = (pageNum - 1) * limit;

    const queries: string[] = [
        Query.orderDesc("$createdAt"),
        Query.limit(limit),
        Query.offset(offset),
    ];

    if (tag) {
        queries.push(Query.contains("tags", [tag]));
    }

    const questions = await databases.listDocuments(db, questionCollection, queries);

    questions.documents = await Promise.all(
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

    const totalPages = Math.ceil(questions.total / limit);

    return (
        <div className="container mx-auto px-4 py-8 md:py-10">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold sm:text-3xl">All Questions</h1>
                <Link
                    href="/questions/ask"
                    className="rounded bg-orange-500 px-4 py-2 font-bold text-white hover:bg-orange-600"
                >
                    Ask Question
                </Link>
            </div>

            <div className="mb-6">
                <p className="text-sm text-white/60">{questions.total} questions</p>
            </div>

            {tag && (
                <div className="mb-4 flex items-center gap-2">
                    <span className="text-sm text-white/60">Filtered by tag:</span>
                    <span className="inline-block rounded-lg bg-white/10 px-2 py-0.5 text-sm">
                        #{tag}
                    </span>
                    <Link href="/questions" className="text-sm text-orange-500 hover:text-orange-600">
                        Clear
                    </Link>
                </div>
            )}

            <div className="space-y-6">
                {questions.documents.length === 0 ? (
                    <p className="text-center text-white/60">No questions found.</p>
                ) : (
                    questions.documents.map(question => (
                        <QuestionCard key={question.$id} ques={question} />
                    ))
                )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                    {pageNum > 1 && (
                        <Link
                            href={`/questions?${new URLSearchParams({
                                ...(tag ? { tag } : {}),
                                page: String(pageNum - 1),
                            })}`}
                            className="rounded border border-white/20 px-4 py-2 hover:bg-white/10"
                        >
                            Previous
                        </Link>
                    )}
                    <span className="text-sm text-white/60">
                        Page {pageNum} of {totalPages}
                    </span>
                    {pageNum < totalPages && (
                        <Link
                            href={`/questions?${new URLSearchParams({
                                ...(tag ? { tag } : {}),
                                page: String(pageNum + 1),
                            })}`}
                            className="rounded border border-white/20 px-4 py-2 hover:bg-white/10"
                        >
                            Next
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
};

export default Page;
