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
              <TableHead>Date</TableHead>
              <TableHead>Equipment ID</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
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
                          <p>Generate AI Summary</p>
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
                      {action.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {action.status === 'Pending' && (
                      <Button variant="outline" size="sm" onClick={() => onSetStatus(action.id, 'Done')}>
                        Mark as Done
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No maintenance actions found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </TooltipProvider>
  );
}
