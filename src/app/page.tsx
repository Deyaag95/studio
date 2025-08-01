
"use client";

import * as React from "react";
import { useState, useMemo, useEffect } from "react";
import { PlusCircle, Filter, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import MaintenanceTable from "@/components/maintenance-table";
import MaintenanceForm from "@/components/maintenance-form";
import SummaryDialog from "@/components/summary-dialog";
import MaintenanceChart from "@/components/maintenance-chart";
import type { MaintenanceAction } from "@/lib/types";
import { summarizeActionHistory } from "@/app/actions";
import { useTranslation } from "@/lib/i18n.tsx";
import { db } from "@/lib/firebase";
import { collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc, query, orderBy, Timestamp } from "firebase/firestore";

export default function Home() {
  const { t } = useTranslation();
  const [actions, setActions] = useState<MaintenanceAction[]>([]);
  const [filters, setFilters] = useState({ equipmentId: 'all', status: 'all' });
  const [isFormOpen, setFormOpen] = useState(false);
  const [editingAction, setEditingAction] = useState<MaintenanceAction | null>(null);
  const [actionToDelete, setActionToDelete] = useState<string | null>(null);
  const [highlightedRowId, setHighlightedRowId] = useState<string | null>(null);

  const [isSummaryOpen, setSummaryOpen] = useState(false);
  const [summaryContent, setSummaryContent] = useState('');
  const [isSummaryLoading, setSummaryLoading] = useState(false);

  // --- DATABASE: FETCHING RECORDS ---
  // This `useEffect` hook runs when the component loads.
  // It connects to the 'maintenanceActions' collection in Firestore
  // and listens for real-time updates.
  useEffect(() => {
    const actionsCollection = collection(db, 'maintenanceActions');
    const q = query(actionsCollection, orderBy("date", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const actionsData = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const date = data.date;
        let isoDate: string;

        if (date instanceof Timestamp) {
          isoDate = date.toDate().toISOString();
        } else if (typeof date === 'string') {
          isoDate = date;
        } else {
          isoDate = new Date().toISOString(); 
        }

        return {
          id: doc.id,
          ...data,
          date: isoDate,
        } as MaintenanceAction;
      });
      setActions(actionsData);
    });

    return () => unsubscribe();
  }, []);

  const equipmentIds = useMemo(() => {
    const ids = Array.from(new Set(actions.map(a => a.equipmentId).filter(id => !!id)));
    return ["all", ...ids];
  }, [actions]);

  // --- DATABASE: CREATING AND UPDATING RECORDS ---
  // This function is called when you submit the form.
  // If `editingAction` exists, it updates the existing document in Firestore.
  // Otherwise, it adds a new document to the 'maintenanceActions' collection.
  const handleFormSubmit = async (data: Omit<MaintenanceAction, 'id' | 'date'>) => {
    try {
      if (editingAction) {
        // Update existing action
        const actionDoc = doc(db, "maintenanceActions", editingAction.id);
        await updateDoc(actionDoc, { ...data });
        setHighlightedRowId(editingAction.id);
      } else {
        // Add new action
        const newActionData = {
          ...data,
          date: new Date(),
        };
        const docRef = await addDoc(collection(db, "maintenanceActions"), newActionData);
        setHighlightedRowId(docRef.id);
      }
    } catch (e) {
      console.error("Error adding/updating document: ", e);
    } finally {
      closeForm();
    }
  };

  // --- DATABASE: UPDATING A RECORD'S STATUS ---
  // This function updates the 'status' field of a specific document.
  const handleSetStatus = async (id: string, status: 'Pending' | 'Done') => {
    try {
      const actionDoc = doc(db, "maintenanceActions", id);
      await updateDoc(actionDoc, { status });
      setHighlightedRowId(id);
    } catch (e) {
      console.error("Error updating status: ", e);
    }
  };
  
  const handleEdit = (id: string) => {
    const actionToEdit = actions.find(a => a.id === id);
    if (actionToEdit) {
      setEditingAction(actionToEdit);
      setFormOpen(true);
    }
  };

  // --- DATABASE: DELETING A RECORD ---
  // This function deletes a document from the 'maintenanceActions' collection.
  const handleDelete = (id: string) => {
    setActionToDelete(id);
  };

  const confirmDelete = async () => {
    if (actionToDelete) {
      try {
        await deleteDoc(doc(db, "maintenanceActions", actionToDelete));
        setActionToDelete(null);
      } catch (e) {
        console.error("Error deleting document: ", e);
      }
    }
  };

  const closeForm = () => {
    setEditingAction(null);
    setFormOpen(false);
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
  
  const filteredActions = useMemo(() => {
    return actions
      .filter(action => 
        (filters.equipmentId === 'all' || action.equipmentId === filters.equipmentId) &&
        (filters.status === 'all' || action.status === filters.status)
      );
  }, [actions, filters]);

  return (
    <div className="min-h-screen w-full bg-background">
      <main className="container mx-auto p-4 md:p-8">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Wrench className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold font-headline text-foreground">{t('title')}</h1>
          </div>
          <div className="flex items-center gap-4">
            <Dialog open={isFormOpen} onOpenChange={(isOpen) => {
              if (!isOpen) closeForm();
              else setFormOpen(true);
            }}>
              <DialogTrigger asChild>
                <Button>
                  <PlusCircle className="mr-2" />
                  {t('logNewAction')}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>{editingAction ? t('editMaintenanceAction') : t('logNewMaintenanceAction')}</DialogTitle>
                </DialogHeader>
                <MaintenanceForm
                  onSubmit={handleFormSubmit}
                  defaultValues={editingAction || undefined}
                  isEditing={!!editingAction}
                />
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <Card className="mb-8">
          <CardHeader>
              <CardTitle className="text-xl">Activity Overview</CardTitle>
          </CardHeader>
          <CardContent>
              <MaintenanceChart actions={filteredActions} />
          </CardContent>
        </Card>
        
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
              actions={filteredActions}
              onSetStatus={handleSetStatus}
              onGenerateSummary={handleGenerateSummary}
              highlightedRowId={highlightedRowId}
              onEdit={handleEdit}
              onDelete={handleDelete}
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

      <AlertDialog open={!!actionToDelete} onOpenChange={(isOpen) => !isOpen && setActionToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('confirmDeletionTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('confirmDeletionDescription')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setActionToDelete(null)}>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>{t('delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
