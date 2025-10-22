/**
 * PageHeader Component
 *
 * A reusable header component that can be used across all pages.
 * Includes authentication buttons (Login/Register).
 */

interface PageHeaderProps {
    onLoginClick: () => void
    onRegisterClick: () => void
}

export default function PageHeader({ onLoginClick, onRegisterClick }: PageHeaderProps) {
    return (
        <header>
            <div className="container">
                {/* Authentication Buttons */}
                <div className="flex gap-3 justify-end">
                    <button
                        onClick={onLoginClick}
                        className="px-4 py-2 text-white border hover:bg-yellow-400/10 transition-colors"
                    >
                        Login
                    </button>
                    <button
                        onClick={onRegisterClick}
                        className="px-4 py-2 text-white border hover:bg-yellow-400/10 transition-colors"
                    >
                        Register
                    </button>
                </div>
            </div>
        </header>
    )
}