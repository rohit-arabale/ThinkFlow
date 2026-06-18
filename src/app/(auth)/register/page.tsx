"use client";
import React from "react";
import { useAuthStore } from "@/store/Auth";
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
import toast, { Toaster } from "react-hot-toast";

function RegisterPage() {
  const { createAccount, login } = useAuthStore();
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const firstname = (formData.get("firstname") as string)?.trim();
    const lastname = (formData.get("lastname") as string)?.trim();
    const email = (formData.get("email") as string)?.trim();
    const password = formData.get("password") as string;

    if (!firstname || !lastname || !email || !password) {
      toast.error("All fields are required");
      return;
    }
    setLoading(() => true);
    const response = await createAccount(email, password, `${firstname} ${lastname}`);
    if (response.error) {
      const msg = response.error.message ?? "";
      if (msg.toLowerCase().includes("password")) {
        toast.error("Password must be between 8 and 256 characters.");
      } else if (msg.toLowerCase().includes("email") || msg.toLowerCase().includes("user")) {
        toast.error("An account with this email already exists.");
      } else {
        toast.error(msg || "Registration failed. Please try again.");
      }
    } else {
      const loginresponse = await login(email, password);
      if (loginresponse.error) {
        toast.error("Account created! Please log in manually.");
      } else {
        toast.success("Registered successfully!", {
          position: "top-center",
          iconTheme: { primary: "#000", secondary: "#fff" },
        });
      }
    }
    setLoading(() => false);
  };
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Toaster position="top-center" />
      <form onSubmit={handleSubmit} className="w-full max-w-sm">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Create New Accout</CardTitle>
            <CardDescription>
              Enter your details to create account
            </CardDescription>
            <CardAction>
              <Button variant="link">Sign Up</Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="firstname">FirstName</Label>
                <Input id="firstname" name="firstname" type="text" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lastname">LastName</Label>
                <Input id="lastname" name="lastname" type="text" required />
              </div>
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
                </div>
                <Input id="password" name="password" type="password" required />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-2">
            <Button type="submit" className="w-full">
              Register
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

export default RegisterPage;
