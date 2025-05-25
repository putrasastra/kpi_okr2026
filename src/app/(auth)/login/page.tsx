"use client";

import { Alert, Button, Card, Label, Spinner, TextInput } from "flowbite-react";
import { signIn } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { HiInformationCircle } from "react-icons/hi";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam === "Callback") {
      setError("Pastikan email anda sudah terdaftar di sellin.");
    }
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      username: formData.username,
      password: formData.password,
      redirect: false,
    });

    if (result?.error) {
      setError("Login gagal. Periksa kembali username dan password Anda.");
      setLoading(false);
    } else {
      router.push("/home");
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-gray-100 px-5 transition-colors duration-200 dark:bg-gray-900">
      <Card className="w-sm">
        <Image
          src="/favicon.png"
          alt="logo"
          width={80}
          height={80}
          className="mx-auto mb-4 rounded-xl"
        />
        <h1 className="font-poppins text-center text-2xl font-bold dark:text-white">
          Welcome Back
        </h1>
        <h2 className="text-center text-gray-400">
          Gunakan akun sellin untuk login. Belum memiliki akun?{" "}
          <span className="text-primary-500 font-medium dark:text-white">
            <Link href="register">Contact Admin</Link>
          </span>
        </h2>

        {error && (
          <Alert
            color="failure"
            icon={HiInformationCircle}
            onDismiss={() => setError("")}
          >
            <span className="font-medium">Login gagal!</span> {error}
          </Alert>
        )}

        <form className="flex flex-col gap-4" onSubmit={handleLogin}>
          <div>
            <div className="mb-2 block">
              <Label htmlFor="username">Your username</Label>
            </div>
            <TextInput
              id="username"
              type="text"
              placeholder="admin01"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <div className="mb-2 block">
              <Label htmlFor="password">Your password</Label>
            </div>
            <TextInput
              id="password"
              type="password"
              placeholder="********"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
          <Button
            type="submit"
            className="bg-primary-500 hover:bg-primary-600 mt-4 cursor-pointer"
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center">
                <Spinner size="sm" />
                <span className="ml-2">Loading...</span>
              </div>
            ) : (
              "Masuk"
            )}
          </Button>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-gray-100 px-2 text-gray-500 dark:bg-gray-900 dark:text-gray-400">
                Or continue with
              </span>
            </div>
          </div>

          <Button
            type="button"
            color="light"
            onClick={() => signIn("google", { prompt: "select_account" })}
            className="flex items-center justify-center gap-2"
          >
            <FcGoogle className="h-5 w-5" />
            <span>Continue with Google</span>
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-screen items-center justify-center">
          <Spinner size="xl" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
