import React from 'react';
import bgImage from '../../../public/images/Slots-carousels-on-GSR-casino-floor_q085_1920x1080.jpg'

// Background image downloaded from online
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
                <h1 className="text-4xl font-bold text-white">Your Content Here</h1>
                <p className="text-white mt-4">
                    The background image is set to 50% brightness using Tailwind's brightness-50 class.
                </p>
            </div>
        </div>
    );
}