"use client";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import Icon from "@/components/icon/icon";
import { useAuth } from "@/context/authContext";
import { apiPost } from "@/utils/axioInstance/http";

export default function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const { setIsAuthenticated } = useAuth();
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const submit = async (body) => {
    try {
      setIsLoading(true);
      const { data } = await apiPost("/api/token/", {
        username: body.email,
        password: body.password,
      });
      if (data?.user) {
        setIsAuthenticated(true);
        toast.success("Signed in.");
        localStorage.setItem("token", data?.access);
        localStorage.setItem("user", data?.user.username);
        router.push("/home");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.detail
          ? `Sign-in failed: ${error.response.data.detail}`
          : "Sign-in is unavailable right now. Check your connection and try again."
      );
      console.log("Error=>", error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="auth-form" noValidate>
      <div>
        <h2>Staff sign in</h2>
        <p className="muted">For municipal officers. Residents do not need an account to search or download a bill.</p>
      </div>

      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          className="input"
          id="email"
          type="email"
          autoComplete="username"
          aria-invalid={Boolean(errors.email)}
          {...register("email", {
            required: "Enter your email address.",
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: "This does not look like an email address.",
            },
          })}
        />
        {errors.email && <p className="field-error">{errors.email.message}</p>}
      </div>

      <div className="field">
        <label htmlFor="password">Password</label>
        <div className="password-field">
          <input
            className="input"
            id="password"
            type={isVisible ? "text" : "password"}
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            {...register("password", {
              required: "Enter your password.",
            })}
          />
          <button
            type="button"
            onClick={() => setIsVisible(!isVisible)}
            aria-label={isVisible ? "Hide password" : "Show password"}
            aria-pressed={isVisible}
          >
            <Icon name={isVisible ? "eye-off" : "eye"} />
          </button>
        </div>
        {errors.password && <p className="field-error">{errors.password.message}</p>}
      </div>

      <button type="submit" disabled={isLoading} className="btn">
        {isLoading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
