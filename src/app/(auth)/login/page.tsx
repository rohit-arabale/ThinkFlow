"use client";
import { useAuthStore } from "@/store/Auth";
import React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import toast,{Toaster} from "react-hot-toast";

function LoginPage() {
  const { login } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    //collect data
    const formData = new FormData(e.currentTarget);
    const email = (formData.get("email") as string)?.trim();
    const password = formData.get("password") as string;

    //validation
    if (!email || !password) {
      toast.error("Email and password are required");
      return;
    }
    setLoading(() => true);
    const response = await login(email, password);
    if (response.error) {
      // Map common Appwrite error codes to friendly messages
      const msg = response.error.message ?? "";
      if (msg.toLowerCase().includes("invalid credentials") || msg.toLowerCase().includes("password") || msg.toLowerCase().includes("email")) {
        toast.error("Invalid email or password. Please try again.");
      } else {
        toast.error(msg || "Login failed. Please try again.");
      }
    } else {
      toast.success("Logged in successfully!", {
        position: "top-center",
        iconTheme: { primary: "#000", secondary: "#fff" },
      });
    }
    setLoading(() => false);
  };
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Toaster position="top-center" />
      <form onSubmit={handleSubmit} className="w-full max-w-sm">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Login to your account</CardTitle>
            <CardDescription>
              Enter your email below to login to your account
            </CardDescription>
            <CardAction>
              <Button variant="link">Sign Up</Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  <a
                    href="#"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    Forgot your password?
                  </a>
                </div>
                <Input id="password" name="password" type="password" required />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-2">
            <Button type="submit" className="w-full">
              Login
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

export default LoginPage;
