import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from "@/components/common/PageHeader.tsx";

export default function Dashboard() {
    const [user, setUser] = useState<any>(null)
    const navigate = useNavigate()

    useEffect(() => {
        // Check if user is logged in
        const userData = localStorage.getItem('user')
        if (!userData) {
            // If not logged in, redirect to home page
            navigate('/')
            return
        }

        setUser(JSON.parse(userData))
    }, [navigate])

    if (!user) {
        return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
            Loading...
        </div>
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            {/* Reusable PageHeader - automatically shows logout for authenticated users */}
            <PageHeader />

            {/* Dashboard Content */}
            <div className="container mx-auto px-6 py-8">
                <h2 className="text-3xl font-bold mb-6">Welcome to your Dashboard!</h2>

                <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
                    <h3 className="text-xl font-semibold mb-4">Your Information</h3>
                    <div className="space-y-2">
                        <p><strong>Username:</strong> {user.username}</p>
                        <p><strong>Name:</strong> {user.first_name} {user.last_name}</p>
                        <p><strong>Email:</strong> {user.email}</p>
                        {user.phone_number && <p><strong>Phone:</strong> {user.phone_number}</p>}
                        <p><strong>Member since:</strong> {new Date(user.created_at).toLocaleDateString()}</p>
                    </div>
                </div>
            </div>
        </div>
    )
}