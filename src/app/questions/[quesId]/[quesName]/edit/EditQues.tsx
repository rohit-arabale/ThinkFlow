"use client";

import QuestionForm from "@/components/QuestionForm";
import { useAuthStore } from "@/store/Auth";
import { useRouter } from "next/navigation";
import React from "react";

// question is passed as a plain object from the server, use any to handle dynamic Appwrite fields
const EditQues = ({ question }: { question: any }) => {
    const { user } = useAuthStore();
    const router = useRouter();

    // Redirect if not the author
    React.useEffect(() => {
        if (user && user.$id !== question.authorId) {
            router.push(`/questions/${question.$id}`);
        }
    }, [user, question, router]);

    if (!user) {
        return (
            <div className="container mx-auto px-4 py-10">
                <p className="text-white/60">Please log in to edit this question.</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-10">
            <h1 className="mb-6 text-3xl font-bold">Edit your public question</h1>
            <QuestionForm question={question} />
        </div>
    );
};

export default EditQues;
