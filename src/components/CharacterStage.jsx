import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

function PlaceholderFigure({ character }) {
  return (
    <div className="stage-placeholder relative flex h-[76vh] min-h-[34rem] w-[38vw] min-w-[28rem] max-w-[38rem] items-center justify-center">
      <div
        className="absolute inset-x-[12%] bottom-[5%] top-[12%] rounded-t-full opacity-95"
        style={{
          background: `linear-gradient(155deg, ${character.color}, ${character.accentColor})`,
        }}
      />
      <div className="absolute top-[8%] h-40 w-40 rounded-full bg-white/92 shadow-[0_0_0_14px_rgba(255,255,255,0.35),0_20px_60px_rgba(0,0,0,0.18)]" />
      <div className="absolute bottom-[9%] left-1/2 h-[52%] w-[54%] -translate-x-1/2 rounded-[48%_48%_20%_20%] bg-white/86 shadow-[0_0_44px_rgba(255,255,255,0.9)]" />
      <div className="relative z-10 mt-48 max-w-[22rem] text-center">
        <p className="text-4xl font-black uppercase text-slate-800 text-shadow-white">
          {character.displayName}
        </p>
        <p className="mt-3 text-lg font-black text-slate-700">{character.koreanName}</p>
      </div>
    </div>
  );
}

export default function CharacterStage({ character }) {
  const [imageFailed, setImageFailed] = useState({});
  const showPlaceholder = imageFailed[character.id];

  return (
    <div className="pointer-events-none absolute bottom-[5.4rem] right-0 top-0 flex w-[57%] items-end justify-center overflow-hidden">
      <div className="absolute bottom-20 right-[11%] h-[44rem] w-[44rem] rounded-full border-[2.8rem] border-white/20" />
      <motion.div
        className="absolute bottom-28 right-[15%] h-72 w-72 rotate-12 border-[2rem] border-fuchsia-300/35"
        animate={{ rotate: [12, 22, 12], scale: [1, 1.04, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-36 right-[6%] h-48 w-[31rem] -rotate-[18deg] bg-white/20 stage-slab"
        animate={{ x: [0, -18, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[31%] top-[18%] h-28 w-28 rotate-45 bg-cyan-100/35"
        animate={{ y: [0, 16, 0], rotate: [45, 62, 45] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={character.id}
          className="relative z-10 flex h-full w-full items-end justify-center"
          initial={{ opacity: 0, x: 170, scale: 0.92 }}
          animate={{ opacity: 1, x: 0, scale: [0.96, 1.035, 1] }}
          exit={{ opacity: 0, x: 90, scale: 0.96 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {showPlaceholder ? (
            <PlaceholderFigure character={character} />
          ) : (
            <img
              src={character.image}
              alt={character.displayName}
              className="character-art h-[86vh] max-h-[57rem] min-h-[34rem] w-auto max-w-none translate-x-6 object-contain object-bottom"
              onError={() =>
                setImageFailed((current) => ({
                  ...current,
                  [character.id]: true,
                }))
              }
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
