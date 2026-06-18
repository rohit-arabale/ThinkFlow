import {db,answerCollection} from "../name"
import {databases} from "./config";
import { Permission } from "appwrite";

export default async function createQuestionCollection(){
    await databases.createCollection(db, answerCollection, answerCollection,[
        Permission.read("any"),
        Permission.read("users"),
        Permission.create("users"),
        Permission.update("users"),
        Permission.delete("users")
    ])
    console.log("Answer collection created successfully");
    //create attributes
    await Promise.all([
        databases.createStringAttribute(db, answerCollection, "content", 1000, true),
        databases.createStringAttribute(db, answerCollection, "questionId", 100, true),
        databases.createStringAttribute(db, answerCollection, "authorId", 100, true),
    ])
}