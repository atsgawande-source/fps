import React from 'react'
import { useAuth } from '../hooks/useAuth'
import { Card } from '../components/ui/Card'
import { 
  UserGroupIcon, 
  DocumentTextIcon, 
  WalletIcon,
  Cog6ToothIcon 
} from '@heroicons/react/24/outline'

export const Dashboard: React.FC = () => {
  const { user } = useAuth()

  const stats = [
    { name: 'Total Services', value: '12', icon: DocumentTextIcon, color: 'indigo' },
    { name: 'Wallet Balance', value: '₹5,000', icon: WalletIcon, color: 'green' },
    { name: 'Completed', value: '8', icon: DocumentTextIcon, color: 'blue' },
    { name: 'Pending', value: '4', icon: DocumentTextIcon, color: 'orange' },
  ]

  const adminStats = [
    { name: 'Total Users', value: '25', icon: UserGroupIcon, color: 'purple' },
    { name: 'Total Staff', value: '5', icon: UserGroupIcon, color: 'pink' },
    { name: 'Total Revenue', value: '₹25,000', icon: WalletIcon, color: 'emerald' },
    { name: 'Settings', value: 'Configure', icon: Cog6ToothIcon, color: 'gray' },
  ]

  const staffStats = [
    { name: 'Assigned Tasks', value: '5', icon: DocumentTextIcon, color: 'blue' },
    { name: 'Completed', value: '12', icon: DocumentTextIcon, color: 'green' },
    { name: 'Pending', value: '3', icon: DocumentTextIcon, color: 'orange' },
    { name: 'Earnings', value: '₹1,200', icon: WalletIcon, color: 'emerald' },
  ]

  const getStatColorClasses = (color: string) => {
    const colorMap = {
      indigo: 'bg-indigo-100 text-indigo-600 border-indigo-200',
      green: 'bg-green-100 text-green-600 border-green-200',
      blue: 'bg-blue-100 text-blue-600 border-blue-200',
      orange: 'bg-orange-100 text-orange-600 border-orange-200',
      purple: 'bg-purple-100 text-purple-600 border-purple-200',
      pink: 'bg-pink-100 text-pink-600 border-pink-200',
      emerald: 'bg-emerald-100 text-emerald-600 border-emerald-200',
      gray: 'bg-gray-100 text-gray-600 border-gray-200',
    }
    return colorMap[color as keyof typeof colorMap] || colorMap.indigo
  }

  const getStats = () => {
    if (user?.role === 'admin') return adminStats
    if (user?.role === 'staff') return staffStats
    return stats
  }

  return (
    <div className="space-y-8">
      <div>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
              <p className="mt-1 text-sm text-gray-600">
                Welcome back, {user?.full_name} • {user?.role === 'admin' ? 'Administrator' : user?.role === 'staff' ? 'Staff Member' : 'Customer'}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                user?.role === 'admin' 
                  ? 'bg-purple-100 text-purple-800' 
                  : user?.role === 'staff'
                  ? 'bg-orange-100 text-orange-800'
                  : 'bg-blue-100 text-blue-800'
              }`}>
                {user?.role === 'admin' ? 'Admin' : user?.role === 'staff' ? 'Staff' : 'User'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {getStats().map((stat) => {
            const Icon = stat.icon
            const colorClasses = getStatColorClasses(stat.color)
            
            return (
              <Card key={stat.name} className="hover:shadow-lg transition-shadow duration-300">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`w-16 h-16 ${colorClasses} rounded-xl flex items-center justify-center shadow-sm`}>
                        <Icon className="h-8 w-8" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">{stat.name}</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="hover:shadow-lg transition-shadow duration-300">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
                <button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                  View All
                </button>
              </div>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                      <DocumentTextIcon className="h-6 w-6 text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Service Request #123</p>
                      <p className="text-sm text-gray-500">Completed successfully</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-gray-500">2 hours ago</span>
                    <div className="mt-1">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Completed
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <WalletIcon className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Wallet Top-up</p>
                      <p className="text-sm text-gray-500">Added funds to wallet</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-gray-500">1 day ago</span>
                    <div className="mt-1">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        +₹1,000
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                      <DocumentTextIcon className="h-6 w-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Service Request #124</p>
                      <p className="text-sm text-gray-500">Awaiting approval</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-gray-500">3 hours ago</span>
                    <div className="mt-1">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                        Pending
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="hover:shadow-lg transition-shadow duration-300">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Quick Actions</h2>
                <span className="text-sm text-gray-500">Get things done faster</span>
              </div>
              <div className="space-y-4">
                <button className="w-full text-left p-6 border-2 border-gray-200 rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-300 group">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center group-hover:bg-indigo-200 transition-colors duration-300">
                        <DocumentTextIcon className="h-6 w-6 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 group-hover:text-indigo-700 transition-colors duration-300">
                          Create Service Request
                        </p>
                        <p className="text-sm text-gray-500 mt-1">Submit a new service request</p>
                      </div>
                    </div>
                    <div className="transform group-hover:translate-x-1 transition-transform duration-300">
                      <svg className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </button>

                <button className="w-full text-left p-6 border-2 border-gray-200 rounded-xl hover:border-green-300 hover:bg-green-50 transition-all duration-300 group">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center group-hover:bg-green-200 transition-colors duration-300">
                        <WalletIcon className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 group-hover:text-green-700 transition-colors duration-300">
                          View Wallet
                        </p>
                        <p className="text-sm text-gray-500 mt-1">Check your balance and transactions</p>
                      </div>
                    </div>
                    <div className="transform group-hover:translate-x-1 transition-transform duration-300">
                      <svg className="w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </button>

                {user?.role === 'admin' && (
                  <button className="w-full text-left p-6 border-2 border-gray-200 rounded-xl hover:border-purple-300 hover:bg-purple-50 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center group-hover:bg-purple-200 transition-colors duration-300">
                          <Cog6ToothIcon className="h-6 w-6 text-purple-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 group-hover:text-purple-700 transition-colors duration-300">
                            System Settings
                          </p>
                          <p className="text-sm text-gray-500 mt-1">Configure system parameters</p>
                        </div>
                      </div>
                      <div className="transform group-hover:translate-x-1 transition-transform duration-300">
                        <svg className="w-5 h-5 text-gray-400 group-hover:text-purple-600 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </button>
                )}
              </div>
            </div>
          </Card>
        </div>
    </div>
  )
}
