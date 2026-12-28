"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  LoginView,
  type LoginViewFieldErrors,
  type LoginViewTab,
} from "@/components/auth/LoginView";
import { loginSchema, signupSchema } from "@/lib/validation";

/**
 * Business-logic container for authentication (Sign in / Create account).
 * Contains zero UI layout or styling; delegates rendering entirely to LoginView.
 */
export function AuthContainer() {
  const router = useRouter();

  const [activeTab, setActiveTab] = React.useState<LoginViewTab>("signin");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<LoginViewFieldErrors>(
    {}
  );
  const [bannerMessage, setBannerMessage] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleTabChange = (nextTab: LoginViewTab) => {
    setActiveTab(nextTab);
    setFieldErrors({});
    setBannerMessage(null);
  };

  const clearFieldError = (field: keyof LoginViewFieldErrors) => {
    setFieldErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev
    );
  };

  const handleSubmit = async () => {
    setBannerMessage(null);

    const parsed =
      activeTab === "signup"
        ? signupSchema.safeParse({ name, email, password })
        : loginSchema.safeParse({ email, password });

    if (!parsed.success) {
      const nextErrors: LoginViewFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          (key === "name" || key === "email" || key === "password") &&
          !nextErrors[key]
        ) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const endpoint =
        activeTab === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        let errorText = "Unable to authenticate. Please try again.";
        try {
          const payload = (await response.json()) as { error?: string };
          if (payload.error) errorText = payload.error;
        } catch {
          // Keep generic fallback message if server response is non-JSON
        }
        setBannerMessage(errorText);
        return;
      }

      setActiveTab("signin");
      setName("");
      setEmail("");
      setPassword("");
      setFieldErrors({});
      setBannerMessage(null);
      router.replace("/");
      router.refresh();
    } catch {
      setBannerMessage("Network error. Please check your connection and retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <LoginView
      activeTab={activeTab}
      onTabChange={handleTabChange}
      nameValue={name}
      onNameChange={(val) => {
        setName(val);
        clearFieldError("name");
      }}
      emailValue={email}
      onEmailChange={(val) => {
        setEmail(val);
        clearFieldError("email");
      }}
      passwordValue={password}
      onPasswordChange={(val) => {
        setPassword(val);
        clearFieldError("password");
      }}
      fieldErrors={fieldErrors}
      bannerMessage={bannerMessage}
      onBannerDismiss={() => setBannerMessage(null)}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
    />
  );
}
