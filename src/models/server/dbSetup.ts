//intialising the datavase connection 
import { db } from "../name";
import createCommentCollection from "./comment.collection";
import createQuestionCollection from "./question.collection";
import createAnswerCollection from "./answer.collection";
import createVoteCollection from "./vote.collection";
import { databases } from "./config";

export default async function getOrCreateDB() {
    try{
        await databases.get(db);
        console.log("Database connection established successfully");
    }catch(error){
        try{
            await databases.create(db,db)
            console.log("Database created successfully");
            await Promise.all([
                createAnswerCollection(),
                createCommentCollection(),
                createQuestionCollection(),
                createVoteCollection()
            ])
            console.log("All collections created successfully");
        }catch(err){
            console.error("Error creating database or collections:", err);
        }
    }
}