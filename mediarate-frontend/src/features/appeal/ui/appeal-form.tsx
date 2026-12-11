"use client";

import { Button } from "@/src/shared/components/ui/button";
import { Textarea } from "@/src/shared/components/ui/textarea";
import {
  APPEAL_TEXT_MAX_LENGTH,
  APPEAL_TEXT_MIN_LENGTH,
} from "@/src/shared/const/moderation";
import { useState } from "react";

interface AppealFormProps {
  onSubmit: (text: string) => void;
  isPending: boolean;
}

export function AppealForm({ onSubmit, isPending }: AppealFormProps) {
  const [text, setText] = useState("");
  const isTooShort = text.trim().length < APPEAL_TEXT_MIN_LENGTH;

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!isTooShort) onSubmit(text.trim());
      }}
    >
      <Textarea
        aria-label="Appeal text"
        placeholder="Why should this decision be reversed?"
        maxLength={APPEAL_TEXT_MAX_LENGTH}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="min-h-28 max-h-60 wrap-anywhere"
      />
      <span className="text-xs text-muted-foreground">
        At least {APPEAL_TEXT_MIN_LENGTH} characters. You can appeal only once.
      </span>
      <Button type="submit" disabled={isTooShort || isPending}>
        Send appeal
      </Button>
    </form>
  );
}
