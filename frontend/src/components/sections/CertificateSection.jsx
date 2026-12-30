import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Download, Award } from 'lucide-react';
import { valentineData } from '../../data/valentineData';

const CertificateSection = () => {
  const certificateRef = useRef(null);
  const herName = localStorage.getItem('valentineName') || valentineData.herName;

  const handleDownload = async () => {
    if (certificateRef.current) {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(certificateRef.current, {
          backgroundColor: '#0f0518', // Match the dark theme or white paper
          scale: 2 // High res
      });
      const image = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = image;
      link.download = `Surprise_Certificate_${herName}.png`;
      link.click();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-10">
        <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative p-1 rounded-xl bg-gradient-to-r from-yellow-600 via-yellow-200 to-yellow-600 shadow-2xl"
        >
            <div 
                ref={certificateRef}
                className="bg-[#fffdf8] text-gray-900 p-10 md:p-16 rounded-lg relative overflow-hidden"
                style={{ backgroundImage: 'radial-gradient(circle, #00000005 1px, transparent 1px)', backgroundSize: '20px 20px' }}
            >
                {/* Gold Border / Corners */}
                <div className="absolute top-4 left-4 w-16 h-16 border-t-4 border-l-4 border-yellow-500 rounded-tl-3xl"></div>
                <div className="absolute top-4 right-4 w-16 h-16 border-t-4 border-r-4 border-yellow-500 rounded-tr-3xl"></div>
                <div className="absolute bottom-4 left-4 w-16 h-16 border-b-4 border-l-4 border-yellow-500 rounded-bl-3xl"></div>
                <div className="absolute bottom-4 right-4 w-16 h-16 border-b-4 border-r-4 border-yellow-500 rounded-br-3xl"></div>

                {/* Wax Seal */}
                <motion.div 
                    initial={{ opacity: 0, scale: 2 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", bounce: 0.5, delay: 0.5 }}
                    className="absolute -bottom-6 -right-6 w-32 h-32 md:w-40 md:h-40 bg-red-800 rounded-full flex items-center justify-center text-white font-serif font-bold shadow-xl border-4 border-red-900 rotate-12"
                >
                    <div className="text-center text-xs md:text-sm leading-tight opacity-80 border-2 border-red-200/30 rounded-full p-6 w-full h-full flex items-center justify-center flex-col">
                        <span>OFFICIAL</span>
                        <Award size={24} className="my-1 mx-auto"/>
                        <span>SEAL OF LOVE</span>
                    </div>
                </motion.div>

                <div className="text-center space-y-6 z-10 relative">
                    <h2 className="text-4xl md:text-5xl font-serif text-yellow-600 font-bold uppercase tracking-widest drop-shadow-sm">
                        Certificate
                    </h2>
                    <h3 className="text-xl text-gray-400 font-sans tracking-[0.2em] uppercase">
                        of Special Love & Appreciation
                    </h3>

                    <div className="py-8">
                        <p className="text-gray-500 text-lg italic mb-2">This is to certify that</p>
                        <h1 className="text-5xl md:text-7xl font-serif text-gray-900 font-bold my-4 py-2 bg-clip-text text-transparent bg-gradient-to-r from-yellow-700 via-yellow-500 to-yellow-700 animate-pulse-slow">
                            {herName}
                        </h1>
                        <p className="text-gray-500 text-lg italic mt-4">
                            Is officially the most special person<br/>in Harsh&apos;s universe.
                        </p>
                    </div>

                    <div className="flex justify-around items-end pt-12 text-gray-600">
                        <div className="text-center">
                            <div className="border-b-2 border-gray-300 w-40 mb-2 font-handwriting text-2xl text-deepRed">{herName}</div>
                            <p className="text-xs uppercase tracking-widest">Signed By Her</p>
                        </div>
                        <div className="text-center">
                            <div className="border-b-2 border-gray-300 w-40 mb-2 font-handwriting text-2xl text-deepRed">Harsh</div>
                            <p className="text-xs uppercase tracking-widest">Signed By Harsh</p>
                        </div>
                    </div>
                    
                    <div className="mt-8 text-xs text-gray-300 font-mono">
                        ID: {Math.random().toString(36).substr(2, 9).toUpperCase()} • DATE: {new Date().toLocaleDateString()}
                    </div>
                </div>
            </div>
        </motion.div>
        
        <div className="flex justify-center mt-8">
            <motion.button 
                onClick={handleDownload}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-pink-500 to-rose-500 px-8 py-3 rounded-full text-white font-bold flex items-center gap-2 shadow-lg hover:opacity-95 transition"
            >
                <Download size={18} /> Download High-Res 🏅
            </motion.button>
        </div>
    </div>
  );
};

export default CertificateSection;
