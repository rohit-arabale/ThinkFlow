import {db, commentCollection} from "../name"
import {databases} from "./config";
import { Permission } from "appwrite";

export default async function createCommentCollection() {
    await databases.createCollection(db,commentCollection,commentCollection,[
        Permission.read("any"),
        Permission.read("users"),
        Permission.create("users"),
        Permission.update("users"),
        Permission.delete("users")
    ])
    console.log("Comment collection created successfully");
    //create attributes
    await Promise.all([
        databases.createStringAttribute(db, commentCollection, "content", 1000, true),
        databases.createEnumAttribute(db, commentCollection, "type", ["question","answer"], true),
        databases.createStringAttribute(db, commentCollection, "typeId", 50, true),
        databases.createStringAttribute(db, commentCollection, "authorId", 100, true),
    ])
}

//comments can be on both questions and answers, so we have a type field to differentiate between them and a typeId field to store the id of the question or answer they are associated with.