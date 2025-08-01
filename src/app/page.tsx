
"use client";

import * as React from "react";
import { useState, useMemo, useEffect } from "react";
import { PlusCircle, Filter, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import MaintenanceTable from "@/components/maintenance-table";
import MaintenanceForm from "@/components/maintenance-form";
import SummaryDialog from "@/components/summary-dialog";
import type { MaintenanceAction } from "@/lib/types";
import { summarizeActionHistory } from "@/app/actions";
import { useTranslation } from "@/lib/i18n";

const initialActions: MaintenanceAction[] = [
  { id: '1', date: new Date('2024-07-15T09:00:00Z').toISOString(), equipmentId: 'EQP-001', description: 'Replaced faulty compressor unit.', status: 'Done' },
  { id: '2', date: new Date('2024-07-18T14:30:00Z').toISOString(), equipmentId: 'EQP-002', description: 'Calibrate pressure sensors.', status: 'Pending' },
  { id: '3', date: new Date('2024-07-20T11:00:00Z').toISOString(), equipmentId: 'EQP-001', description: 'Check and tighten all hydraulic fittings.', status: 'Pending' },
  { id: '4', date: new Date('2024-07-21T16:00:00Z').toISOString(), equipmentId: 'EQP-003', description: 'Annual service and oil change.', status: 'Done' },
  { id: '5', date: new Date('2024-07-22T08:45:00Z').toISOString(), equipmentId: 'EQP-001', description: 'Faulty compressor again, needs investigation.', status: 'Pending' },
];

const LOCAL_STORAGE_KEY = 'maintenanceActions';

export default function Home() {
  const { t } = useTranslation();
  const [actions, setActions] = useState<MaintenanceAction[]>([]);
  const [filters, setFilters] = useState({ equipmentId: 'all', status: 'all' });
  const [isFormOpen, setFormOpen] = useState(false);
  const [highlightedRowId, setHighlightedRowId] = useState<string | null>(null);

  const [isSummaryOpen, setSummaryOpen] = useState(false);
  const [summaryContent, setSummaryContent] = useState('');
  const [isSummaryLoading, setSummaryLoading] = useState(false);
  
  useEffect(() => {
    const savedActions = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedActions) {
      setActions(JSON.parse(savedActions));
    } else {
      setActions(initialActions);
    }
  }, []);

  useEffect(() => {
    if (actions.length > 0) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(actions));
    }
  }, [actions]);

  const equipmentIds = useMemo(() => ["all", ...Array.from(new Set(actions.map(a => a.equipmentId)))], [actions]);

  const handleAddAction = (data: Omit<MaintenanceAction, 'id' | 'date' | 'status'>) => {
    const newAction: MaintenanceAction = {
      ...data,
      id: (actions.length + 1).toString(),
      date: new Date().toISOString(),
      status: 'Pending',
    };
    const updatedActions = [newAction, ...actions];
    setActions(updatedActions);
    setFormOpen(false);
    setHighlightedRowId(newAction.id);
  };

  const handleSetStatus = (id: string, status: 'Pending' | 'Done') => {
    setActions(prev => prev.map(action => action.id === id ? { ...action, status } : action));
    setHighlightedRowId(id);
  };
  
  useEffect(() => {
    if (highlightedRowId) {
      const timer = setTimeout(() => setHighlightedRowId(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [highlightedRowId]);

  const handleGenerateSummary = async (equipmentId: string) => {
    setSummaryOpen(true);
    setSummaryLoading(true);
    const relevantActions = actions
      .filter(a => a.equipmentId === equipmentId)
      .map(a => `- ${new Date(a.date).toLocaleDateString()}: ${a.description} (Status: ${a.status})`)
      .join('\n');
    
    try {
      const result = await summarizeActionHistory({ equipmentId, actionHistory: relevantActions });
      setSummaryContent(result.summary);
    } catch (error) {
      console.error("Failed to generate summary:", error);
      setSummaryContent(t('summaryError'));
    } finally {
      setSummaryLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-background">
      <main className="container mx-auto p-4 md:p-8">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Wrench className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold font-headline text-foreground">{t('title')}</h1>
          </div>
          <div className="flex items-center gap-4">
            <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
              <DialogTrigger asChild>
                <Button>
                  <PlusCircle className="mr-2" />
                  {t('logNewAction')}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>{t('logNewMaintenanceAction')}</DialogTitle>
                </DialogHeader>
                <MaintenanceForm onSubmit={handleAddAction} />
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Filter className="w-5 h-5" />
              {t('filterRecords')}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="equipment-filter">{t('equipmentId')}</Label>
              <Select value={filters.equipmentId} onValueChange={(value) => setFilters(f => ({ ...f, equipmentId: value }))}>
                <SelectTrigger id="equipment-filter">
                  <SelectValue placeholder={t('selectEquipment')} />
                </SelectTrigger>
                <SelectContent>
                  {equipmentIds.map(id => (
                    <SelectItem key={id} value={id}>{id === 'all' ? t('allEquipment') : id}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="status-filter">{t('status')}</Label>
              <Select value={filters.status} onValueChange={(value) => setFilters(f => ({ ...f, status: value }))}>
                <SelectTrigger id="status-filter">
                  <SelectValue placeholder={t('selectStatus')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allStatuses')}</SelectItem>
                  <SelectItem value="Pending">{t('pending')}</SelectItem>
                  <SelectItem value="Done">{t('done')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">{t('maintenanceHistory')}</CardTitle>
          </CardHeader>
          <CardContent>
            <MaintenanceTable
              actions={actions}
              filters={filters}
              onSetStatus={handleSetStatus}
              onGenerateSummary={handleGenerateSummary}
              highlightedRowId={highlightedRowId}
            />
          </CardContent>
        </Card>
      </main>

      <SummaryDialog
        isOpen={isSummaryOpen}
        setOpen={setSummaryOpen}
        content={summaryContent}
        isLoading={isSummaryLoading}
      />
    </div>
  );
}
