import {
  answerCollection,
  questionCollection,
  voteCollection,
} from "@/models/name";
import { databases } from "@/models/server/config";
import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { db } from "@/models/name";
import { Query } from "node-appwrite";
import { users } from "@/models/server/config";
import { UserPrefs } from "@/store/Auth";
import { ID } from "node-appwrite";

export async function POST(request: NextRequest) {
  try {
    //grab data
    const { votedById, voteStatus, type, typeId } = await request.json();

    // Validate input
    if (!votedById || !type || !typeId || !voteStatus) {
      return NextResponse.json(
        {
          error: "Missing required fields",
        },
        {
          status: 400,
        },
      );
    }

    //list document
    //for a particular qs/ans has a user casted a vote be it any type
    const response = await databases.listDocuments(db, voteCollection, [
      Query.equal("type", type),
      Query.equal("typeId", typeId),
      Query.equal("votedById", votedById),
    ]);

    let voteDocument = null;
    let statusCode = 200;

    if (response.documents.length > 0) {
      await databases.deleteDocument(
        db,
        voteCollection,
        response.documents[0].$id,
      );
      //decrease reputation
      const Repute = await databases.getDocument(
        db,
        type === "question" ? questionCollection : answerCollection,
        typeId,
      );

      const authorPref = await users.getPrefs<UserPrefs>(Repute.authorId);
      await users.updatePrefs<UserPrefs>(Repute.authorId, {
        reputation:
          response.documents[0].voteStatus === "upvoted"
            ? Number(authorPref.reputation) - 1
            : Number(authorPref.reputation) + 1,
      });
    }
    //previous vote does not match exists or votes status change
    if (response.documents[0]?.voteStatus !== voteStatus) {
      const doc = await databases.createDocument(
        db,
        voteCollection,
        ID.unique(),
        {
          type,
          typeId,
          voteStatus,
          votedById,
        },
      );
      voteDocument = doc;
      statusCode = 201; // Vote created

      //increase
      const Repute = await databases.getDocument(
        db,
        type === "question" ? questionCollection : answerCollection,
        typeId,
      );

      const authorPref = await users.getPrefs<UserPrefs>(Repute.authorId);
      //if vote was present
      if (response.documents[0]) {
        await users.updatePrefs<UserPrefs>(Repute.authorId, {
          reputation:
            response.documents[0].voteStatus === "upvoted"
              ? Number(authorPref.reputation) - 1
              : Number(authorPref.reputation) + 1,
        });
      } else {
        await users.updatePrefs<UserPrefs>(Repute.authorId, {
          reputation:
            voteStatus === "upvoted"
              ? Number(authorPref.reputation) + 1
              : Number(authorPref.reputation) - 1,
        });
      }
    }
    // Get total upvotes and downvotes for this question/answer (from all users)
    const [upvotes, downvotes] = await Promise.all([
      databases.listDocuments(db, voteCollection, [
        Query.equal("type", type),
        Query.equal("typeId", typeId),
        Query.equal("voteStatus", "upvoted"),
      ]),
      databases.listDocuments(db, voteCollection, [
        Query.equal("type", type),
        Query.equal("typeId", typeId),
        Query.equal("voteStatus", "downvoted"),
      ]),
    ]);

    return NextResponse.json(
      {
        data: {
          document: voteDocument,
          voteResult: upvotes.total - downvotes.total,
        },
        message: "vote handled",
      },
      {
        status: statusCode,
      },
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        error: error?.message || "Error in voting",
      },
      {
        status: error?.status || 500,
      },
    );
  }
}
