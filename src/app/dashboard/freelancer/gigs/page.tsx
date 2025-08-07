'use client'

import { useEffect, useState } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import toast from 'react-hot-toast'
import { AnimatedLayout } from '@/components/AnimatedLayout'

type PriceTier = {
  name: string
  description: string
  price: number
  token: string
  deliveryDays: number
}

type Gig = {
  id: number
  title: string
  description: string
  acceptedTokens: string[]
  priceTiers: PriceTier[]
  freelancer: { walletAddress: string }
}

export default function FreelancerGigsPage() {
  const { publicKey } = useWallet()
  const [gigs, setGigs] = useState<Gig[]>([])

  useEffect(() => {
    if (!publicKey) return
    const fetchGigs = async () => {
      const res = await fetch(`/api/freelancer/gigs?walletAddress=${publicKey.toString()}`)
      const data = await res.json()
      if (res.ok) {
        setGigs(data)
      } else {
        toast.error('Failed to load gigs')
      }
    }
    fetchGigs()
  }, [publicKey])

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this gig?')) return
    const res = await fetch(`/api/freelancer/gigs/delete/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setGigs((prev) => prev.filter((g) => g.id !== id))
      toast.success('Gig deleted')
    } else {
      toast.error('Failed to delete gig')
    }
  }

  return (
    <AnimatedLayout>
      <div className="max-w-4xl mx-auto p-6 text-white">
        <h1 className="text-2xl font-bold mb-6">My Gigs</h1>
        {gigs.length === 0 ? (
          <p>No gigs created yet.</p>
        ) : (
          <ul className="space-y-4">
            {gigs.map((gig) => (
              <li
                key={gig.id}
                className="border p-4 rounded-lg bg-gray-900 flex justify-between items-center"
              >
                <div>
                  <h2 className="text-lg font-semibold">{gig.title}</h2>
                  <p className="text-sm">{gig.description}</p>
                </div>
                <button
                  onClick={() => handleDelete(gig.id)}
                  className="px-3 py-1 rounded bg-red-600 hover:bg-red-700"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AnimatedLayout>
  )
}
