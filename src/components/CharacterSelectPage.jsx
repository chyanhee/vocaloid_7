import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import CharacterStage from "./CharacterStage.jsx";
import GeometricBackground from "./GeometricBackground.jsx";
import MenuButton from "./MenuButton.jsx";
import { characters } from "../data/characters.js";
import { songsByVocaloid } from "../data/songsByVocaloid.js";

export default function CharacterSelectPage({ selectedCharacterId = "miku", onOpenCharacter }) {
  const initialIndex = Math.max(
    0,
    characters.findIndex((character) => character.id === selectedCharacterId)
  );
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);
  const [previewedIndex, setPreviewedIndex] = useState(null);
  const selectedCharacter = characters[selectedIndex];
  const stageCharacter = characters[previewedIndex ?? selectedIndex];

  const selectOffset = useCallback((direction) => {
    setSelectedIndex((current) => (current + direction + characters.length) % characters.length);
  }, []);

  const openSongSelect = useCallback(
    (character = characters[selectedIndex]) => {
      if (onOpenCharacter) {
        onOpenCharacter(character.id);
        return;
      }

      console.log("open detail page later", character);
    },
    [onOpenCharacter, selectedIndex]
  );

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        selectOffset(1);
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        selectOffset(-1);
      }

      if (event.key === "Enter") {
        event.preventDefault();
        openSongSelect();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openSongSelect, selectOffset]);

  const menuItems = useMemo(
    () =>
      characters.map((character, index) => (
        <MenuButton
          arcOffset={Math.round(Math.sin((index / Math.max(1, characters.length - 1)) * Math.PI) * -42)}
          character={character}
          index={index}
          key={character.id}
          selected={selectedIndex === index}
          previewed={previewedIndex === index}
          songCount={(songsByVocaloid[character.id] || []).length}
          onPreview={() => setPreviewedIndex(index)}
          onPreviewEnd={() => setPreviewedIndex(null)}
          onSelect={() => {
            setSelectedIndex(index);
            openSongSelect(character);
          }}
        />
      )),
    [openSongSelect, previewedIndex, selectedIndex]
  );

  return (
    <main
      className="relative h-screen w-screen min-w-[1180px] overflow-hidden font-['Arial','Noto_Sans_KR',sans-serif] text-white"
      style={{
        "--selected-color": stageCharacter.color,
        "--selected-accent": stageCharacter.accentColor,
      }}
    >
      <GeometricBackground />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,54,79,0.15),rgba(0,0,0,0)_45%,rgba(255,255,255,0.18))]" />

      <motion.section
        className="absolute bottom-[6.9rem] left-20 top-6 z-20 flex w-[48%] flex-col"
        initial={{ opacity: 0, y: -22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="mb-3 flex items-end gap-4">
          <div className="skew-badge bg-white px-6 py-1.5 text-lg font-black uppercase text-cyan-600 shadow-xl">
            Voice Index
          </div>
          <div className="h-1 flex-1 bg-white/65 shadow-[0_0_18px_rgba(255,255,255,0.7)]" />
        </div>
        <div className="voice-menu-arc flex min-h-0 flex-1 flex-col gap-2 pb-2 pt-1">{menuItems}</div>
      </motion.section>

      <CharacterStage character={stageCharacter} />

      <section className="absolute right-8 top-7 z-30 max-w-[33rem] text-right">
        <motion.p
          className="text-lg font-black uppercase tracking-normal text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.35)]"
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.18 }}
        >
          ♪ VOCALOID Signal Map
        </motion.p>
        <AnimatePresence mode="wait">
          <motion.p
            key={stageCharacter.id}
            className="glitch-label mt-2 text-base font-black text-white/95 drop-shadow-[0_2px_0_rgba(0,0,0,0.55)]"
            initial={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 8, filter: "blur(3px)" }}
            transition={{ duration: 0.22 }}
          >
            {stageCharacter.tagline}
          </motion.p>
        </AnimatePresence>
      </section>

      <motion.section
        className="absolute bottom-0 left-0 right-0 z-40"
        initial={{ y: 120 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.45, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="h-7 bg-slate-950/38 backdrop-blur-sm" />
        <div className="relative flex h-[5.2rem] items-center overflow-hidden bg-[#ff35a8] px-9 shadow-[0_-10px_34px_rgba(0,0,0,0.2)]">
          <div className="absolute inset-y-0 left-0 w-2/3 bg-[linear-gradient(110deg,rgba(255,255,255,0.22),transparent_38%,rgba(0,0,0,0.12)_39%,transparent_41%)]" />
          <h1 className="relative text-5xl font-black uppercase tracking-normal text-white drop-shadow-[0_4px_0_rgba(130,0,91,0.55)]">
            VOICE SELECT
          </h1>
          <AnimatePresence mode="wait">
            <motion.div
              key={stageCharacter.id}
              className="relative ml-auto text-right"
              initial={{ opacity: 0, x: 36 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              <p className="text-3xl font-black uppercase text-white drop-shadow-[0_3px_0_rgba(94,0,71,0.5)]">
                {stageCharacter.displayName}
              </p>
              <p className="text-sm font-black uppercase text-white/85">{stageCharacter.shortDescription}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.section>

      <motion.div
        className="absolute bottom-[6.65rem] right-8 z-50 flex items-center gap-3"
        initial={{ opacity: 0, x: 28 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.75, duration: 0.4 }}
      >
        <kbd className="hint-key">Esc</kbd>
        <span className="hint-label">Back</span>
        <kbd className="hint-key">Enter</kbd>
        <span className="hint-label">Select</span>
      </motion.div>
    </main>
  );
}
