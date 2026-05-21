import { motion } from "framer-motion";

function Icon({ type }) {
  return (
    <span className={`menu-icon icon-${type}`} aria-hidden="true">
      <span />
    </span>
  );
}

export default function MenuButton({
  arcOffset = 0,
  character,
  index,
  songCount,
  selected,
  previewed,
  onPreview,
  onPreviewEnd,
  onSelect,
}) {
  return (
    <motion.button
      type="button"
      className={`menu-panel voice-menu-panel group relative flex w-[35rem] max-w-[42vw] items-center gap-2.5 overflow-visible pl-8 pr-9 text-left transition-transform duration-200 focus:outline-none ${
        selected ? "is-selected z-20" : previewed ? "is-previewed z-20" : "z-10"
      }`}
      style={{
        "--character-color": character.color,
        "--accent-color": character.accentColor,
      }}
      initial={{ x: -100, opacity: 0 }}
      animate={{
        x: arcOffset + (previewed ? 14 : 0),
        opacity: 1,
        scale: selected ? 1.06 : 1,
      }}
      whileHover={{
        x: arcOffset + 24,
        scale: selected ? 1.15 : 1.2,
        transition: { type: "spring", stiffness: 980, damping: 30, mass: 0.22 },
      }}
      transition={{
        opacity: { delay: 0.08 + index * 0.055, duration: 0.18 },
        x: { type: "spring", stiffness: 520, damping: 28, mass: 0.35 },
        scale: { type: "spring", stiffness: 980, damping: 30, mass: 0.22 },
      }}
      onClick={onSelect}
      onFocus={onPreview}
      onBlur={onPreviewEnd}
      onMouseEnter={onPreview}
      onMouseLeave={onPreviewEnd}
      onPointerEnter={onPreview}
      onPointerLeave={onPreviewEnd}
      onPointerMove={onPreview}
    >
      {selected && (
        <motion.span
          className="select-cursor absolute -left-8 top-1/2"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: [0, 7, 0] }}
          transition={{ duration: 0.85, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      <span className="panel-accent absolute left-7 top-2 h-[calc(100%-1rem)] w-1.5" />
      <Icon type={character.iconType} />
      <span className="relative flex min-w-0 flex-1 items-baseline gap-3">
        <span className="truncate text-[0.98rem] font-black uppercase tracking-normal text-slate-800 drop-shadow-sm">
          {character.koreanName}
        </span>
        <span className="hidden truncate text-[0.7rem] font-black uppercase tracking-normal text-slate-500 xl:inline">
          {character.displayName}
        </span>
      </span>
      <span className="menu-song-count relative font-black text-slate-300">{songCount}</span>
    </motion.button>
  );
}
