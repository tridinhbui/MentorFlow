'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

interface MentorProfile {
  id: string;
  company: string;
  position: string;
  yearsOfExperience: number;
  expertiseAreas: string[];
  bio?: string;
  mentees: any[];
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

interface DashboardStats {
  totalMentees: number;
  totalMilestones: number;
  completedMilestones: number;
  milestoneCompletionRate: number;
  totalProgressLogs: number;
  totalJobApplications: number;
}

export default function MentorDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<MentorProfile | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [mentees, setMentees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role !== 'mentor') {
      router.push('/login');
      return;
    }

    fetchData();
  }, [user, router]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      
      // Try to fetch mentor profile
      try {
        const profileResponse = await api.get('/mentors/profile');
        setProfile(profileResponse.data);
        
        // Fetch dashboard stats
        const statsResponse = await api.get('/mentors/dashboard/stats');
        setStats(statsResponse.data);

        // Fetch all mentees for browsing
        const menteesResponse = await api.get('/mentees');
        setMentees(menteesResponse.data);
      } catch (profileError: any) {
        if (profileError.response?.status === 404) {
          // Profile doesn't exist yet
          setProfile(null);
        } else {
          throw profileError;
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProfile = () => {
    router.push('/mentor/profile/create');
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">MentorFlow</h1>
              <p className="text-sm text-gray-600">Mentor Dashboard</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Welcome, {user?.firstName} {user?.lastName}
              </span>
              <Button onClick={handleLogout} variant="outline">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4">
            <div className="text-sm text-red-700">{error}</div>
          </div>
        )}

        {!profile ? (
          // No profile created yet
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Complete Your Mentor Profile
              </h2>
              <p className="text-gray-600 mb-8">
                To get started as a mentor, please create your profile.
                This will help mentees find you and understand your expertise.
              </p>
              <Button onClick={handleCreateProfile} size="lg">
                Create Profile
              </Button>
            </div>
          </div>
        ) : (
          // Profile exists - show dashboard
          <div className="space-y-6">
            {/* Stats Cards */}
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-medium">{stats.totalMentees}</span>
                        </div>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Total Mentees</dt>
                          <dd className="text-lg font-medium text-gray-900">{stats.totalMentees}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-medium">{stats.completedMilestones}</span>
                        </div>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Completed Milestones</dt>
                          <dd className="text-lg font-medium text-gray-900">{stats.completedMilestones}/{stats.totalMilestones}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-medium">{Math.round(stats.milestoneCompletionRate)}</span>
                        </div>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Completion Rate</dt>
                          <dd className="text-lg font-medium text-gray-900">{Math.round(stats.milestoneCompletionRate)}%</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-medium">{stats.totalJobApplications}</span>
                        </div>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Job Applications</dt>
                          <dd className="text-lg font-medium text-gray-900">{stats.totalJobApplications}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* My Mentees */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  My Mentees
                </h3>
                
                {profile.mentees.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">
                    You don't have any assigned mentees yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {profile.mentees.map((mentee: any) => (
                      <div key={mentee.id} className="border rounded-lg p-4">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium text-gray-700">
                                {mentee.user.firstName[0]}{mentee.user.lastName[0]}
                              </span>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-900">
                              {mentee.user.firstName} {mentee.user.lastName}
                            </h4>
                            <p className="text-sm text-gray-500">{mentee.careerTrack}</p>
                          </div>
                        </div>
                        <div className="mt-3">
                          <Button size="sm" variant="outline" className="w-full">
                            View Progress
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Available Mentees */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Available Mentees
                </h3>
                
                {mentees.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">
                    No mentees available at the moment.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {mentees.slice(0, 6).map((mentee: any) => (
                      <div key={mentee.id} className="border rounded-lg p-4">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium text-blue-700">
                                {mentee.user.firstName[0]}{mentee.user.lastName[0]}
                              </span>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-900">
                              {mentee.user.firstName} {mentee.user.lastName}
                            </h4>
                            <p className="text-sm text-gray-500">{mentee.careerTrack}</p>
                            {mentee.targetPosition && (
                              <p className="text-xs text-gray-400">Target: {mentee.targetPosition}</p>
                            )}
                          </div>
                        </div>
                        <div className="mt-3">
                          <Button size="sm" className="w-full">
                            View Details
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
