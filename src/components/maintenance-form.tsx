
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/lib/i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const formSchema = z.object({
  equipmentId: z.string().min(1, "Equipment ID is required."),
  user: z.string(), // User field is now optional in the form schema
  description: z.string().min(1, "Description is required."),
  status: z.enum(["Pending", "Done"]),
});

type MaintenanceFormValues = z.infer<typeof formSchema>;

interface MaintenanceFormProps {
  onSubmit: (data: MaintenanceFormValues) => void;
  defaultValues?: Partial<MaintenanceFormValues>;
  isEditing?: boolean;
}

export default function MaintenanceForm({ onSubmit, defaultValues, isEditing = false }: MaintenanceFormProps) {
  const { t } = useTranslation();

  const dynamicSchema = z.object({
    equipmentId: z.string().min(1, t('equipmentIdRequired')),
    user: z.string(),
    description: z.string().min(1, t('descriptionRequired')),
    status: z.enum(["Pending", "Done"]),
  });

  const form = useForm<MaintenanceFormValues>({
    resolver: zodResolver(dynamicSchema),
    defaultValues: {
      equipmentId: "",
      user: "",
      description: "",
      status: "Pending",
      ...defaultValues
    },
  });

  useEffect(() => {
    if (defaultValues) {
      form.reset({
        equipmentId: "",
        user: "",
        description: "",
        status: "Pending",
        ...defaultValues
      });
    }
  }, [defaultValues, form]);


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
        <FormField
          control={form.control}
          name="equipmentId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('equipmentId')}</FormLabel>
              <FormControl>
                <Input placeholder="e.g., EQP-001" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="user"
          render={({ field }) => (
            <FormItem className="hidden">
              <FormLabel>{t('user')}</FormLabel>
              <FormControl>
                <Input {...field} readOnly />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('description')}</FormLabel>
              <FormControl>
                <Textarea placeholder={t('descriptionPlaceholder')} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {isEditing && (
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('status')}</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t('selectStatus')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Pending">{t('pending')}</SelectItem>
                    <SelectItem value="Done">{t('done')}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <Button type="submit" className="w-full">{t('saveAction')}</Button>
      </form>
    </Form>
  );
}

    