import { motion } from "framer-motion";
const LoadingCadu = ({ titulo = "", subtitulo = "" }) => {
  return (
    <motion.div
      key="loading"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center text-center"
    >
      <div className="relative w-20 h-20 mb-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-orange-500 border-r-orange-500/40"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-2 rounded-full border-2 border-transparent border-b-orange-500 border-l-orange-500/40"
        />
        <div className="absolute inset-4 rounded-full bg-orange-500/[0.25] flex items-center justify-center">
          <motion.span
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-orange-500 font-bold text-[8px]"
          >
            CADU
          </motion.span>
        </div>
      </div>
      <h3 className="text-lg font-bold text-slate-700 mb-1">{titulo}</h3>
      <p className="text-sm font-semibold text-black/50 tracking-tight mb-2">
        {subtitulo}
      </p>
    </motion.div>
  );
};
export default LoadingCadu;