import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Database, Activity } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useEffect } from "react";

interface PostgreSQLUser {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  userType: string;
  createdAt: string;
  updatedAt: string;
}

interface MongoUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  createdAt: string;
  updatedAt: string;
}

interface MongoDBResponse {
  connected: boolean;
  userCount: number;
  users: MongoUser[];
}

export default function UsersPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You need to be logged in to view users. Redirecting...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: postgresUsers = [], isLoading: postgresLoading } = useQuery<PostgreSQLUser[]>({
    queryKey: ['/api/users'],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: mongoData, isLoading: mongoLoading } = useQuery<MongoDBResponse>({
    queryKey: ['/api/mongodb/users'],
    retry: false,
    enabled: isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-white animate-pulse" />
          </div>
          <div className="text-lg text-gray-600">Loading user data...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Medical Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <svg className="w-full h-full" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="medical-cross" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <g fill="#3B82F6">
                <rect x="8" y="2" width="4" height="16"/>
                <rect x="2" y="8" width="16" height="4"/>
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#medical-cross)"/>
        </svg>
      </div>

      <div className="relative bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-semibold text-gray-900">User Management</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <a href="/" className="text-sm text-gray-600 hover:text-gray-900">← Back to Dashboard</a>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8 relative">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12 px-8 rounded-2xl shadow-lg mb-8">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <Database className="w-8 h-8 text-white" />
                </div>
              </div>
              <h1 className="text-4xl font-bold mb-3">Dual Database System</h1>
              <p className="text-blue-100 text-lg">Users registered in both PostgreSQL and MongoDB for comprehensive data management</p>
              <div className="flex items-center justify-center mt-6 space-x-8">
                <div className="text-center">
                  <div className="text-2xl font-bold">{postgresUsers.length}</div>
                  <div className="text-sm text-blue-100">PostgreSQL</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{mongoData?.userCount || 0}</div>
                  <div className="text-sm text-blue-100">MongoDB</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{mongoData?.connected ? "✓" : "✗"}</div>
                  <div className="text-sm text-blue-100">Connected</div>
                </div>
              </div>
            </div>
          </div>

          <Tabs defaultValue="postgresql" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="postgresql" className="flex items-center gap-2">
                <Database className="w-4 h-4" />
                PostgreSQL Users ({postgresUsers.length})
              </TabsTrigger>
              <TabsTrigger value="mongodb" className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                MongoDB Users ({mongoData?.userCount || 0})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="postgresql" className="space-y-6">
              <Card className="overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                      <Database className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl text-gray-900">PostgreSQL Database</CardTitle>
                      <p className="text-gray-600">Primary user storage with authentication and medical data</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  {postgresLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading PostgreSQL users...</p>
                    </div>
                  ) : postgresUsers.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No users found in PostgreSQL</p>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {postgresUsers.map((user) => (
                        <div key={user.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <Users className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">
                                {user.firstName && user.lastName 
                                  ? `${user.firstName} ${user.lastName}` 
                                  : user.email}
                              </div>
                              <div className="text-sm text-gray-600">{user.email}</div>
                              <div className="text-xs text-gray-500">
                                ID: {user.id} • Joined: {new Date(user.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant={user.userType === 'doctor' ? 'default' : 'secondary'}>
                              {user.userType}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="mongodb" className="space-y-6">
              <Card className="overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 border-b">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                      <Activity className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl text-gray-900">MongoDB Database</CardTitle>
                      <p className="text-gray-600">Secondary storage for analytics and backup</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  {!mongoData?.connected ? (
                    <div className="text-center py-8">
                      <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Database className="w-6 h-6 text-red-600" />
                      </div>
                      <p className="text-red-600 font-medium">MongoDB Not Connected</p>
                      <p className="text-gray-600 text-sm mt-2">
                        MongoDB is not available. Users are still being saved to PostgreSQL.
                      </p>
                    </div>
                  ) : mongoLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading MongoDB users...</p>
                    </div>
                  ) : mongoData.users.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No users found in MongoDB</p>
                      <p className="text-sm text-gray-500 mt-2">
                        New user registrations will appear here
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {mongoData.users.map((user) => (
                        <div key={user.id} className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                              <Users className="w-5 h-5 text-green-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">
                                {user.firstName && user.lastName 
                                  ? `${user.firstName} ${user.lastName}` 
                                  : user.email}
                              </div>
                              <div className="text-sm text-gray-600">{user.email}</div>
                              <div className="text-xs text-gray-500">
                                ID: {user.id} • Joined: {new Date(user.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="border-green-300 text-green-700">
                              MongoDB
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}