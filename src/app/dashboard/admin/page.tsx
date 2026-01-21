'use client';

import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, where, doc, updateDoc } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

type UserApproval = {
    id: string;
    name?: string;
    firstName?: string;
    lastName?: string;
    email: string;
    status: string;
}

function UserApprovalTable({ users, type, onUpdate }: { users: UserApproval[] | null, type: 'vendors' | 'riders', onUpdate: () => void }) {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const handleUpdateStatus = async (userId: string, newStatus: 'active' | 'suspended') => {
        if (!firestore) return;
        setUpdatingId(userId);
        const userRef = doc(firestore, type, userId);
        try {
            await updateDoc(userRef, { status: newStatus });
            toast({
                title: "Status Updated",
                description: `The user has been ${newStatus}.`,
            });
            onUpdate();
        } catch (error) {
            console.error("Error updating status:", error);
            toast({
                variant: "destructive",
                title: "Update failed",
                description: "Could not update the user status.",
            });
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {users && users.length > 0 ? (
                    users.map((user) => (
                        <TableRow key={user.id}>
                            <TableCell>{user.name || `${user.firstName} ${user.lastName}`}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell className="text-right space-x-2">
                                <Button
                                    size="sm"
                                    onClick={() => handleUpdateStatus(user.id, 'active')}
                                    disabled={updatingId === user.id}
                                >
                                    {updatingId === user.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Approve
                                </Button>
                                <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleUpdateStatus(user.id, 'suspended')}
                                    disabled={updatingId === user.id}
                                >
                                     {updatingId === user.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Suspend
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={3} className="h-24 text-center">
                            No pending {type} found.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
        </Table>
    );
}


export default function AdminApprovalsPage() {
    const firestore = useFirestore();

    const pendingVendorsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'vendors'), where('status', '==', 'pending'));
    }, [firestore]);
    
    const pendingRidersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'riders'), where('status', '==', 'pending'));
    }, [firestore]);

    const { data: vendors, isLoading: vendorsLoading, error: vendorsError } = useCollection<UserApproval>(pendingVendorsQuery);
    const { data: riders, isLoading: ridersLoading, error: ridersError } = useCollection<UserApproval>(pendingRidersQuery);

    const isLoading = vendorsLoading || ridersLoading;
    
    // This is a simple way to force a re-fetch of the queries.
    const [updateCount, setUpdateCount] = useState(0);
    const forceUpdate = () => setUpdateCount(c => c + 1);


    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">User Approvals</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Manage New Accounts</CardTitle>
                    <CardDescription>Approve or suspend new vendor and rider accounts.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="vendors">
                        <TabsList>
                            <TabsTrigger value="vendors">Vendors</TabsTrigger>
                            <TabsTrigger value="riders">Riders</TabsTrigger>
                        </TabsList>
                        <TabsContent value="vendors">
                            {isLoading ? (
                                <div className="flex justify-center items-center h-40">
                                    <Loader2 className="h-8 w-8 animate-spin" />
                                </div>
                            ) : (
                                <UserApprovalTable users={vendors} type="vendors" onUpdate={forceUpdate} />
                            )}
                        </TabsContent>
                        <TabsContent value="riders">
                             {isLoading ? (
                                <div className="flex justify-center items-center h-40">
                                    <Loader2 className="h-8 w-8 animate-spin" />
                                </div>
                            ) : (
                                <UserApprovalTable users={riders} type="riders" onUpdate={forceUpdate} />
                            )}
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}
