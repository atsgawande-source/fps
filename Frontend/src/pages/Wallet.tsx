import React, { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { walletAPI } from '../services/api'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { 
  CurrencyRupeeIcon, 
  ArrowUpIcon, 
  ArrowDownIcon,
  ClockIcon 
} from '@heroicons/react/24/outline'

export const Wallet: React.FC = () => {
  const { user } = useAuth()
  const [balance, setBalance] = useState(0)
  const [transactions, setTransactions] = useState([])
  const [showTopUpForm, setShowTopUpForm] = useState(false)
  const [topUpAmount, setTopUpAmount] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    fetchBalance()
    fetchTransactions()
  }, [])

  const fetchBalance = async () => {
    try {
      const response = await walletAPI.getBalance()
      setBalance(response.data.balance)
    } catch (error) {
      console.error('Error fetching balance:', error)
    }
  }

  const fetchTransactions = async () => {
    try {
      const response = await walletAPI.getTransactions()
      setTransactions(response.data)
    } catch (error) {
      console.error('Error fetching transactions:', error)
    }
  }

  const handleTopUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // For demo purposes, we'll just add to balance
      const amount = parseFloat(topUpAmount)
      setBalance(prev => prev + amount)
      setTopUpAmount('')
      setShowTopUpForm(false)
      
      // In a real app, you would call an API to process the payment
      // await walletAPI.topUp({ amount })
      fetchTransactions()
    } catch (error) {
      console.error('Error topping up:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getTransactionIcon = (type: string) => {
    return type === 'credit' ? (
      <ArrowDownIcon className="h-5 w-5 text-green-500" />
    ) : (
      <ArrowUpIcon className="h-5 w-5 text-red-500" />
    )
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Wallet</h1>
        <div className="flex items-center space-x-4">
          <div className="bg-white rounded-lg p-4 shadow">
            <div className="flex items-center space-x-3">
              <CurrencyRupeeIcon className="h-8 w-8 text-indigo-600" />
              <div>
                <p className="text-sm text-gray-500">Current Balance</p>
                <p className="text-2xl font-bold">₹{balance}</p>
              </div>
            </div>
          </div>
          <Button onClick={() => setShowTopUpForm(true)}>
            <ArrowDownIcon className="h-5 w-5 mr-2" />
            Top Up
          </Button>
        </div>
      </div>

      {showTopUpForm && (
        <Card title="Top Up Wallet">
          <form onSubmit={handleTopUp} className="space-y-4">
            <Input
              label="Amount (₹)"
              name="amount"
              type="number"
              step="0.01"
              value={topUpAmount}
              onChange={(e) => setTopUpAmount(e.target.value)}
              required
              min="1"
            />
            <div className="flex justify-end space-x-2">
              <Button type="button" variant="secondary" onClick={() => setShowTopUpForm(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Processing...' : 'Top Up'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card title="Transaction History">
        <div className="space-y-4">
          {transactions.map((transaction: any) => (
            <div key={transaction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                {getTransactionIcon(transaction.transaction_type)}
                <div>
                  <p className="font-medium">{transaction.description}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(transaction.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-semibold ${
                  transaction.transaction_type === 'credit' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {transaction.transaction_type === 'credit' ? '+' : '-'}₹{transaction.amount}
                </p>
              </div>
            </div>
          ))}
          
          {transactions.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <ClockIcon className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p>No transactions yet</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}