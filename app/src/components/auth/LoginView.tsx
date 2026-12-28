"use client";

import * as React from "react";
import { FileText } from "lucide-react";
import { CenteredPageShell } from "@/components/common/CenteredPageShell";
import {
  TabbedFormCard,
  type TabbedFormFieldConfig,
} from "@/components/common/TabbedFormCard";
import type { AlertBannerVariant } from "@/components/common/AlertBanner";

export type LoginViewTab = "signin" | "signup";

export interface LoginViewFieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

export interface LoginViewProps {
  activeTab: LoginViewTab;
  onTabChange: (tab: LoginViewTab) => void;
  nameValue: string;
  onNameChange: (value: string) => void;
  emailValue: string;
  onEmailChange: (value: string) => void;
  passwordValue: string;
  onPasswordChange: (value: string) => void;
  fieldErrors?: LoginViewFieldErrors;
  bannerMessage?: string | null;
  bannerVariant?: AlertBannerVariant;
  onBannerDismiss?: () => void;
  isSubmitting?: boolean;
  disableForm?: boolean;
  disableTabs?: boolean;
  disableSubmitButton?: boolean;
  onSubmit: () => void;
}

const LOGIN_TABS = [
  { id: "signin", label: "Sign in" },
  { id: "signup", label: "Create account" },
];

/**
 * Pure UI screen for authentication (Sign in / Create account).
 * Encapsulates all layout, labels, field definitions, and visual states with zero business logic.
 */
export function LoginView({
  activeTab,
  onTabChange,
  nameValue,
  onNameChange,
  emailValue,
  onEmailChange,
  passwordValue,
  onPasswordChange,
  fieldErrors,
  bannerMessage,
  bannerVariant = "error",
  onBannerDismiss,
  isSubmitting = false,
  disableForm = false,
  disableTabs = false,
  disableSubmitButton = false,
  onSubmit,
}: LoginViewProps) {
  const isSignup = activeTab === "signup";

  const fields: TabbedFormFieldConfig[] = [
    ...(isSignup
      ? [
          {
            id: "name",
            label: "Full name",
            type: "text" as const,
            value: nameValue,
            placeholder: "Alice Chen",
            required: true,
            autoComplete: "name",
            errorMessage: fieldErrors?.name,
          },
        ]
      : []),
    {
      id: "email",
      label: "Email",
      type: "email",
      value: emailValue,
      placeholder: "name@example.com",
      required: true,
      autoComplete: "email",
      errorMessage: fieldErrors?.email,
    },
    {
      id: "password",
      label: "Password",
      type: "password",
      value: passwordValue,
      placeholder: isSignup ? "At least 6 characters" : "Enter your password",
      required: true,
      autoComplete: isSignup ? "new-password" : "current-password",
      helperText: isSignup ? "Minimum 6 characters" : undefined,
      errorMessage: fieldErrors?.password,
    },
  ];

  const handleFieldChange = (fieldId: string, nextValue: string) => {
    if (fieldId === "name") onNameChange(nextValue);
    if (fieldId === "email") onEmailChange(nextValue);
    if (fieldId === "password") onPasswordChange(nextValue);
  };

  return (
    <CenteredPageShell
      brandTitle="Ajaia Docs"
      brandIcon={<FileText className="size-4" aria-hidden="true" />}
      footerText="Lightweight collaborative document editor"
    >
      <TabbedFormCard
        title={isSignup ? "Create your account" : "Welcome back"}
        subtitle={
          isSignup
            ? "Set up your workspace profile to get started"
            : "Sign in to access your documents and shared drafts"
        }
        tabs={LOGIN_TABS}
        activeTabId={activeTab}
        onTabChange={(nextId) => {
          if (nextId === "signin" || nextId === "signup") {
            onTabChange(nextId);
          }
        }}
        disableTabs={disableTabs}
        fields={fields}
        onFieldChange={handleFieldChange}
        bannerMessage={bannerMessage}
        bannerVariant={bannerVariant}
        onBannerDismiss={onBannerDismiss}
        submitLabel={isSignup ? "Create account" : "Sign in"}
        loadingLabel={isSignup ? "Creating account..." : "Signing in..."}
        isSubmitting={isSubmitting}
        disableForm={disableForm}
        disableSubmitButton={disableSubmitButton}
        onSubmit={onSubmit}
      />
    </CenteredPageShell>
  );
}
