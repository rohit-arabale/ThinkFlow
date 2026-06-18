import {db, voteCollection} from "../name"
import {databases} from "./config";
import { Permission } from "appwrite";

export default async function createVoteCollection() {
    await databases.createCollection(db, voteCollection, voteCollection,[
        Permission.read("any"),
        Permission.read("users"),
        Permission.create("users"),
        Permission.update("users"),
        Permission.delete("users")
    ])
    console.log("Vote collection created successfully");
    //create attributes
    await Promise.all([
        databases.createEnumAttribute(db,voteCollection,"type",["question","answer"],true),
        databases.createStringAttribute(db,voteCollection,"typeId",50,true),
        databases.createEnumAttribute(db,voteCollection,"voteStatus",["upvoted","downvoted"],true),
        databases.createStringAttribute(db,voteCollection,"votedById",50,true),
    ])
    

}