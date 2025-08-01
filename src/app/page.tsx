
"use client";

import * as React from "react";
import { useState, useMemo, useEffect } from "react";
import { PlusCircle, Filter, Wrench, LogOut, UserPlus } from "lucide-react";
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
import CreateUserForm from "@/components/create-user-form";
import type { MaintenanceAction } from "@/lib/types";
import { summarizeActionHistory, createUser } from "@/app/actions";
import { useTranslation } from "@/lib/i18n.tsx";
import { db } from "@/lib/firebase";
import { collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc, query, orderBy, Timestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import * as z from "zod";

const createUserSchema = z.object({
  username: z.string().optional(),
  email: z.string().email(),
  password: z.string().min(6),
  isAdmin: z.boolean(),
});

type CreateUserFormValues = z.infer<typeof createUserSchema>;


type User = {
  uid: string;
  email: string;
  username?: string;
  isAdmin?: boolean;
}

export default function Home() {
  const { t } = useTranslation();
  const router = useRouter();
  const { toast } = useToast();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [actions, setActions] = useState<MaintenanceAction[]>([]);
  const [filters, setFilters] = useState({ equipmentId: 'all', status: 'all' });
  const [isFormOpen, setFormOpen] = useState(false);
  const [isCreateUserFormOpen, setCreateUserFormOpen] = useState(false);
  const [editingAction, setEditingAction] = useState<MaintenanceAction | null>(null);
  const [actionToDelete, setActionToDelete] = useState<string | null>(null);
  const [highlightedRowId, setHighlightedRowId] = useState<string | null>(null);

  const [isSummaryOpen, setSummaryOpen] = useState(false);
  const [summaryContent, setSummaryContent] = useState('');
  const [isSummaryLoading, setSummaryLoading] = useState(false);

  useEffect(() => {
    const userJson = sessionStorage.getItem('user');
    if (userJson) {
      setUser(JSON.parse(userJson));
    } else {
      router.push('/login');
    }
    setLoading(false);
  }, [router]);

  const logout = () => {
    sessionStorage.removeItem('user');
    setUser(null);
    router.push('/login');
  };


  useEffect(() => {
    if (user) {
      const actionsCollection = collection(db, 'maintenanceActions');
      const q = query(actionsCollection, orderBy("date", "desc"));
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const actionsData: MaintenanceAction[] = querySnapshot.docs.map(doc => {
          const data = doc.data();
          
          let isoDate: string;
          const date = data.date;

          if (date instanceof Timestamp) {
            isoDate = date.toDate().toISOString();
          } else if (typeof date === 'string') {
            const parsedDate = new Date(date);
            // Check if the parsed date is valid
            if (!isNaN(parsedDate.getTime())) {
              isoDate = parsedDate.toISOString();
            } else {
              isoDate = new Date().toISOString(); // Fallback for invalid string
            }
          } else {
            isoDate = new Date().toISOString(); // Fallback for other types
          }

          const action: MaintenanceAction = {
            id: doc.id,
            date: isoDate,
            equipmentId: data.equipmentId || '',
            user: data.user || '',
            description: data.description || '',
            status: data.status === 'Done' ? 'Done' : 'Pending',
          };
          return action;
        });
        setActions(actionsData);
      });

      return () => unsubscribe();
    }
  }, [user]);

  const equipmentIds = useMemo(() => {
    const ids = Array.from(new Set(actions.map(a => a.equipmentId).filter(id => !!id)));
    return ["all", ...ids];
  }, [actions]);

  const handleFormSubmit = async (data: Omit<MaintenanceAction, 'id' | 'date'>) => {
    try {
      if (editingAction) {
        const actionDoc = doc(db, "maintenanceActions", editingAction.id);
        await updateDoc(actionDoc, { ...data, user: editingAction.user });
        setHighlightedRowId(editingAction.id);
      } else {
        const newActionData = {
          ...data,
          user: user?.email || "N/A",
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
  
  const handleCreateUser = async (data: CreateUserFormValues) => {
    try {
      const result = await createUser(data);
      toast({
        title: "User Created",
        description: `Successfully created user: ${result.email}`,
      });
      setCreateUserFormOpen(false);
    } catch (error: any) {
      console.error("Failed to create user:", error);
      toast({
        variant: "destructive",
        title: "User Creation Failed",
        description: error.message,
      });
    }
  };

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

  const welcomeMessage = useMemo(() => {
    if (!user) return '';
    if (user.username) {
      return `Welcome, ${user.username}`;
    }
    const role = user.isAdmin ? 'Admin' : 'User';
    return `Welcome, ${user.email} (${role})`;
  }, [user]);

  if (loading || !user) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  
  const formDefaultValues = editingAction ? editingAction : { user: user?.email || '' };

  return (
    <div className="min-h-screen w-full bg-background">
      <main className="container mx-auto p-4 md:p-8">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Wrench className="w-8 h-8 text-primary" />
            <div className="flex flex-col">
              <h1 className="text-3xl font-bold font-headline text-foreground">{t('title')}</h1>
              <p className="text-sm text-muted-foreground">{welcomeMessage}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button onClick={logout} variant="outline">
              <LogOut className="mr-2" />
              Logout
            </Button>
            
            {user?.isAdmin && (
              <Dialog open={isCreateUserFormOpen} onOpenChange={setCreateUserFormOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <UserPlus className="mr-2" />
                    Create User
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Create New User</DialogTitle>
                  </DialogHeader>
                  <CreateUserForm onSubmit={handleCreateUser} />
                </DialogContent>
              </Dialog>
            )}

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
                  defaultValues={formDefaultValues}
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

    

    


