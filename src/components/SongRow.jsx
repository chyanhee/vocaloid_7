import { motion } from "framer-motion";

function formatDate(dateValue) {
  return dateValue.replaceAll("-", ".");
}

function formatViews(views) {
  if (views >= 1000000) {
    return `${(views / 1000000).toFixed(1)}M`;
  }

  if (views >= 1000) {
    return `${Math.round(views / 1000)}K`;
  }

  return `${views}`;
}

function SongThumbnail({ song, character }) {
  if (song.coverUrl) {
    return <img className="song-row-thumb-image" src={song.coverUrl} alt="" />;
  }

  return (
    <div
      className="song-row-thumb-placeholder"
      style={{
        background: `linear-gradient(135deg, ${character.color}, ${character.accentColor})`,
      }}
    >
      <span>{song.title.slice(0, 2)}</span>
    </div>
  );
}

export default function SongRow({
  song,
  index,
  animationIndex = index,
  arcOffset = 0,
  edgeOpacity = 1,
  character,
  selected,
  previewed,
  onClick,
  onDoubleClick,
  onMouseEnter,
  onMouseLeave,
}) {
  return (
    <motion.button
      type="button"
      layout
      className={`song-row ${selected ? "is-selected" : ""} ${previewed ? "is-previewed" : ""}`}
      style={{
        "--song-color": character.color,
        "--song-accent": character.accentColor,
      }}
      initial={{ opacity: 0, x: -130, rotate: -1.8 }}
      animate={{
        opacity: selected ? 1 : edgeOpacity,
        x: arcOffset + (selected ? 12 : previewed ? 10 : 0),
        scale: selected ? 1.06 : previewed ? 1.1 : 1,
        rotate: 0,
      }}
      whileHover={{ scale: selected ? 1.12 : 1.14 }}
      transition={{
        layout: { type: "spring", stiffness: 260, damping: 26 },
        delay: 0.06 + animationIndex * 0.035,
        type: "spring",
        stiffness: 300,
        damping: 28,
      }}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onFocus={onMouseEnter}
      onBlur={onMouseLeave}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onPointerEnter={onMouseEnter}
      onPointerLeave={onMouseLeave}
    >
      {selected && <span className="song-row-heart" aria-hidden="true" />}
      <span className="song-row-index">{String(index + 1).padStart(2, "0")}</span>
      <SongThumbnail song={song} character={character} />
      <span className="song-row-main">
        <span className="song-row-title">{song.title}</span>
        <span className="song-row-meta">
          {song.producer} <b>{formatDate(song.publishDate)}</b> <b>{formatViews(song.views)} views</b>
        </span>
      </span>
      <span className="song-score-badge">
        <span>{song.preference.toFixed(1)}</span>
      </span>
    </motion.button>
  );
}
