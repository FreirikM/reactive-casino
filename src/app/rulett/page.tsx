import React from 'react';
import bgImage from '../../../public/images/Roulette_header_2750x1600_jsg1ap.jpg'

export default function App() {
    return (
        <div className="relative min-h-screen">
            {/* Background image layer with reduced brightness */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50"
                style={{
                    backgroundImage: `url(${bgImage})`,
                    zIndex: -1
                }}
            />

            {/* Your content goes here */}
            <div className="relative z-10 p-8">
                <h1 className="text-4xl font-bold text-white">Lorem ipsum</h1>
                <p className="text-white mt-4">
                    Lorem ipsum
                </p>
            </div>
        </div>
    );
}