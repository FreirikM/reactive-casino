'use client'

import { useState, useEffect } from 'react'
import Image from "next/image"

export default function Home() {
    const [spinning, setSpinning] = useState(false)
    const [balance, setBalance] = useState(1000)
    const [recentWins, setRecentWins] = useState<number[]>([])

    // Simulated slot machine
    const spinSlot = () => {
        if (spinning) return

        setSpinning(true)
        const bet = 10
        setBalance(prev => prev - bet)

        setTimeout(() => {
            const win = Math.random() > 0.5 ? bet * (Math.floor(Math.random() * 5) + 1) : 0
            if (win > 0) {
                setBalance(prev => prev + win)
                setRecentWins(prev => [win, ...prev.slice(0, 4)])
            }
            setSpinning(false)
        }, 2000)
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-black text-white">
            {/* Header */}
            <header className="border-b border-purple-500/30 backdrop-blur-sm bg-black/20">
                <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-2xl">
                            🎰
                        </div>
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                            Royal Casino
                        </h1>
                    </div>

                    <nav className="hidden md:flex gap-6">
                        <a href="#games" className="hover:text-yellow-400 transition-colors">Games</a>
                        <a href="#slots" className="hover:text-yellow-400 transition-colors">Slots</a>
                        <a href="#live" className="hover:text-yellow-400 transition-colors">Live Casino</a>
                        <a href="#promotions" className="hover:text-yellow-400 transition-colors">Promotions</a>
                    </nav>

                    <div className="flex items-center gap-4">
                        <div className="bg-yellow-500/20 border border-yellow-500 rounded-full px-4 py-2 font-bold">
                            💰 ${balance}
                        </div>
                        <button className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black font-bold px-6 py-2 rounded-full transition-all transform hover:scale-105">
                            Sign Up
                        </button>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="container mx-auto px-6 py-16 text-center">
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-5xl md:text-7xl font-black mb-6 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent animate-pulse">
                        WIN BIG TODAY!
                    </h2>
                    <p className="text-xl md:text-2xl text-purple-200 mb-8">
                        Join thousands of winners. Play the best casino games online.
                    </p>

                    {/* Interactive Demo Slot */}
                    <div className="bg-gradient-to-br from-purple-800/50 to-indigo-900/50 backdrop-blur-md border-2 border-yellow-500/30 rounded-3xl p-8 max-w-md mx-auto mb-8 shadow-2xl">
                        <div className="mb-6">
                            <div className="flex justify-center gap-4 mb-6">
                                {[1, 2, 3].map((i) => (
                                    <div
                                        key={i}
                                        className={`w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center text-4xl shadow-lg ${
                                            spinning ? 'animate-spin' : ''
                                        }`}
                                    >
                                        {spinning ? '🎲' : ['🍒', '💎', '⭐'][Math.floor(Math.random() * 3)]}
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={spinSlot}
                                disabled={spinning || balance < 10}
                                className={`w-full py-4 rounded-full font-bold text-lg transition-all transform ${
                                    spinning || balance < 10
                                        ? 'bg-gray-600 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 hover:scale-105 shadow-lg'
                                }`}
                            >
                                {spinning ? '🎰 SPINNING...' : '🎰 SPIN ($10)'}
                            </button>
                        </div>

                        {recentWins.length > 0 && (
                            <div className="text-left">
                                <p className="text-sm text-purple-300 mb-2">Recent Wins:</p>
                                <div className="space-y-1">
                                    {recentWins.map((win, i) => (
                                        <div key={i} className="text-yellow-400 font-bold animate-pulse">
                                            🎉 +${win}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-4 justify-center">
                        <button className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black font-bold px-8 py-4 rounded-full text-lg transition-all transform hover:scale-105 shadow-xl">
                            🎁 Claim Welcome Bonus
                        </button>
                        <button className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 font-bold px-8 py-4 rounded-full text-lg transition-all">
                            🎮 Play Now
                        </button>
                    </div>
                </div>
            </section>

            {/* Popular Games Grid */}
            <section className="container mx-auto px-6 py-16">
                <h3 className="text-4xl font-bold text-center mb-12">🔥 Popular Games</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { name: 'Mega Slots', emoji: '🎰', color: 'from-red-500 to-pink-500' },
                        { name: 'Blackjack', emoji: '🃏', color: 'from-blue-500 to-cyan-500' },
                        { name: 'Roulette', emoji: '🎡', color: 'from-green-500 to-emerald-500' },
                        { name: 'Poker', emoji: '♠️', color: 'from-purple-500 to-indigo-500' },
                        { name: 'Baccarat', emoji: '💎', color: 'from-yellow-500 to-orange-500' },
                        { name: 'Dice', emoji: '🎲', color: 'from-pink-500 to-rose-500' },
                        { name: 'Crash', emoji: '🚀', color: 'from-orange-500 to-red-500' },
                        { name: 'Jackpot', emoji: '💰', color: 'from-amber-500 to-yellow-500' },
                    ].map((game) => (
                        <div
                            key={game.name}
                            className="group relative bg-gradient-to-br from-purple-800/30 to-indigo-900/30 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 hover:scale-105 transition-all cursor-pointer hover:border-yellow-500/50"
                        >
                            <div className={`text-6xl mb-4 transition-transform group-hover:scale-110`}>
                                {game.emoji}
                            </div>
                            <h4 className="text-xl font-bold mb-2">{game.name}</h4>
                            <p className="text-purple-300 text-sm mb-4">Play & Win Big</p>
                            <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity`}></div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Stats Section */}
            <section className="container mx-auto px-6 py-16">
                <div className="bg-gradient-to-br from-purple-800/30 to-indigo-900/30 backdrop-blur-md border border-purple-500/30 rounded-3xl p-12">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
                        {[
                            { label: 'Active Players', value: '50K+', emoji: '👥' },
                            { label: 'Games Available', value: '500+', emoji: '🎮' },
                            { label: 'Total Won', value: '$10M+', emoji: '💰' },
                            { label: 'Daily Jackpots', value: '100+', emoji: '🎰' },
                        ].map((stat) => (
                            <div key={stat.label}>
                                <div className="text-4xl mb-2">{stat.emoji}</div>
                                <div className="text-4xl font-black bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent mb-2">
                                    {stat.value}
                                </div>
                                <div className="text-purple-300">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    )
}