import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import {
  AppMetricCard,
  AppStatusBadge,
  AppTopProgressBar,
} from '@/components/app';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  useAssignDiscountMutation,
  useBusinessBillingQuery,
  useBusinessDetailQuery,
  useManualDiscountsQuery,
  useRevokeDiscountMutation,
  useUpdateBusinessMutation,
} from '@/features/businesses/services/businessQueries';
import { useMasterDiscountsQuery } from '@/features/discounts/services/discountQueries';
import {
  formatApplicationMode,
  formatDiscountValue,
  formatDurationType,
  formatPaise,
} from '@/features/discounts/utils/formatDiscount';

const businessFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  address: z.string().optional(),
  gstin: z.string().optional(),
  type: z.string().min(1),
  plan: z.enum(['FREE', 'STARTER', 'PRO', 'ENTERPRISE']),
});

type BusinessForm = z.infer<typeof businessFormSchema>;

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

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

export const BusinessEditScreen = () => {
  const { id = '' } = useParams();
  const { data, isLoading, isFetching } = useBusinessDetailQuery(id);
  const updateMutation = useUpdateBusinessMutation(id);
  const assignMutation = useAssignDiscountMutation(id);
  const revokeMutation = useRevokeDiscountMutation(id);
  const manualDiscounts = useManualDiscountsQuery();
  const automaticDiscounts = useMasterDiscountsQuery({ applicationMode: 'AUTOMATIC', status: 'ACTIVE' });
  const billingQuery = useBusinessBillingQuery(id);

  const [assignOpen, setAssignOpen] = useState(false);
  const [revokeId, setRevokeId] = useState<string | null>(null);
  const [selectedDiscountId, setSelectedDiscountId] = useState('');
  const [assignReason, setAssignReason] = useState('');

  const form = useForm<BusinessForm>({
    resolver: zodResolver(businessFormSchema),
    defaultValues: { name: '', address: '', gstin: '', type: 'PG', plan: 'FREE' },
  });

  useEffect(() => {
    if (!data) return;
    form.reset({
      name: data.name,
      address: data.address ?? '',
      gstin: data.gstin ?? '',
      type: data.type,
      plan: data.plan,
    });
  }, [data, form]);

  const isDirty = form.formState.isDirty;

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (isDirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  const capacityPercent = useMemo(() => {
    if (!data?.subscription) return 0;
    const { currentOccupancy, subscribedCapacity } = data.subscription;
    if (!subscribedCapacity) return 0;
    return Math.min(100, Math.round((currentOccupancy / subscribedCapacity) * 100));
  }, [data?.subscription]);

  const onSave = form.handleSubmit(async (values) => {
    try {
      await updateMutation.mutateAsync({
        ...values,
        address: values.address || null,
        gstin: values.gstin || null,
        updatedAt: data?.updatedAt,
      });
      toast.success('Business updated');
      form.reset(values);
    } catch {
      toast.error('Failed to update business');
    }
  });

  const onAssign = async () => {
    if (!selectedDiscountId) {
      toast.error('Select a discount');
      return;
    }
    try {
      await assignMutation.mutateAsync({ discountId: selectedDiscountId, reason: assignReason || undefined });
      toast.success('Discount assigned');
      setAssignOpen(false);
      setSelectedDiscountId('');
      setAssignReason('');
    } catch {
      toast.error('Failed to assign discount');
    }
  };

  const onRevoke = async () => {
    if (!revokeId) return;
    try {
      await revokeMutation.mutateAsync(revokeId);
      toast.success('Assignment revoked');
      setRevokeId(null);
    } catch {
      toast.error('Failed to revoke assignment');
    }
  };

  if (isLoading || !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AppTopProgressBar visible={isFetching && !isLoading} />

      <div>
        <div className="text-sm text-muted">
          <Link to="/businesses" className="hover:text-primary">
            Businesses
          </Link>{' '}
          / <span className="text-foreground">{data.name}</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold">{data.name}</h1>
      </div>

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="subscription">Subscription</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="discounts">Discounts</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <Card>
            <CardHeader>
              <CardTitle>Business details</CardTitle>
              <CardDescription>Update core business profile fields</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSave} className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="name">Business name</Label>
                  <Input id="name" {...form.register('name')} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" {...form.register('address')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gstin">GSTIN</Label>
                  <Input id="gstin" {...form.register('gstin')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Property type</Label>
                  <Input id="type" {...form.register('type')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="plan">Plan</Label>
                  <select id="plan" className="h-12 w-full rounded-xl border border-border px-3 text-sm" {...form.register('plan')}>
                    {(['FREE', 'STARTER', 'PRO', 'ENTERPRISE'] as const).map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                  <Button type="submit" disabled={!isDirty} loading={updateMutation.isPending}>
                    Save changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subscription">
          {data.subscription ? (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <AppMetricCard label="Plan" value={data.subscription.plan.name} hint={data.subscription.plan.code} />
                <AppMetricCard label="Status" value={<AppStatusBadge status={data.subscription.status} />} />
                <AppMetricCard
                  label="Capacity"
                  value={`${data.subscription.currentOccupancy}/${data.subscription.subscribedCapacity}`}
                  hint={`${capacityPercent}% utilized`}
                />
                <AppMetricCard label="Next renewal" value={formatDate(data.subscription.nextRenewalAt)} />
                <Card className="md:col-span-2 xl:col-span-4">
                  <CardHeader><CardTitle className="text-base">Occupancy</CardTitle></CardHeader>
                  <CardContent><Progress value={capacityPercent} /></CardContent>
                </Card>
                <AppMetricCard label="Period start" value={formatDate(data.subscription.currentPeriodStart)} />
                <AppMetricCard label="Period end" value={formatDate(data.subscription.currentPeriodEnd)} />
                <AppMetricCard label="Grace ends" value={formatDate(data.subscription.gracePeriodEndsAt)} />
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="py-10 text-center text-muted">No subscription record for this business.</CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="billing">
          <Card>
            <CardHeader><CardTitle>Billing history</CardTitle></CardHeader>
            <CardContent className="space-y-8">
              {billingQuery.isLoading ? <Skeleton className="h-32 w-full" /> : (
                <>
                  <div>
                    <h3 className="mb-2 font-medium">Invoices</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Number</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Period</TableHead>
                          <TableHead>Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(billingQuery.data?.invoices ?? []).length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted">No invoices</TableCell>
                          </TableRow>
                        ) : (
                          (billingQuery.data?.invoices ?? []).map((inv) => (
                            <TableRow key={inv.id}>
                              <TableCell>{inv.invoiceNumber}</TableCell>
                              <TableCell><AppStatusBadge status={inv.status} /></TableCell>
                              <TableCell>{formatPaise(inv.totalPaise)}</TableCell>
                              <TableCell className="text-xs text-muted">
                                {formatDate(inv.periodStart)} – {formatDate(inv.periodEnd)}
                              </TableCell>
                              <TableCell>{formatDate(inv.createdAt)}</TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  <div>
                    <h3 className="mb-2 font-medium">Payments</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Status</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Purpose</TableHead>
                          <TableHead>Paid</TableHead>
                          <TableHead>Created</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(billingQuery.data?.payments ?? []).length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted">No payments</TableCell>
                          </TableRow>
                        ) : (
                          (billingQuery.data?.payments ?? []).map((p) => (
                            <TableRow key={p.id}>
                              <TableCell><AppStatusBadge status={p.status} /></TableCell>
                              <TableCell>{formatPaise(p.amountPaise)}</TableCell>
                              <TableCell>{p.purpose}</TableCell>
                              <TableCell>{formatDate(p.paidAt)}</TableCell>
                              <TableCell>{formatDateTime(p.createdAt)}</TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  <div>
                    <h3 className="mb-2 font-medium">Payment attempts</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Status</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Purpose</TableHead>
                          <TableHead>Error</TableHead>
                          <TableHead>Created</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(billingQuery.data?.paymentAttempts ?? []).length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted">No payment attempts</TableCell>
                          </TableRow>
                        ) : (
                          (billingQuery.data?.paymentAttempts ?? []).map((a) => (
                            <TableRow key={a.id}>
                              <TableCell><AppStatusBadge status={a.status} /></TableCell>
                              <TableCell>{formatPaise(a.amountPaise)}</TableCell>
                              <TableCell>{a.purpose}</TableCell>
                              <TableCell className="max-w-xs truncate text-xs text-muted">
                                {a.errorCode ?? a.errorMessage ?? '—'}
                              </TableCell>
                              <TableCell>{formatDateTime(a.createdAt)}</TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  <div>
                    <h3 className="mb-2 font-medium">Credits</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Source</TableHead>
                          <TableHead>Balance</TableHead>
                          <TableHead>Expires</TableHead>
                          <TableHead>Note</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(billingQuery.data?.credits ?? []).length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center text-muted">No credits</TableCell>
                          </TableRow>
                        ) : (
                          (billingQuery.data?.credits ?? []).map((c) => (
                            <TableRow key={c.id}>
                              <TableCell>{c.source}</TableCell>
                              <TableCell>{formatPaise(c.balancePaise)}</TableCell>
                              <TableCell>{formatDate(c.expiresAt)}</TableCell>
                              <TableCell>{c.note ?? '—'}</TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  <div>
                    <h3 className="mb-2 font-medium">Capacity history</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Capacity</TableHead>
                          <TableHead>Monthly price</TableHead>
                          <TableHead>Reason</TableHead>
                          <TableHead>Effective</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(billingQuery.data?.capacityHistory ?? []).length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center text-muted">No capacity changes</TableCell>
                          </TableRow>
                        ) : (
                          (billingQuery.data?.capacityHistory ?? []).map((h) => (
                            <TableRow key={h.id}>
                              <TableCell>{h.capacity}</TableCell>
                              <TableCell>{formatPaise(h.monthlyPricePaise)}</TableCell>
                              <TableCell>{h.reason ?? '—'}</TableCell>
                              <TableCell>{formatDateTime(h.effectiveAt)}</TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="discounts" className="space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Automatic discounts</CardTitle>
                <CardDescription>
                  Applied by default to eligible businesses — shown for visibility only, not assignable here
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Discount</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(automaticDiscounts.data ?? []).length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted">
                        No active automatic discounts
                      </TableCell>
                    </TableRow>
                  ) : (
                    (automaticDiscounts.data ?? []).map((d) => (
                      <TableRow key={d.id}>
                        <TableCell>
                          <p className="font-medium">{d.name}</p>
                          <p className="text-xs text-muted">{d.code}</p>
                        </TableCell>
                        <TableCell>{formatDiscountValue(d)}</TableCell>
                        <TableCell>{formatDurationType(d.durationType, d.recurrenceCount)}</TableCell>
                        <TableCell>
                          <AppStatusBadge status={d.status} />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Manual discount assignments</CardTitle>
                <CardDescription>Discounts explicitly assigned to this business</CardDescription>
              </div>
              <Button onClick={() => setAssignOpen(true)}>Assign manual discount</Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Discount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Assigned</TableHead>
                    <TableHead>Cycles left</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.discountAssignments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted">
                        No discount assignments
                      </TableCell>
                    </TableRow>
                  ) : (
                    data.discountAssignments.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell>
                          <p className="font-medium">{a.discount.name}</p>
                          <p className="text-xs text-muted">
                            {a.discount.code} · {formatApplicationMode(a.discount.applicationMode ?? 'MANUAL_ASSIGNMENT')}
                          </p>
                        </TableCell>
                        <TableCell>
                          <AppStatusBadge status={a.status} />
                        </TableCell>
                        <TableCell>{formatDate(a.assignedAt)}</TableCell>
                        <TableCell>{a.remainingCycles ?? '—'}</TableCell>
                        <TableCell>
                          {a.status === 'ACTIVE' ? (
                            <Button variant="secondary" size="sm" onClick={() => setRevokeId(a.id)}>
                              Revoke
                            </Button>
                          ) : null}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign manual discount</DialogTitle>
            <DialogDescription>Select an active manual-assignment discount. Automatic discounts cannot be assigned here.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Discount</Label>
              <Select value={selectedDiscountId} onValueChange={setSelectedDiscountId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select discount" />
                </SelectTrigger>
                <SelectContent>
                  {(manualDiscounts.data ?? []).map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name} ({d.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason (optional)</Label>
              <Input id="reason" value={assignReason} onChange={(e) => setAssignReason(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setAssignOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => void onAssign()} loading={assignMutation.isPending}>
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(revokeId)} onOpenChange={(open) => !open && setRevokeId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revoke assignment?</DialogTitle>
            <DialogDescription>This will stop the discount from applying on future billing events.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setRevokeId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => void onRevoke()} loading={revokeMutation.isPending}>
              Revoke
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
