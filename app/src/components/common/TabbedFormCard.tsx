"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ActionButton } from "@/components/common/ActionButton";
import {
  AlertBanner,
  type AlertBannerVariant,
} from "@/components/common/AlertBanner";
import { FormField } from "@/components/common/FormField";
import { cn } from "cn";

export interface TabbedFormTab {
  id: string;
  label: string;
}

export interface TabbedFormFieldConfig {
  id: string;
  label: string;
  type?: "text" | "email" | "password";
  value: string;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
  disableInput?: boolean;
  errorMessage?: string;
  helperText?: string;
}

export interface TabbedFormCardProps {
  title: string;
  subtitle?: string;
  tabs?: TabbedFormTab[];
  activeTabId?: string;
  onTabChange?: (tabId: string) => void;
  disableTabs?: boolean;
  fields: TabbedFormFieldConfig[];
  onFieldChange: (fieldId: string, value: string) => void;
  bannerMessage?: string | null;
  bannerVariant?: AlertBannerVariant;
  onBannerDismiss?: () => void;
  submitLabel: string;
  loadingLabel?: string;
  isSubmitting?: boolean;
  disableForm?: boolean;
  disableSubmitButton?: boolean;
  onSubmit: () => void;
  footerText?: string;
  className?: string;
}

/**
 * Pure tabbed form card composed from shadcn Card/Tabs and pure FormField/AlertBanner/ActionButton UI.
 */
export function TabbedFormCard({
  title,
  subtitle,
  tabs,
  activeTabId,
  onTabChange,
  disableTabs = false,
  fields,
  onFieldChange,
  bannerMessage,
  bannerVariant = "error",
  onBannerDismiss,
  submitLabel,
  loadingLabel,
  isSubmitting = false,
  disableForm = false,
  disableSubmitButton = false,
  onSubmit,
  footerText,
  className,
}: TabbedFormCardProps) {
  const showTabs = Boolean(tabs && tabs.length > 0 && activeTabId && onTabChange);

  return (
    <Card className={cn("w-full max-w-md shadow-sm", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-semibold tracking-tight">
          {title}
        </CardTitle>
        {subtitle && <CardDescription>{subtitle}</CardDescription>}
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {showTabs && tabs && onTabChange && (
          <Tabs
            value={activeTabId}
            onValueChange={(nextValue) => {
              if (typeof nextValue === "string") {
                onTabChange(nextValue);
              }
            }}
          >
            <TabsList className="grid w-full grid-cols-2">
              {tabs.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  disabled={disableTabs || disableForm || isSubmitting}
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        )}

        {bannerMessage && (
          <AlertBanner
            message={bannerMessage}
            variant={bannerVariant}
            onDismiss={onBannerDismiss}
          />
        )}

        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          {fields.map((field) => (
            <FormField
              key={field.id}
              id={field.id}
              label={field.label}
              type={field.type}
              value={field.value}
              placeholder={field.placeholder}
              required={field.required}
              autoComplete={field.autoComplete}
              disableInput={
                disableForm || isSubmitting || Boolean(field.disableInput)
              }
              errorMessage={field.errorMessage}
              helperText={field.helperText}
              onChange={(nextValue) => onFieldChange(field.id, nextValue)}
            />
          ))}

          <ActionButton
            type="submit"
            fullWidth
            size="lg"
            disableButton={disableForm || disableSubmitButton}
            isLoading={isSubmitting}
            loadingLabel={loadingLabel}
            className="mt-1"
          >
            {submitLabel}
          </ActionButton>
        </form>
      </CardContent>

      {footerText && (
        <CardFooter className="text-xs text-muted-foreground">
          {footerText}
        </CardFooter>
      )}
    </Card>
  );
}
