import { storage } from "./config";
import { Permission } from "appwrite";
import { questionAttachmentBucket } from "../name";

export default async function getOrCreateStorage() {
  try {
    await storage.getBucket(questionAttachmentBucket);
    console.log("Storage bucket already exists");
  } catch (e) {
    try {
      await storage.createBucket(
        questionAttachmentBucket,
        questionAttachmentBucket,
        [
          Permission.read("any"),
          Permission.read("users"),
          Permission.create("users"),
          Permission.update("users"),
          Permission.delete("users"),
        ],
        false,
        undefined,
        undefined,
        ["jpg", "png", "jpeg", "gif", "webp", "heic"],
      );
    } catch (err) {
        console.error("Error creating storage bucket:", err);
    }
  }
}
