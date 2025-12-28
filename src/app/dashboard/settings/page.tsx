'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState, useMemo } from 'react';

const commonSchema = {
  email: z.string().email(),
  phone: z.string().optional(),
};

const vendorSchema = z.object({
  ...commonSchema,
  name: z.string().min(1, 'Store name is required.'),
  description: z.string().optional(),
  address: z.string().optional(),
});

const personSchema = z.object({
  ...commonSchema,
  firstName: z.string().min(1, 'First name is required.'),
  lastName: z.string().min(1, 'Last name is required.'),
  address: z.string().optional(),
});

const riderSchema = personSchema.extend({
  vehicleType: z.string().min(1, 'Vehicle type is required.'),
});

type VendorData = z.infer<typeof vendorSchema>;
type CustomerData = z.infer<typeof personSchema>;
type RiderData = z.infer<typeof riderSchema>;

export default function SettingsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [role, setRole] = useState<'vendor' | 'customer' | 'rider' | null>(null);
  const [loadingRole, setLoadingRole] = useState(true);

  // Determine user role
  useEffect(() => {
    if (!user || !firestore) return;
    const findRole = async () => {
      const collections = {
        vendor: 'vendors',
        customer: 'customers',
        rider: 'riders',
      };
      for (const [role, collection] of Object.entries(collections)) {
        const docRef = doc(firestore, collection, user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setRole(role as 'vendor' | 'customer' | 'rider');
          setLoadingRole(false);
          return;
        }
      }
      setLoadingRole(false);
    };
    findRole();
  }, [user, firestore]);

  const docRef = useMemoFirebase(() => {
    if (!user || !firestore || !role) return null;
    return doc(firestore, `${role}s`, user.uid);
  }, [user, firestore, role]);

  const { data, isLoading } = useDoc(docRef);

  const formSchema = useMemo(() => {
    if (role === 'vendor') return vendorSchema;
    if (role === 'rider') return riderSchema;
    return personSchema; // Default to customer
  }, [role]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
        email: '',
        phone: '',
        name: '',
        description: '',
        address: '',
        firstName: '',
        lastName: '',
        vehicleType: '',
    }
  });

  useEffect(() => {
    if (data) {
      form.reset(data);
    }
  }, [data, form]);

  const onSubmit = (values: VendorData | CustomerData | RiderData) => {
    if (!docRef) return;
    setDocumentNonBlocking(docRef, values, { merge: true });
    toast({
      title: 'Success!',
      description: 'Your settings have been saved.',
    });
  };

  const isFormSubmitting = form.formState.isSubmitting;

  if (loadingRole || isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!role) {
    return <div>Could not determine your user role.</div>;
  }
  
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle>Your Account Settings</CardTitle>
          <CardDescription>
            Manage your profile information.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {role === 'vendor' && (
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Store Name</FormLabel>
                      <FormControl>
                        <Input placeholder="My Awesome Store" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {(role === 'customer' || role === 'rider') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>First Name</FormLabel>
                          <FormControl>
                            <Input placeholder="John" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Last Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </div>
              )}
               <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="m@example.com" {...field} disabled />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="(123) 456-7890" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input placeholder="123 Main St, Anytown USA" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {role === 'vendor' && (
                 <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Store Description</FormLabel>
                        <FormControl>
                        <Input placeholder="The best food in town!" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              )}
               {role === 'rider' && (
                <FormField
                    control={form.control}
                    name="vehicleType"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Vehicle Type</FormLabel>
                        <FormControl>
                        <Input placeholder="Motorcycle" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              )}
              <Button type="submit" disabled={isFormSubmitting}>
                {isFormSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
