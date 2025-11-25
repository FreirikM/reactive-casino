/**
 * Lehekülgede Vahetamise Komponent
 * 
 * Kuvab lehekülgede nupud ja info praeguse lehekülje kohta
 */

import { FaChevronLeft, FaChevronRight } from "react-icons/fa"

interface PaginationProps {
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
}

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
    if (totalPages <= 1) return null

    const handlePrevious = () => {
        if (currentPage > 1) {
            onPageChange(currentPage - 1)
        }
    }

    const handleNext = () => {
        if (currentPage < totalPages) {
            onPageChange(currentPage + 1)
        }
    }

    // Genereeri lehekülje numbrid (näita kuni 5 lehekülge korraga)
    const getPageNumbers = () => {
        const pages: (number | string)[] = []
        const maxPagesToShow = 5

        if (totalPages <= maxPagesToShow) {
            // Kui lehekülgi on vähe, näita kõiki
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i)
            }
        } else {
            // Näita esimest, viimast ja praeguse ümbritsevaid
            if (currentPage <= 3) {
                for (let i = 1; i <= 4; i++) pages.push(i)
                pages.push("...")
                pages.push(totalPages)
            } else if (currentPage >= totalPages - 2) {
                pages.push(1)
                pages.push("...")
                for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i)
            } else {
                pages.push(1)
                pages.push("...")
                for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i)
                pages.push("...")
                pages.push(totalPages)
            }
        }

        return pages
    }

    return (
        <div className="flex items-center justify-center gap-2 mt-6">
            {/* Eelmine nupp */}
            <button
                onClick={handlePrevious}
                disabled={currentPage === 1}
                className={`p-2 rounded-lg border transition-all ${
                    currentPage === 1
                        ? "border-yellow-500/20 text-yellow-500/30 cursor-not-allowed"
                        : "border-yellow-500/50 text-yellow-300 hover:bg-yellow-500/20 active:scale-95"
                }`}
                aria-label="Eelmine lehekülg"
            >
                <FaChevronLeft />
            </button>

            {/* Lehekülje numbrid */}
            <div className="flex items-center gap-1">
                {getPageNumbers().map((page, index) => {
                    if (page === "...") {
                        return (
                            <span key={`ellipsis-${index}`} className="px-3 py-2 text-yellow-300/50">
                                ...
                            </span>
                        )
                    }

                    const pageNum = page as number
                    const isActive = pageNum === currentPage

                    return (
                        <button
                            key={pageNum}
                            onClick={() => onPageChange(pageNum)}
                            className={`min-w-[40px] px-3 py-2 rounded-lg border font-semibold transition-all ${
                                isActive
                                    ? "border-yellow-400 bg-yellow-500/20 text-yellow-400"
                                    : "border-yellow-500/50 text-yellow-300 hover:bg-yellow-500/10 active:scale-95"
                            }`}
                        >
                            {pageNum}
                        </button>
                    )
                })}
            </div>

            {/* Järgmine nupp */}
            <button
                onClick={handleNext}
                disabled={currentPage === totalPages}
                className={`p-2 rounded-lg border transition-all ${
                    currentPage === totalPages
                        ? "border-yellow-500/20 text-yellow-500/30 cursor-not-allowed"
                        : "border-yellow-500/50 text-yellow-300 hover:bg-yellow-500/20 active:scale-95"
                }`}
                aria-label="Järgmine lehekülg"
            >
                <FaChevronRight />
            </button>
        </div>
    )
}

