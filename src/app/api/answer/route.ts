import { databases, users } from "@/models/server/config";
import { NextRequest, NextResponse } from "next/server";
import { answerCollection, db } from "@/models/name";
import { ID, Query } from "node-appwrite";
import {UserPrefs} from '@/store/Auth'


export async function POST(request:NextRequest){
    try{
        const {questionId,answer,authorId} = await request.json();
        const response = await databases.createDocument(db,answerCollection,ID.unique(),{
            content : answer,
            authorId : authorId,
            questionId: questionId
        })
        //increase author reputation
        const prefs = await users.getPrefs<UserPrefs>(authorId)
        await users.updatePrefs(authorId,{
            reputation : Number(prefs.reputation) + 1
        })
        return NextResponse.json(JSON.parse(JSON.stringify(response)), { status: 201 })
    }catch(error:any){
        return NextResponse.json({
            error:error?.message || "Error creating answer"
        },{
            status:error?.status || 500
        })
    }
}

export async function GET(request:NextRequest){
    const {searchParams} = new URL(request.url);
    const questionId = searchParams.get("questionId");
    if(!questionId){
        return NextResponse.json({
            message:"Question ID is required"
        },{
            status : 400
        })
    }
    const response =  await databases.listDocuments(db,answerCollection,[
        Query.equal("questionId",questionId),
        Query.orderDesc("$createdAt"),
    ])
    return NextResponse.json({
        data : response.documents
    },{
        status : 200
    })
    
}
    

export async function DELETE(request:NextRequest){
    try{
        const {answerId} = await request.json()
        const answer = await databases.getDocument(db,answerCollection,answerId)
        const response = await databases.deleteDocument(db,answerCollection,answerId)
        //decrease the reputation
         const prefs = await users.getPrefs<UserPrefs>(answer.authorId)
        await users.updatePrefs(answer.authorId,{
            reputation : Number(prefs.reputation) - 1 
        })
        return NextResponse.json({
            data : response
        },{
            status:201
        })

    }catch(error:any){
        return NextResponse.json({
            message:error?.message || "Error creating answer"
        },{
            status:error?.status || 500
        })
    }
}