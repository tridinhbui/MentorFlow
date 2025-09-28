'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

interface MenteeProfile {
  id: string;
  careerTrack: string;
  currentCompany?: string;
  currentPosition?: string;
  targetCompany?: string;
  targetPosition?: string;
  careerGoals?: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

interface Milestone {
  id: string;
  title: string;
  description: string;
  status: string;
  dueDate: string;
  completedDate?: string;
}

export default function MenteeDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<MenteeProfile | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role !== 'mentee') {
      router.push('/login');
      return;
    }

    fetchData();
  }, [user, router]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      
      // Try to fetch mentee profile
      try {
        const profileResponse = await api.get('/mentees/profile');
        setProfile(profileResponse.data);
        
        // Fetch milestones if profile exists
        const milestonesResponse = await api.get(`/milestones/mentee/${profileResponse.data.id}`);
        setMilestones(milestonesResponse.data);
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
    router.push('/mentee/profile/create');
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
              <p className="text-sm text-gray-600">Mentee Dashboard</p>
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
                Complete Your Profile
              </h2>
              <p className="text-gray-600 mb-8">
                To get started with MentorFlow, please create your mentee profile.
                This will help us match you with the right mentor and track your progress.
              </p>
              <Button onClick={handleCreateProfile} size="lg">
                Create Profile
              </Button>
            </div>
          </div>
        ) : (
          // Profile exists - show dashboard
          <div className="space-y-6">
            {/* Profile Summary */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Profile Overview
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Career Track</p>
                    <p className="text-sm text-gray-900">{profile.careerTrack}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Current Position</p>
                    <p className="text-sm text-gray-900">
                      {profile.currentPosition || 'Not specified'} 
                      {profile.currentCompany && ` at ${profile.currentCompany}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Target Position</p>
                    <p className="text-sm text-gray-900">
                      {profile.targetPosition || 'Not specified'}
                      {profile.targetCompany && ` at ${profile.targetCompany}`}
                    </p>
                  </div>
                </div>
                {profile.careerGoals && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-500">Career Goals</p>
                    <p className="text-sm text-gray-900">{profile.careerGoals}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Milestones */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    My Milestones
                  </h3>
                  <Button size="sm">
                    Add Milestone
                  </Button>
                </div>
                
                {milestones.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">
                    No milestones yet. Create your first milestone to start tracking your progress!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {milestones.map((milestone) => (
                      <div key={milestone.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium text-gray-900">{milestone.title}</h4>
                            <p className="text-sm text-gray-600 mt-1">{milestone.description}</p>
                            <p className="text-xs text-gray-500 mt-2">
                              Due: {new Date(milestone.dueDate).toLocaleDateString()}
                            </p>
                          </div>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            milestone.status === 'completed' 
                              ? 'bg-green-100 text-green-800'
                              : milestone.status === 'in_progress'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {milestone.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                <span className="text-sm font-medium">Update Profile</span>
                <span className="text-xs text-gray-500 mt-1">Edit your information</span>
              </Button>
              <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                <span className="text-sm font-medium">Log Progress</span>
                <span className="text-xs text-gray-500 mt-1">Weekly update</span>
              </Button>
              <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                <span className="text-sm font-medium">Upload Documents</span>
                <span className="text-xs text-gray-500 mt-1">CV, Cover Letter</span>
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
