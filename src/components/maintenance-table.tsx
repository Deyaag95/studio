
"use client";

import * as React from "react";
import { useMemo } from "react";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Circle, CheckCircle2, Sparkles, MoreVertical, Trash2, Edit } from "lucide-react";
import type { MaintenanceAction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface MaintenanceTableProps {
  actions: MaintenanceAction[];
  filters: {
    equipmentId: string;
    status: string;
  };
  onSetStatus: (id: string, status: "Pending" | "Done") => void;
  onGenerateSummary: (equipmentId: string) => void;
  highlightedRowId: string | null;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function MaintenanceTable({ actions, filters, onSetStatus, onGenerateSummary, highlightedRowId, onEdit, onDelete }: MaintenanceTableProps) {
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
              <TableHead>{t('user')}</TableHead>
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
                  <TableCell>{action.user}</TableCell>
                  <TableCell>{action.description}</TableCell>
                  <TableCell>
                    <Badge variant={action.status === 'Done' ? 'default' : 'secondary'} className={cn('cursor-pointer', action.status === 'Done' ? 'bg-primary/90' : 'bg-yellow-500/80 text-foreground')} onClick={() => onSetStatus(action.id, action.status === 'Pending' ? 'Done' : 'Pending')}>
                      {action.status === 'Done' ? 
                        <CheckCircle2 className="mr-2 h-4 w-4" /> : 
                        <Circle className="mr-2 h-4 w-4" />
                      }
                      {action.status === 'Done' ? t('done') : t('pending')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(action.id)}>
                          <Edit className="mr-2 h-4 w-4" />
                          <span>{t('edit')}</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onSetStatus(action.id, action.status === 'Pending' ? 'Done' : 'Pending')} disabled={action.status === 'Done'}>
                          <CheckCircle2 className="mr-2 h-4 w-4" />
                          <span>{t('markAsDone')}</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDelete(action.id)} className="text-destructive focus:text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          <span>{t('delete')}</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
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
