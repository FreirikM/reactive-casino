import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/common/PageHeader'

interface HomeProps {
    onLoginClick: () => void
    onRegisterClick: () => void
}

export default function Home({ onLoginClick, onRegisterClick }: HomeProps) {
    const [backendStatus, setBackendStatus] = useState<string>('Checking...')
    const [backendMessage, setBackendMessage] = useState<string>('')
    const [databaseStatus, setDatabaseStatus] = useState<string>('Checking...')
    const [databaseMessage, setDatabaseMessage] = useState<string>('')

    useEffect(() => {
        // Test backend connection
        fetch('http://localhost:4000/api/health')
            .then(res => res.json())
            .then(data => {
                setBackendStatus('✅ Ühendatud')
                setBackendMessage(data.timestamp)
            })
            .catch(err => {
                setBackendStatus('❌ Ühendus ebaõnnestus')
                setBackendMessage(err.message)
            })

        // Test database connection
        fetch('http://localhost:4000/api/database/test')
            .then(res => res.json())
            .then(data => {
                if (data.status === 'connected') {
                    setDatabaseStatus('✅ Ühendatud')
                    setDatabaseMessage(data.message)
                } else {
                    setDatabaseStatus('❌ Ühendus ebaõnnestus')
                    setDatabaseMessage(data.message)
                }
            })
            .catch(err => {
                setDatabaseStatus('❌ Ebaõnnestus')
                setDatabaseMessage(err.message)
            })
    }, [])

    return (
        <div>
            <PageHeader onLoginClick={onLoginClick} onRegisterClick={onRegisterClick} />

            <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-6">
                <div className="bg-gray-800 p-8 rounded-lg shadow-xl max-w-md w-full">
                    <h1 className="text-3xl font-bold mb-6 text-center">🔧 Ühenduse test!</h1>

                    <div className="space-y-4 mb-6">
                        {/* Backend Status */}
                        <div className="bg-gray-700 p-4 rounded">
                            <h2 className="font-semibold mb-2">Backend API</h2>
                            <p className="text-lg">{backendStatus}</p>
                            <p className="text-sm text-gray-400 mt-1">{backendMessage}</p>
                        </div>

                        {/* Database Status */}
                        <div className="bg-gray-700 p-4 rounded">
                            <h2 className="font-semibold mb-2">Andmebaas (Supabase)</h2>
                            <p className="text-lg">{databaseStatus}</p>
                            <p className="text-sm text-gray-400 mt-1">{databaseMessage}</p>
                        </div>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="border-t border-gray-600 pt-6">
                        <h2 className="font-semibold mb-4 text-center">🎮 Navigeeri mängudesse</h2>
                        <div className="grid grid-cols-3 gap-3">
                            <Link
                                to="/slots"
                                className="bg-purple-600 hover:bg-purple-700 py-3 rounded text-center font-semibold transition-colors"
                            >
                                🎰 Slots
                            </Link>
                            <Link
                                to="/blackjack"
                                className="bg-green-600 hover:bg-green-700 py-3 rounded text-center font-semibold transition-colors"
                            >
                                🃏 Blackjack
                            </Link>
                            <Link
                                to="/rulett"
                                className="bg-red-600 hover:bg-red-700 py-3 rounded text-center font-semibold transition-colors"
                            >
                                🎡 Roulette
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}