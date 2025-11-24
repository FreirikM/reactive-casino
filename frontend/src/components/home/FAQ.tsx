import { useState } from 'react'

interface FAQ {
    question: string;
    answer: string;
}

export default function FAQSection() {
    const [openIndex, setOpenIndex] = useState<number | null>(null)

    const faqs: FAQ[] = [
        {
            question: "Kas mul on vaja raha maksta, et selle veebisaidi mänge mängida?",
            answer: "Ei. Lõime eraldi 'cookie-clicker' laadse mängu mille abil on teil võimalik teenida Talcoine - meie platvormil kasutusel olev valuuta."
        },
        {
            question: "Miks on vaja konto luua, et Reactive Casinos mängida?",
            answer: "Meil on vaja kuidagi siduda teie teenitud raha teie isikuga, konto ühendamine on selleks kõige parem meetod."
        },
        {
            question: "Mida te minu andmetega teete?",
            answer: "Teie andmeid kasutame ainult selleks, et andmebaasis teie mängude ja konto valuutat siduda."
        },
        {
            question: "Kas ma saan Talcoine päris raha vastu vahetada?",
            answer: "Ei. Reactive Casino ei ole päris hasartmänguportaal, see veebileht on ainult meelelahutuseks."
        },
        {
            question: "Kas üldse nende Talcoinidega midagi teha saab?",
            answer: "Talcoine saab kasutada, et uuendada oma Talcoin clickeri tootlust ja kasutada neid meie mängudes. Hetkel ei ole võimalik midagi Talcoinide eest 'osta'."
        },
    ]

    const toggleFAQ = (index: number) => {
        setOpenIndex(openIndex === index ? null : index)
    }

    return(
        <>
            <div>
                <h1 className="text-center text-4xl p-3">
                    Vastused mõndadele teie võimalikele küsimustele
                </h1>
            </div>
            <div className="space-y-6 p-8">
                {faqs.map((faq, index) => (
                    <div
                        key={index}
                        className="backdrop-blur-sm bg-black/40 rounded-lg border border-white/10 shadow-2xl overflow-hidden transition-all duration-200 hover:shadow-lg"
                    >
                        <button
                            onClick={() => toggleFAQ(index)}
                            className="w-full px-6 py-4 text-left text-lg focus:outline-none focus:ring-2 focus:ring-[#FFEB00] focus:ring-inset hover:text-[#FFEB00] transition-colors"
                        >
                            {faq.question}
                        </button>

                        <div
                            className={`transition-all duration-200 ease-in-out ${openIndex === index
                                ? 'max-h-96 opacity-100'
                                : 'max-h-0 opacity-0'}`}
                        >
                            <div className="px-6 pb-4 pt-4 text-xl font-light leading-relaxed">
                                {faq.answer}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </>
    )
}