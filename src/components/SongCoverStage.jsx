import { AnimatePresence, motion } from "framer-motion";

function formatViews(views) {
  return new Intl.NumberFormat("en-US").format(views);
}

function formatDate(dateValue) {
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(new Date(`${dateValue}T00:00:00`));
}

function PlaceholderCover({ song, character }) {
  return (
    <div
      className="song-cover-placeholder"
      style={{
        background: `linear-gradient(135deg, ${character.color} 0%, #ffffff 45%, ${character.accentColor} 100%)`,
      }}
    >
      <span className="cover-prism cover-prism-a" />
      <span className="cover-prism cover-prism-b" />
      <span className="cover-ring" />
      <div className="relative z-10 px-8 text-center">
        <p className="text-4xl font-black uppercase leading-none text-slate-900 drop-shadow-[0_2px_0_rgba(255,255,255,0.6)]">
          {song.title}
        </p>
        <p className="mt-4 text-sm font-black uppercase tracking-normal text-slate-700">{song.producer}</p>
      </div>
    </div>
  );
}

export default function SongCoverStage({ song, character }) {
  return (
    <motion.section
      className="song-cover-stage absolute bottom-[6.2rem] right-8 top-[6.2rem] z-20 w-[40%]"
      initial={{ opacity: 0, x: 120 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.18, duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="song-cover-dark-panel absolute inset-x-5 bottom-6 top-16" />
      <div className="absolute right-1 top-0 h-28 w-28 rotate-45 border-[1.4rem] border-white/30" />
      <div className="absolute bottom-10 left-0 h-1.5 w-[31rem] -rotate-[18deg] bg-white/35" />

      <AnimatePresence mode="wait">
        <motion.div
          key={song.id}
          className="relative z-10 flex h-full flex-col items-center justify-center"
          initial={{ opacity: 0, x: 58, rotate: 6, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, rotate: -3, scale: 1 }}
          exit={{ opacity: 0, x: -34, rotate: -8, scale: 0.96 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="song-cover-frame">
            {song.coverUrl ? (
              <img className="h-full w-full object-cover" src={song.coverUrl} alt={`${song.title} cover`} />
            ) : (
              <PlaceholderCover song={song} character={character} />
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${song.id}-info`}
          className="song-detail-panel absolute bottom-2 left-0 right-0 z-20"
          initial={{ opacity: 0, y: 18, filter: "blur(5px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: 12, filter: "blur(4px)" }}
          transition={{ duration: 0.22 }}
        >
          <p className="song-detail-kicker">노래 선택</p>
          <h2>{song.title}</h2>
          <p className="song-detail-producer">Music & Lyrics by {song.producer}</p>
          <div className="song-detail-stats">
            <span>★ {song.preference.toFixed(1)} / 10</span>
            <span>{formatDate(song.publishDate)}</span>
            <span>{formatViews(song.views)} views</span>
            {song.views >= 10000000 && (
              <span className="song-myth-badge">
                <i className="song-crown-icon" aria-hidden="true" />
                VOCALOID 神話入り (10 million views)
              </span>
            )}
          </div>
          <p className="song-data-note">Cover metadata is fetched from VocaDB when available.</p>
        </motion.div>
      </AnimatePresence>
    </motion.section>
  );
}
