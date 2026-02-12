import React, { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { serviceAPI, walletAPI } from '../services/api'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { 
  PlusIcon, 
  DocumentTextIcon, 
  ClockIcon, 
  CheckCircleIcon,
  XCircleIcon,
  CurrencyRupeeIcon
} from '@heroicons/react/24/outline'

export const Services: React.FC = () => {
  const { user } = useAuth()
  const [services, setServices] = useState([])
  const [myRequests, setMyRequests] = useState([])
  const [assignedServices, setAssignedServices] = useState([])
  const [balance, setBalance] = useState(0)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [formData, setFormData] = useState({
    service_name: '',
    description: '',
    amount: '',
  })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    fetchServices()
    fetchMyRequests()
    if (user?.role !== 'user') {
      fetchAssignedServices()
    }
    fetchBalance()
  }, [user])

  const fetchServices = async () => {
    try {
      const response = await serviceAPI.getAll()
      setServices(response.data)
    } catch (error) {
      console.error('Error fetching services:', error)
    }
  }

  const fetchMyRequests = async () => {
    try {
      const response = await serviceAPI.getMyRequests()
      setMyRequests(response.data)
    } catch (error) {
      console.error('Error fetching my requests:', error)
    }
  }

  const fetchAssignedServices = async () => {
    try {
      const response = await serviceAPI.getAssigned()
      setAssignedServices(response.data)
    } catch (error) {
      console.error('Error fetching assigned services:', error)
    }
  }

  const fetchBalance = async () => {
    try {
      const response = await walletAPI.getBalance()
      setBalance(response.data.balance)
    } catch (error) {
      console.error('Error fetching balance:', error)
    }
  }

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      await serviceAPI.create({
        ...formData,
        amount: parseFloat(formData.amount),
      })
      setShowCreateForm(false)
      setFormData({ service_name: '', description: '', amount: '' })
      fetchServices()
      fetchMyRequests()
      fetchBalance()
    } catch (error) {
      console.error('Error creating service:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAssignService = async (id: number) => {
    try {
      await serviceAPI.assign(id)
      fetchServices()
      fetchAssignedServices()
    } catch (error) {
      console.error('Error assigning service:', error)
    }
  }

  const handleCompleteService = async (id: number, data: string) => {
    try {
      await serviceAPI.complete(id, { data })
      fetchServices()
      fetchAssignedServices()
      fetchBalance()
    } catch (error) {
      console.error('Error completing service:', error)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <ClockIcon className="h-5 w-5 text-yellow-500" />
      case 'accepted': return <CheckCircleIcon className="h-5 w-5 text-blue-500" />
      case 'completed': return <CheckCircleIcon className="h-5 w-5 text-green-500" />
      case 'rejected': return <XCircleIcon className="h-5 w-5 text-red-500" />
      default: return <ClockIcon className="h-5 w-5 text-gray-500" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Services</h1>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-sm text-gray-500">Wallet Balance</p>
            <p className="text-lg font-semibold">₹{balance}</p>
          </div>
          {user?.role === 'user' && (
            <Button onClick={() => setShowCreateForm(true)}>
              <PlusIcon className="h-5 w-5 mr-2" />
              Create Request
            </Button>
          )}
        </div>
      </div>

      {showCreateForm && (
        <Card title="Create Service Request">
          <form onSubmit={handleCreateService} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Service Name"
                name="service_name"
                value={formData.service_name}
                onChange={(e) => setFormData({ ...formData, service_name: e.target.value })}
                required
              />
              <Input
                label="Amount (₹)"
                name="amount"
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
              />
            </div>
            <Input
              label="Description"
              name="description"
              type="textarea"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
            <div className="flex justify-end space-x-2">
              <Button type="button" variant="secondary" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Creating...' : 'Create Request'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Service Requests">
          <div className="space-y-4">
            {services.map((service: any) => (
              <div key={service.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(service.status)}
                    <div>
                      <h3 className="font-medium">{service.service_name}</h3>
                      <p className="text-sm text-gray-500">{service.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">₹{service.amount}</p>
                    <p className="text-sm text-gray-500 capitalize">{service.status}</p>
                  </div>
                </div>
                {user?.role !== 'user' && service.status === 'pending' && (
                  <div className="mt-4 flex justify-end">
                    <Button size="sm" onClick={() => handleAssignService(service.id)}>
                      Assign to Me
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card title="My Requests">
          <div className="space-y-4">
            {myRequests.map((service: any) => (
              <div key={service.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(service.status)}
                    <div>
                      <h3 className="font-medium">{service.service_name}</h3>
                      <p className="text-sm text-gray-500">{service.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">₹{service.amount}</p>
                    <p className="text-sm text-gray-500 capitalize">{service.status}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {user?.role !== 'user' && (
        <Card title="Assigned Services">
          <div className="space-y-4">
            {assignedServices.map((service: any) => (
              <div key={service.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(service.status)}
                    <div>
                      <h3 className="font-medium">{service.service_name}</h3>
                      <p className="text-sm text-gray-500">{service.description}</p>
                      <p className="text-sm text-gray-500">Requested by: {service.user?.full_name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">₹{service.amount}</p>
                    <p className="text-sm text-gray-500 capitalize">{service.status}</p>
                  </div>
                </div>
                {service.status === 'accepted' && (
                  <div className="mt-4">
                    <Input
                      label="Service Data"
                      name="data"
                      type="textarea"
                      placeholder="Enter the service data..."
                    />
                    <div className="mt-2 flex justify-end">
                      <Button size="sm" onClick={() => handleCompleteService(service.id, 'sample data')}>
                        Mark as Completed
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}