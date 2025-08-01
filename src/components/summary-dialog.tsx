"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

interface SummaryDialogProps {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  content: string;
  isLoading: boolean;
}

export default function SummaryDialog({ isOpen, setOpen, content, isLoading }: SummaryDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            {t('aiSummaryTitle')}
          </DialogTitle>
          <DialogDescription>
            {t('aiSummaryDescription')}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 space-y-4">
          {isLoading ? (
            <>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </>
          ) : (
            <p className="text-sm text-foreground whitespace-pre-wrap">{content}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
