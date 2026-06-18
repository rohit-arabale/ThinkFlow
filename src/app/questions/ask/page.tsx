import QuestionForm from "@/components/QuestionForm";
import React from "react";

const Page = () => {
    return (
        <div className="container mx-auto px-4 py-10">
            <h1 className="mb-6 text-3xl font-bold">Ask a Public Question</h1>
            <QuestionForm />
        </div>
    );
};

export default Page;
