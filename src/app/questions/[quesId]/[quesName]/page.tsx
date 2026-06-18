import { databases, users } from "@/models/server/config";
import { db, questionCollection, answerCollection, commentCollection, voteCollection } from "@/models/name";
import { Query } from "node-appwrite";
import { UserPrefs } from "@/store/Auth";
import { avatars } from "@/models/client/config";
import convertDateToRelativeTime from "@/utils/relativeTime";
import slugify from "@/utils/slugify";
import Link from "next/link";
import React from "react";
import VoteButtons from "@/components/VoteButtons";
import Answers from "@/components/Answers";
import Comments from "@/components/Comments";
import DeleteQuestion from "./DeleteQuestion";
import EditQuestion from "./EditQuestion";
import { MarkdownPreview } from "@/components/RTE";

// Strips Appwrite's null-prototype objects into plain serializable objects
// so they can safely cross the Server → Client Component boundary
const serialize = <T,>(data: T): T => JSON.parse(JSON.stringify(data));

const Page = async ({
    params,
}: {
    params: Promise<{ quesId: string; quesName: string }>;
}) => {
    const { quesId } = await params;

    const [question, questionVotes] = await Promise.all([
        databases.getDocument(db, questionCollection, quesId),
        databases.listDocuments(db, voteCollection, [
            Query.equal("type", "question"),
            Query.equal("typeId", quesId),
        ]),
    ]);

    const q = question as any;
    const [author, answers] = await Promise.all([
        users.get<UserPrefs>(q.authorId),
        databases.listDocuments(db, answerCollection, [
            Query.equal("questionId", question.$id),
            Query.orderDesc("$createdAt"),
        ]),
    ]);

    // Enrich answers with author, votes, and comments
    const enrichedAnswers = await Promise.all(
        answers.documents.map(async answer => {
            const [answerAuthor, upvotes, downvotes, comments] = await Promise.all([
                users.get<UserPrefs>(answer.authorId),
                databases.listDocuments(db, voteCollection, [
                    Query.equal("type", "answer"),
                    Query.equal("typeId", answer.$id),
                    Query.equal("voteStatus", "upvoted"),
                ]),
                databases.listDocuments(db, voteCollection, [
                    Query.equal("type", "answer"),
                    Query.equal("typeId", answer.$id),
                    Query.equal("voteStatus", "downvoted"),
                ]),
                databases.listDocuments(db, commentCollection, [
                    Query.equal("type", "answer"),
                    Query.equal("typeId", answer.$id),
                    Query.orderDesc("$createdAt"),
                ]),
            ]);

            // Enrich comments with their authors
            const enrichedComments = await Promise.all(
                comments.documents.map(async comment => {
                    const commentAuthor = await users.get<UserPrefs>(comment.authorId);
                    return { ...comment, author: commentAuthor };
                })
            );

            return {
                ...answer,
                author: {
                    $id: answerAuthor.$id,
                    name: answerAuthor.name,
                    reputation: answerAuthor.prefs.reputation,
                },
                upvotesDocuments: upvotes,
                downvotesDocuments: downvotes,
                comments: { ...comments, documents: enrichedComments },
            };
        })
    );

    // Enrich question comments
    const questionComments = await databases.listDocuments(db, commentCollection, [
        Query.equal("type", "question"),
        Query.equal("typeId", question.$id),
        Query.orderDesc("$createdAt"),
    ]);

    const enrichedQuestionComments = await Promise.all(
        questionComments.documents.map(async comment => {
            const commentAuthor = await users.get<UserPrefs>(comment.authorId);
            return { ...comment, author: commentAuthor };
        })
    );

    const upvotes = questionVotes.documents.filter((v: any) => v.voteStatus === "upvoted");
    const downvotes = questionVotes.documents.filter((v: any) => v.voteStatus === "downvoted");

    return (
        <div className="container mx-auto px-4 py-8 md:py-10">
            <h1 className="mb-4 text-2xl font-bold leading-tight sm:text-3xl">{question.title}</h1>

            {/* Author info + actions */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <picture>
                        <img
                            src={avatars.getInitials(author.name, 36, 36)}
                            alt={author.name}
                            className="rounded-lg"
                        />
                    </picture>
                    <div>
                        <Link
                            href={`/users/${author.$id}/${slugify(author.name)}`}
                            className="text-orange-500 hover:text-orange-600"
                        >
                            {author.name}
                        </Link>
                        <p className="text-xs text-white/50">
                            Reputation: {author.prefs.reputation}
                        </p>
                    </div>
                    <span className="ml-2 text-sm text-white/50">
                        asked {convertDateToRelativeTime(new Date(question.$createdAt))}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <EditQuestion
                        questionId={question.$id}
                        questionTitle={question.title}
                        authorId={question.authorId}
                    />
                    <DeleteQuestion questionId={question.$id} authorId={question.authorId} />
                </div>
            </div>

            {/* Tags */}
            <div className="mb-6 flex flex-wrap gap-2">
                {question.tags.map((tag: string) => (
                    <Link
                        key={tag}
                        href={`/questions?tag=${tag}`}
                        className="inline-block rounded-lg bg-white/10 px-2 py-0.5 text-sm duration-200 hover:bg-white/20"
                    >
                        #{tag}
                    </Link>
                ))}
            </div>

            {/* Question body with vote buttons */}
            <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
                <div className="flex shrink-0 flex-row items-center gap-2 sm:flex-col sm:items-start">
                    <VoteButtons
                        type="question"
                        id={question.$id}
                        upvotes={serialize({ documents: upvotes, total: upvotes.length })}
                        downvotes={serialize({ documents: downvotes, total: downvotes.length })}
                    />
                </div>
                <div className="w-full min-w-0">
                    {/* Attachment image */}
                    {question.attachmentId && (
                        <div className="mb-4">
                            <img
                                src={`${process.env.NEXT_PUBLIC_APPWRITE_HOST_URL}/storage/buckets/question-attachment/files/${question.attachmentId}/view?project=${process.env.NEXT_PUBLIC_PROJECT_ID}`}
                                alt="Question attachment"
                                className="max-h-72 rounded-xl object-contain"
                            />
                        </div>
                    )}
                    <MarkdownPreview
                        source={question.content}
                        className="rounded-xl p-4"
                    />
                    <Comments
                        comments={serialize({ ...questionComments, documents: enrichedQuestionComments })}
                        className="mt-4"
                        type="question"
                        typeId={question.$id}
                    />
                </div>
            </div>

            <hr className="my-10 border-white/20" />

            {/* Answers */}
            <Answers
                questionId={question.$id}
                answers={serialize({ ...answers, documents: enrichedAnswers })}
            />
        </div>
    );
};

export default Page;
