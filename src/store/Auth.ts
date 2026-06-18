import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { persist } from "zustand/middleware";

import { AppwriteException, ID, Models } from "appwrite";
import { account } from "../models/client/config";

export interface UserPrefs {
  reputation: number;
}
interface IAuthState {
  session: Models.Session | null;
  jwt: String | null;
  user: Models.User<UserPrefs> | null;
  hydrated: boolean;

  setHydrated(): void;
  verifySession(): Promise<void>;
  login(
    email: String,
    password: String,
  ): Promise<{ success: boolean; error: AppwriteException | null }>;
  createAccount(
    email: String,
    password: String,
    name: String,
  ): Promise<{ success: boolean; error: AppwriteException | null }>;
  logout(): Promise<void>;
}

export const useAuthStore = create<IAuthState>()(
  //we want to keep everything in the local storage
  persist(
    immer((set) => ({
      session: null,
      jwt: null,
      user: null,
      hydrated: false,

      setHydrated() {
        set({ hydrated: true });
      },
      async verifySession() {
        try {
          const session = await account.getSession("current");
          set({ session });
        } catch {
          // Session is expired or doesn't exist — clear stale persisted state
          set({ session: null, user: null, jwt: null });
        }
      },
      async login(email: string, password: string) {
        try {
          // Delete any existing session first
          try {
            await account.deleteSession("current");
          } catch {
            // No session to delete, continue
          }

          const session = await account.createEmailPasswordSession(
            email,
            password
          );
          const [user, { jwt }] = await Promise.all([
            account.get<UserPrefs>(),
            account.createJWT(),
          ]);
          if(!user.prefs?.reputation){
            await account.updatePrefs<UserPrefs>({
                reputation: 0
            })
          }
          set({ session, user, jwt });
          return { success: true, error: null };
        } catch (err) {
          return { success: false, error: err as AppwriteException };
        }
      },
      async createAccount(email: string, password: string, name: string) {
        try {
          await account.create(
            ID.unique(),
            email,
            password,
            name
          );
          return { success: true, error: null };
        } catch (err) {
          return { success: false, error: err as AppwriteException };
        }
      },
      async logout() {
        try {
          await account.deleteSessions();
        } catch {
          // Session may already be expired, continue to clear local state
        } finally {
          set({ session: null, user: null, jwt: null });
        }
      },
    })),
    {
      name: "auth-storage", //name of the local storage key
      onRehydrateStorage() {
        return (state, error) => {
          if (!error) {
            state?.setHydrated();
          }
        };
      },
    },
  ),
);
