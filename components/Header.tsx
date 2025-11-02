
import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="w-full text-center p-6 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
            <h1 className="text-4xl md:text-5xl font-bold">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                    Landmark Lens
                </span>
            </h1>
            <p className="text-lg text-gray-400 mt-2">Your AI-Powered Photo Tour Guide</p>
        </header>
    );
};

export default Header;
   