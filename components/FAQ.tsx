
import React, { useState } from 'react';
import { X, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

interface FAQProps {
  onClose: () => void;
}

const FAQS = [
  {
    question: "How is the pricing decided?",
    answer: "We offer fixed pricing for standard labor charges. Material costs (spare parts) are extra and charged based on actual MRP. Your technician will provide a final estimate after inspection before starting work."
  },
  {
    question: "Are the professionals verified?",
    answer: "Yes, absolutely. All our experts undergo rigorous background checks, police verification, and skill assessment before joining the Homie Care network."
  },
  {
    question: "Can I reschedule my booking?",
    answer: "Yes, you can reschedule up to 2 hours before the scheduled slot. You can do this by contacting our support team via the app or cancelling and re-booking."
  },
  {
    question: "What if I am not satisfied with the service?",
    answer: "We offer a 7-day service warranty. If the same issue persists within 7 days of the repair, our technician will visit and fix it for free."
  },
  {
    question: "Do I need to provide tools?",
    answer: "No, our technicians carry their own professional toolkits. You might need to provide a ladder for some high-ceiling tasks or specific consumables if agreed upon."
  },
  {
    question: "Is there a visiting charge?",
    answer: "A minimal visiting charge applies if you decide not to proceed with the service after the technician's inspection. This amount is waived off if you avail the service."
  }
];

const FAQ: React.FC<FAQProps> = ({ onClose }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="fixed inset-0 z-[80] bg-slate-950/90 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-300">
      <div className="bg-slate-900 w-full max-w-md h-[85vh] sm:h-[600px] flex flex-col rounded-t-[32px] sm:rounded-3xl border border-slate-800 shadow-2xl overflow-hidden relative">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
              <HelpCircle className="text-indigo-500" size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Help & FAQ</h3>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Common Queries</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors group">
             <X size={20} className="text-slate-500 group-hover:text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
            {FAQS.map((faq, index) => (
                <div key={index} className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden transition-all hover:border-slate-700">
                    <button 
                        onClick={() => setOpenIndex(openIndex === index ? null : index)}
                        className="w-full flex items-center justify-between p-4 text-left"
                    >
                        <span className={`text-xs font-bold ${openIndex === index ? 'text-indigo-400' : 'text-slate-200'}`}>{faq.question}</span>
                        {openIndex === index ? <ChevronUp size={16} className="text-indigo-400" /> : <ChevronDown size={16} className="text-slate-500" />}
                    </button>
                    {openIndex === index && (
                        <div className="px-4 pb-4 pt-0">
                            <p className="text-[11px] text-slate-400 leading-relaxed pl-2 border-l-2 border-indigo-500/30 ml-1">
                                {faq.answer}
                            </p>
                        </div>
                    )}
                </div>
            ))}

            <div className="mt-8 p-6 bg-gradient-to-br from-amber-500/10 to-transparent rounded-2xl border border-amber-500/10 text-center">
                <p className="text-xs text-slate-300 font-medium mb-3">Still have questions?</p>
                <p className="text-[10px] text-slate-500 leading-relaxed mb-4">Our support team is available from 9 AM to 9 PM to assist you with any issues.</p>
                <div className="inline-block bg-amber-600 text-white px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-amber-600/20">
                    Call Support
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
