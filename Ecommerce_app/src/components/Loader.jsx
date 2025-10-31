import { motion } from "framer-motion";

export default function Loader() {
  return (
    <div className="flex flex-col items-center justify-center bg-gradient-to-br  text-white">
      {/* Spinning gradient ring */}
      <motion.div
        className="w-16 h-16 border-4 border-transparent border-t-blue-500 border-r-purple-500 rounded-full"
        animate={{ rotate: 360 }}
        transition={{
          repeat: Infinity,
          duration: 1.2,
          ease: "linear",
        }}
      ></motion.div>

      {/* Brand or text shimmer */}
      <motion.h1
        className="mt-6 text-xl font-semibold tracking-wide bg-gradient-to-r from-blue-400 via-pink-400 to-purple-400 bg-clip-text text-transparent"
        initial={{ opacity: 0 }}
        animate={{
          opacity: [0.4, 1, 0.4],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        Loading...
      </motion.h1>
    </div>
  );
}
