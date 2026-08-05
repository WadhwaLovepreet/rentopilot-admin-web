import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { AppTopProgressBar } from '@/components/app';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  useBillingPlanQuery,
  useCreateBillingPlanMutation,
  useUpdateBillingPlanMutation,
} from '@/features/billingPlans/services/billingPlanQueries';
import { formatPaisePerUnit, paiseToRupees, rupeesToPaise } from '@/features/billingPlans/utils/formatBillingPlan';

const formSchema = z.object({
  code: z.string().trim().min(1, 'Code is required'),
  name: z.string().trim().min(1, 'Name is required'),
  description: z.string().optional(),
  freePropertyLimit: z.coerce.number().int().min(0),
  freeOccupiedUnits: z.coerce.number().int().min(0),
  isActive: z.boolean(),
  pricePerUnitRupees: z.coerce.number().positive('Enter a valid price'),
  gstPercent: z.coerce.number().min(0).max(100),
});

type FormValues = z.infer<typeof formSchema>;

const defaultValues: FormValues = {
  code: '',
  name: '',
  description: '',
  freePropertyLimit: 1,
  freeOccupiedUnits: 10,
  isActive: true,
  pricePerUnitRupees: 0,
  gstPercent: 18,
};

const formatDateTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

export const BillingPlanEditScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';
  const detailQuery = useBillingPlanQuery(isNew ? '' : id);
  const createMutation = useCreateBillingPlanMutation();
  const updateMutation = useUpdateBillingPlanMutation(id ?? '');

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  useEffect(() => {
    if (!detailQuery.data) return;
    const plan = detailQuery.data;
    form.reset({
      code: plan.code,
      name: plan.name,
      description: plan.description ?? '',
      freePropertyLimit: plan.freePropertyLimit,
      freeOccupiedUnits: plan.freeOccupiedUnits,
      isActive: plan.isActive,
      pricePerUnitRupees: plan.activePricing ? paiseToRupees(plan.activePricing.pricePerUnitPaise) : 0,
      gstPercent: plan.activePricing?.gstPercent ?? 18,
    });
  }, [detailQuery.data, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = {
      code: values.code,
      name: values.name,
      description: values.description || null,
      freePropertyLimit: values.freePropertyLimit,
      freeOccupiedUnits: values.freeOccupiedUnits,
      isActive: values.isActive,
      pricePerUnitPaise: rupeesToPaise(values.pricePerUnitRupees),
      currency: 'INR',
      gstPercent: values.gstPercent,
    };

    try {
      if (isNew) {
        const created = await createMutation.mutateAsync(payload);
        toast.success('Billing plan created');
        navigate(`/billing-plans/${created.id}`);
      } else {
        await updateMutation.mutateAsync(payload);
        toast.success('Billing plan updated');
      }
    } catch {
      toast.error(isNew ? 'Failed to create plan' : 'Failed to update plan');
    }
  });

  if (!isNew && detailQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AppTopProgressBar visible={detailQuery.isFetching && !detailQuery.isLoading} />

      <div>
        <div className="text-sm text-muted">
          <Link to="/billing-plans" className="hover:text-primary">
            Billing plans
          </Link>{' '}
          / <span className="text-foreground">{isNew ? 'New plan' : detailQuery.data?.name ?? 'Edit'}</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold">{isNew ? 'Create billing plan' : 'Edit billing plan'}</h1>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Plan details</CardTitle>
            <CardDescription>Core plan identity and free tier limits</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="code">Code</Label>
              <Input id="code" {...form.register('code')} placeholder="STARTER" />
              {form.formState.errors.code ? (
                <p className="text-xs text-destructive">{form.formState.errors.code.message}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...form.register('name')} placeholder="Starter plan" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" {...form.register('description')} placeholder="Optional description" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="freePropertyLimit">Free property limit</Label>
              <Input id="freePropertyLimit" type="number" min={0} {...form.register('freePropertyLimit')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="freeOccupiedUnits">Free occupied units</Label>
              <Input id="freeOccupiedUnits" type="number" min={0} {...form.register('freeOccupiedUnits')} />
            </div>
            <div className="flex items-center gap-2 md:col-span-2">
              <input id="isActive" type="checkbox" className="h-4 w-4 rounded border-border" {...form.register('isActive')} />
              <Label htmlFor="isActive">Active plan</Label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pricing</CardTitle>
            <CardDescription>Per occupied unit monthly price (excludes GST calculation at billing time)</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="pricePerUnitRupees">Price per unit (₹)</Label>
              <Input id="pricePerUnitRupees" type="number" min={0} step="0.01" {...form.register('pricePerUnitRupees')} />
              {form.formState.errors.pricePerUnitRupees ? (
                <p className="text-xs text-destructive">{form.formState.errors.pricePerUnitRupees.message}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="gstPercent">GST (%)</Label>
              <Input id="gstPercent" type="number" min={0} max={100} step="0.01" {...form.register('gstPercent')} />
            </div>
          </CardContent>
        </Card>

        {!isNew && (detailQuery.data?.pricingHistory?.length ?? 0) > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Pricing history</CardTitle>
              <CardDescription>Historical pricing rules for this plan</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Price / unit</TableHead>
                    <TableHead>GST</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Effective from</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(detailQuery.data?.pricingHistory ?? []).map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell>{formatPaisePerUnit(rule.pricePerUnitPaise)}</TableCell>
                      <TableCell>{rule.gstPercent}%</TableCell>
                      <TableCell>{rule.isActive ? 'Active' : 'Inactive'}</TableCell>
                      <TableCell>{formatDateTime(rule.effectiveFrom)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ) : null}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate('/billing-plans')}>
            Cancel
          </Button>
          <Button type="submit" loading={createMutation.isPending || updateMutation.isPending}>
            {isNew ? 'Create plan' : 'Save changes'}
          </Button>
        </div>
      </form>
    </div>
  );
};
