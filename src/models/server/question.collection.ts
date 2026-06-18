import { IndexType } from "node-appwrite";
import {db,questionCollection} from "../name"
import {databases} from "./config";
import { Permission } from "appwrite";

export default async function createQuestionCollection() {
    await databases.createCollection(db, questionCollection, questionCollection,[
        Permission.read("any"),
        Permission.read("users"),
        Permission.create("users"),
        Permission.update("users"),
        Permission.delete("users")
    ])
    console.log("Question collection created successfully");
    //create attributes
    await Promise.all([
        databases.createStringAttribute(db, questionCollection, "title", 100, true),
        databases.createStringAttribute(db, questionCollection, "content", 1000, true),
        databases.createStringAttribute(db, questionCollection, "authorId", 100, true),
        databases.createStringAttribute(db, questionCollection, "tags",50, true,undefined,true),
        databases.createStringAttribute(db, questionCollection, "attachmentId",50,false),
    ])
    console.log("Attributes created successfully");

    // console.log("Waiting for attributes to be available...");
    // await new Promise(resolve => setTimeout(resolve, 5000));

    //create indexes
    // await Promise.all([
    //     databases.createIndex(db, questionCollection, "title_content_index", IndexType.Fulltext, ["title"]),
    //      databases.createIndex(db, questionCollection, "content_index", IndexType.Fulltext, ["content"])
    // ])
    // console.log("Indexes created successfully");
}