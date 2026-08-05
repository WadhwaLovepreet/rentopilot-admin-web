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
import {
  useCreateMasterDiscountMutation,
  useMasterDiscountQuery,
  useUpdateMasterDiscountMutation,
} from '@/features/discounts/services/discountQueries';
import { fromDatetimeLocal, toDatetimeLocal } from '@/features/discounts/utils/formatDiscount';

const formSchema = z
  .object({
    code: z.string().trim().min(1, 'Code is required'),
    name: z.string().trim().min(1, 'Name is required'),
    internalDescription: z.string().optional(),
    customerDescription: z.string().optional(),
    discountType: z.enum(['PERCENTAGE', 'FIXED_AMOUNT']),
    percentageBasisPoints: z.coerce.number().min(0).max(10000).optional(),
    fixedAmountPaise: z.coerce.number().min(0).optional(),
    maximumDiscountPaise: z.coerce.number().min(0).optional(),
    minimumSubtotalPaise: z.coerce.number().min(0).optional(),
    status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED']),
    applicationMode: z.enum(['AUTOMATIC', 'MANUAL_ASSIGNMENT']),
    durationType: z.enum(['ONCE', 'FIRST_RENEWAL', 'LIMITED_CYCLES', 'RECURRING_UNTIL_END_DATE']),
    recurrenceCount: z.coerce.number().int().positive().optional(),
    priority: z.coerce.number().int().default(100),
    stackable: z.boolean().default(false),
    exclusive: z.boolean().default(false),
    autoApply: z.boolean().default(true),
    startAtLocal: z.string().optional(),
    endAtLocal: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.discountType === 'PERCENTAGE' && value.percentageBasisPoints == null) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter a percentage value', path: ['percentageBasisPoints'] });
    }
    if (value.discountType === 'FIXED_AMOUNT' && value.fixedAmountPaise == null) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter a fixed amount in paise', path: ['fixedAmountPaise'] });
    }
    if (value.durationType === 'LIMITED_CYCLES' && !value.recurrenceCount) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter recurrence count', path: ['recurrenceCount'] });
    }
  });

type FormValues = z.infer<typeof formSchema>;

const defaultValues: FormValues = {
  code: '',
  name: '',
  internalDescription: '',
  customerDescription: '',
  discountType: 'PERCENTAGE',
  percentageBasisPoints: 1000,
  fixedAmountPaise: undefined,
  maximumDiscountPaise: undefined,
  minimumSubtotalPaise: undefined,
  status: 'DRAFT',
  applicationMode: 'MANUAL_ASSIGNMENT',
  durationType: 'ONCE',
  recurrenceCount: undefined,
  priority: 100,
  stackable: false,
  exclusive: false,
  autoApply: true,
  startAtLocal: '',
  endAtLocal: '',
};

export const MasterDiscountEditScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';
  const detailQuery = useMasterDiscountQuery(isNew ? '' : id);
  const createMutation = useCreateMasterDiscountMutation();
  const updateMutation = useUpdateMasterDiscountMutation(id ?? '');

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  useEffect(() => {
    if (!detailQuery.data) return;
    const d = detailQuery.data;
    form.reset({
      code: d.code,
      name: d.name,
      internalDescription: d.internalDescription ?? '',
      customerDescription: d.customerDescription ?? '',
      discountType: d.discountType,
      percentageBasisPoints: d.percentageBasisPoints ?? undefined,
      fixedAmountPaise: d.fixedAmountPaise ?? undefined,
      maximumDiscountPaise: d.maximumDiscountPaise ?? undefined,
      minimumSubtotalPaise: d.minimumSubtotalPaise ?? undefined,
      status: d.status,
      applicationMode: d.applicationMode,
      durationType: d.durationType,
      recurrenceCount: d.recurrenceCount ?? undefined,
      priority: d.priority,
      stackable: d.stackable,
      exclusive: d.exclusive,
      autoApply: d.autoApply,
      startAtLocal: toDatetimeLocal(d.startAt),
      endAtLocal: toDatetimeLocal(d.endAt),
    });
  }, [detailQuery.data, form]);

  const discountType = form.watch('discountType');
  const applicationMode = form.watch('applicationMode');
  const durationType = form.watch('durationType');

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = {
      code: values.code,
      name: values.name,
      internalDescription: values.internalDescription || null,
      customerDescription: values.customerDescription || null,
      discountType: values.discountType,
      percentageBasisPoints:
        values.discountType === 'PERCENTAGE' ? Math.round(values.percentageBasisPoints ?? 0) : null,
      fixedAmountPaise: values.discountType === 'FIXED_AMOUNT' ? Math.round(values.fixedAmountPaise ?? 0) : null,
      maximumDiscountPaise: values.maximumDiscountPaise ? Math.round(values.maximumDiscountPaise) : null,
      minimumSubtotalPaise: values.minimumSubtotalPaise ? Math.round(values.minimumSubtotalPaise) : null,
      status: values.status,
      applicationMode: values.applicationMode,
      durationType: values.durationType,
      recurrenceCount: values.recurrenceCount ? Math.round(values.recurrenceCount) : null,
      priority: values.priority,
      stackable: values.stackable,
      exclusive: values.exclusive,
      autoApply: values.autoApply,
      startAt: fromDatetimeLocal(values.startAtLocal ?? ''),
      endAt: fromDatetimeLocal(values.endAtLocal ?? ''),
    };

    try {
      if (isNew) {
        const created = await createMutation.mutateAsync(payload);
        toast.success('Discount created');
        navigate(`/discounts/${created.id}`);
      } else {
        await updateMutation.mutateAsync(payload);
        toast.success('Discount updated');
      }
    } catch {
      toast.error(isNew ? 'Failed to create discount' : 'Failed to update discount');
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
      <AppTopProgressBar visible={detailQuery.isFetching || createMutation.isPending || updateMutation.isPending} />

      <div>
        <div className="text-sm text-muted">
          <Link to="/discounts" className="hover:text-primary">
            Master discounts
          </Link>{' '}
          / <span className="text-foreground">{isNew ? 'New discount' : detailQuery.data?.name ?? 'Edit'}</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold">{isNew ? 'Create master discount' : 'Edit master discount'}</h1>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basics</CardTitle>
            <CardDescription>Code, name, and how the discount is applied</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="code">Code</Label>
              <Input id="code" {...form.register('code')} placeholder="SUMMER10" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...form.register('name')} placeholder="10% summer discount" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="customerDescription">Customer description</Label>
              <Input id="customerDescription" {...form.register('customerDescription')} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="internalDescription">Internal description</Label>
              <Input id="internalDescription" {...form.register('internalDescription')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="applicationMode">Application mode</Label>
              <select id="applicationMode" className="h-12 w-full rounded-xl border border-border px-3 text-sm" {...form.register('applicationMode')}>
                <option value="AUTOMATIC">Automatic (applied by default)</option>
                <option value="MANUAL_ASSIGNMENT">Manual (assign per business)</option>
              </select>
              <p className="text-xs text-muted">
                {applicationMode === 'AUTOMATIC'
                  ? 'Shown on business pages for visibility; not selectable for assignment.'
                  : 'Available in the assign-discount picker on business edit.'}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select id="status" className="h-12 w-full rounded-xl border border-border px-3 text-sm" {...form.register('status')}>
                {(['DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED'] as const).map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Value & duration</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="discountType">Discount type</Label>
              <select id="discountType" className="h-12 w-full rounded-xl border border-border px-3 text-sm" {...form.register('discountType')}>
                <option value="PERCENTAGE">Percentage</option>
                <option value="FIXED_AMOUNT">Fixed amount</option>
              </select>
            </div>
            {discountType === 'PERCENTAGE' ? (
              <div className="space-y-2">
                <Label htmlFor="percentageBasisPoints">Percentage (basis points, 1000 = 10%)</Label>
                <Input id="percentageBasisPoints" type="number" {...form.register('percentageBasisPoints', { valueAsNumber: true })} />
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="fixedAmountPaise">Fixed amount (paise, 50000 = ₹500)</Label>
                <Input id="fixedAmountPaise" type="number" {...form.register('fixedAmountPaise', { valueAsNumber: true })} />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="maximumDiscountPaise">Max discount cap (paise, optional)</Label>
              <Input id="maximumDiscountPaise" type="number" {...form.register('maximumDiscountPaise', { valueAsNumber: true })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="durationType">Duration</Label>
              <select id="durationType" className="h-12 w-full rounded-xl border border-border px-3 text-sm" {...form.register('durationType')}>
                <option value="ONCE">Once</option>
                <option value="FIRST_RENEWAL">First renewal</option>
                <option value="LIMITED_CYCLES">Limited cycles</option>
                <option value="RECURRING_UNTIL_END_DATE">Recurring until end date</option>
              </select>
            </div>
            {durationType === 'LIMITED_CYCLES' ? (
              <div className="space-y-2">
                <Label htmlFor="recurrenceCount">Recurrence count</Label>
                <Input id="recurrenceCount" type="number" {...form.register('recurrenceCount', { valueAsNumber: true })} />
              </div>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="startAtLocal">Start at</Label>
              <Input id="startAtLocal" type="datetime-local" {...form.register('startAtLocal')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endAtLocal">End at</Label>
              <Input id="endAtLocal" type="datetime-local" {...form.register('endAtLocal')} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rules</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Input id="priority" type="number" {...form.register('priority', { valueAsNumber: true })} />
            </div>
            <div className="flex flex-col gap-3 md:col-span-2 md:flex-row">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" {...form.register('stackable')} />
                Stackable
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" {...form.register('exclusive')} />
                Exclusive
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" {...form.register('autoApply')} />
                Auto apply
              </label>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate('/discounts')}>
            Cancel
          </Button>
          <Button type="submit" loading={createMutation.isPending || updateMutation.isPending}>
            {isNew ? 'Create discount' : 'Save changes'}
          </Button>
        </div>
      </form>
    </div>
  );
};
