"use client";

import * as React from "react";
import { useMemo } from "react";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Circle, CheckCircle2, Sparkles } from "lucide-react";
import type { MaintenanceAction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n";

interface MaintenanceTableProps {
  actions: MaintenanceAction[];
  filters: {
    equipmentId: string;
    status: string;
  };
  onSetStatus: (id: string, status: "Pending" | "Done") => void;
  onGenerateSummary: (equipmentId: string) => void;
  highlightedRowId: string | null;
}

export default function MaintenanceTable({ actions, filters, onSetStatus, onGenerateSummary, highlightedRowId }: MaintenanceTableProps) {
  const { t } = useTranslation();
  
  const filteredAndSortedActions = useMemo(() => {
    return actions
      .filter(action => 
        (filters.equipmentId === 'all' || action.equipmentId === filters.equipmentId) &&
        (filters.status === 'all' || action.status === filters.status)
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [actions, filters]);

  return (
    <TooltipProvider>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('date')}</TableHead>
              <TableHead>{t('equipmentId')}</TableHead>
              <TableHead>{t('description')}</TableHead>
              <TableHead>{t('status')}</TableHead>
              <TableHead className="text-right">{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedActions.length > 0 ? (
              filteredAndSortedActions.map((action) => (
                <TableRow 
                  key={action.id}
                  className={cn(highlightedRowId === action.id && 'animate-highlight')}
                >
                  <TableCell className="font-medium whitespace-nowrap">{format(new Date(action.date), "MMM d, yyyy")}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span>{action.equipmentId}</span>
                       <Tooltip>
                        <TooltipTrigger asChild>
                           <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onGenerateSummary(action.equipmentId)}>
                            <Sparkles className="h-4 w-4 text-primary" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{t('generateAISummary')}</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </TableCell>
                  <TableCell>{action.description}</TableCell>
                  <TableCell>
                    <Badge variant={action.status === 'Done' ? 'default' : 'secondary'} className={action.status === 'Done' ? 'bg-primary/90' : 'bg-yellow-500/80 text-foreground'}>
                      {action.status === 'Done' ? 
                        <CheckCircle2 className="mr-2 h-4 w-4" /> : 
                        <Circle className="mr-2 h-4 w-4" />
                      }
                      {action.status === 'Done' ? t('done') : t('pending')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {action.status === 'Pending' && (
                      <Button variant="outline" size="sm" onClick={() => onSetStatus(action.id, 'Done')}>
                        {t('markAsDone')}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  {t('noActionsFound')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </TooltipProvider>
  );
}
