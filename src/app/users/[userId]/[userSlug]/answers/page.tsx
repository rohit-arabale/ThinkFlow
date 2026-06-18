import { databases } from "@/models/server/config";
import { db, answerCollection, questionCollection } from "@/models/name";
import { Query } from "node-appwrite";
import { MarkdownPreview } from "@/components/RTE";
import slugify from "@/utils/slugify";
import convertDateToRelativeTime from "@/utils/relativeTime";
import Link from "next/link";
import React from "react";

const Page = async ({
    params,
}: {
    params: Promise<{ userId: string; userSlug: string }>;
}) => {
    const { userId } = await params;

    const answers = await databases.listDocuments(db, answerCollection, [
        Query.equal("authorId", userId),
        Query.orderDesc("$createdAt"),
    ]);

    // Enrich with associated questions — cast to any to allow dynamic fields
    const enriched = await Promise.all(
        (answers.documents as any[]).map(async (answer: any) => {
            try {
                const question = await databases.getDocument(db, questionCollection, answer.questionId);
                return { ...answer, question };
            } catch {
                return { ...answer, question: null };
            }
        })
    );

    return (
        <div className="space-y-6">
            <p className="text-sm text-white/60">{answers.total} answers</p>
            {enriched.length === 0 ? (
                <p className="text-white/40">No answers yet.</p>
            ) : (
                enriched.map((answer: any) => (
                    <div
                        key={answer.$id}
                        className="rounded-xl border border-white/10 bg-white/5 p-4"
                    >
                        {answer.question ? (
                            <Link
                                href={`/questions/${answer.question.$id}/${slugify(answer.question.title)}`}
                                className="mb-2 block text-orange-400 hover:text-orange-300"
                            >
                                {answer.question.title}
                            </Link>
                        ) : (
                            <p className="mb-2 text-white/40">Question deleted</p>
                        )}
                        <MarkdownPreview
                            source={
                                (answer.content as string).slice(0, 300) +
                                ((answer.content as string).length > 300 ? "…" : "")
                            }
                            className="text-sm text-white/70"
                        />
                        <p className="mt-2 text-xs text-white/40">
                            answered {convertDateToRelativeTime(new Date(answer.$createdAt))}
                        </p>
                    </div>
                ))
            )}
        </div>
    );
};

export default Page;
