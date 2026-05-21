import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { characters } from "../data/characters.js";
import { songsByVocaloid } from "../data/songsByVocaloid.js";
import { hydrateSongCovers } from "../utils/vocadb.js";
import SongCoverStage from "./SongCoverStage.jsx";
import SongRow from "./SongRow.jsx";
import SortTabs, { getSortLabel, sortModes } from "./SortTabs.jsx";

function pickValue(source, keys, fallback = "") {
  const key = keys.find((candidate) => source?.[candidate] !== undefined && source?.[candidate] !== null);
  return key ? source[key] : fallback;
}

function toNumber(value, fallback = 0) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value.replaceAll(",", ""));
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  return fallback;
}

function makeSongId(song, index, characterId) {
  const rawId = pickValue(song, ["id", "songId", "slug"]);
  if (rawId) {
    return String(rawId);
  }

  const title = pickValue(song, ["title", "name", "songTitle"], `song-${index + 1}`);
  return `${characterId}-${title}-${index}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function normalizeSong(song, index, characterId) {
  const title = pickValue(song, ["title", "name", "songTitle"], "Untitled Song");
  const producer = pickValue(song, ["producer", "artist", "artists", "producerName", "musicProducer"], "Unknown Producer");
  const publishDate = pickValue(song, ["publishDate", "publishedAt", "publishedDate", "releaseDate", "date"], "1970-01-01");
  const views = toNumber(pickValue(song, ["views", "viewCount", "totalViews", "niconicoViews", "youtubeViews"], 0));
  const preference = toNumber(pickValue(song, ["preference", "preferenceScore", "score", "rating"], 0));
  const coverUrl = pickValue(song, ["coverUrl", "cover", "thumbnailUrl", "imageUrl", "artworkUrl"], "");

  return {
    ...song,
    id: makeSongId(song, index, characterId),
    title: String(title),
    producer: Array.isArray(producer) ? producer.join(", ") : String(producer),
    vocaloids: Array.isArray(song.vocaloids) ? song.vocaloids : [characterId],
    preference,
    publishDate: String(publishDate),
    views,
    vocadbQuery: pickValue(song, ["vocadbQuery"], `${title} ${producer}`),
    coverUrl: coverUrl || "",
    vocadbId: pickValue(song, ["vocadbId", "vocaDbId"], null),
  };
}

function compareSongs(sortMode) {
  return (a, b) => {
    if (sortMode === "date") {
      return new Date(b.publishDate) - new Date(a.publishDate);
    }

    if (sortMode === "views") {
      return b.views - a.views;
    }

    return b.preference - a.preference;
  };
}

export default function SongSelectPage({ characterId, onBack }) {
  const character = characters.find((item) => item.id === characterId) || characters[0];
  const baseSongs = useMemo(
    () => (songsByVocaloid[characterId] || []).map((song, index) => normalizeSong(song, index, characterId)),
    [characterId]
  );
  const [songList, setSongList] = useState(baseSongs);
  const [selectedSongId, setSelectedSongId] = useState(baseSongs[0]?.id);
  const [previewedSongId, setPreviewedSongId] = useState(null);
  const [sortMode, setSortMode] = useState("preference");
  const [showSortSignal, setShowSortSignal] = useState(true);
  const lastWheelStepRef = useRef(0);
  const wheelDeltaRef = useRef(0);

  useEffect(() => {
    setSongList(baseSongs);
    setSelectedSongId(baseSongs[0]?.id);
    setPreviewedSongId(null);
  }, [baseSongs]);

  const sortedSongs = useMemo(() => [...songList].sort(compareSongs(sortMode)), [songList, sortMode]);
  const selectedIndex = Math.max(
    0,
    sortedSongs.findIndex((song) => song.id === selectedSongId)
  );
  const selectedSong = sortedSongs[selectedIndex] || sortedSongs[0];
  const visibleWindowStart = Math.max(0, Math.min(selectedIndex - 4, Math.max(0, sortedSongs.length - 9)));
  const visibleSongs = sortedSongs.slice(visibleWindowStart, visibleWindowStart + 9);
  const hasSongsAbove = visibleWindowStart > 0;
  const hasSongsBelow = visibleWindowStart + visibleSongs.length < sortedSongs.length;
  const previewSong = sortedSongs.find((song) => song.id === previewedSongId) || selectedSong;
  const visibleSongIds = visibleSongs.map((song) => song.id).join("|");

  useEffect(() => {
    const songsNeedingCovers = visibleSongs.filter((song) => !song.coverUrl);
    if (!songsNeedingCovers.length) {
      return undefined;
    }

    let cancelled = false;
    hydrateSongCovers(songsNeedingCovers).then((hydratedSongs) => {
      if (cancelled) {
        return;
      }

      const hydratedById = new Map(hydratedSongs.map((song) => [song.id, song]));
      setSongList((currentSongs) =>
        currentSongs.map((song) => {
          const hydratedSong = hydratedById.get(song.id);
          return hydratedSong ? { ...song, coverUrl: hydratedSong.coverUrl } : song;
        })
      );
    });

    return () => {
      cancelled = true;
    };
  }, [visibleSongIds]);

  const setSortModeWithSignal = useCallback((mode) => {
    setSortMode(mode);
    setShowSortSignal(false);
    window.requestAnimationFrame(() => setShowSortSignal(true));
  }, []);

  const cycleSortMode = useCallback(() => {
    const nextIndex = (sortModes.indexOf(sortMode) + 1) % sortModes.length;
    setSortModeWithSignal(sortModes[nextIndex]);
  }, [setSortModeWithSignal, sortMode]);

  const selectOffset = useCallback(
    (direction) => {
      if (!sortedSongs.length) {
        return;
      }

      const nextIndex = (selectedIndex + direction + sortedSongs.length) % sortedSongs.length;
      setSelectedSongId(sortedSongs[nextIndex].id);
      setPreviewedSongId(null);
    },
    [selectedIndex, sortedSongs]
  );

  const handleSongWheel = useCallback(
    (event) => {
      event.preventDefault();
      wheelDeltaRef.current += event.deltaY;

      const now = window.performance.now();
      if (Math.abs(wheelDeltaRef.current) < 18 || now - lastWheelStepRef.current < 75) {
        return;
      }

      selectOffset(wheelDeltaRef.current > 0 ? 1 : -1);
      wheelDeltaRef.current = 0;
      lastWheelStepRef.current = now;
    },
    [selectOffset]
  );

  const openSongLater = useCallback(() => {
    if (selectedSong) {
      console.log("open song detail later", selectedSong);
    }
  }, [selectedSong]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onBack();
      }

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
        openSongLater();
      }

      if (event.key.toLowerCase() === "t") {
        event.preventDefault();
        cycleSortMode();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cycleSortMode, onBack, openSongLater, selectOffset]);

  return (
    <main
      className="song-select-screen relative h-screen w-screen min-w-[1180px] overflow-hidden font-['Arial','Noto_Sans_KR',sans-serif] text-white"
      style={{
        "--song-screen-color": character.color,
        "--song-screen-accent": character.accentColor,
      }}
    >
      <motion.div
        className="song-bg absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="song-bg-cover" style={{ backgroundImage: previewSong?.coverUrl ? `url(${previewSong.coverUrl})` : "none" }} />
        <div className="song-bg-grid" />
        <div className="song-bg-prism song-bg-prism-a" />
        <div className="song-bg-prism song-bg-prism-b" />
      </motion.div>

      <header className="absolute left-7 right-7 top-5 z-30 flex items-start justify-between">
        <div>
          <motion.div
            className="song-header-title"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
          >
            <span>{character.koreanName}</span>
            <b>{character.displayName}</b>
          </motion.div>
          <AnimatePresence mode="wait">
            {showSortSignal && (
              <motion.p
                className="song-sort-signal"
                key={sortMode}
                initial={{ opacity: 0, x: -18, filter: "blur(4px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: 16, filter: "blur(4px)" }}
                transition={{ duration: 0.18 }}
              >
                SORT: {sortMode === "date" ? "DATE" : sortMode.toUpperCase()}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <SortTabs sortMode={sortMode} onSortChange={setSortModeWithSignal} />
      </header>

      <section
        className="absolute bottom-[5.85rem] left-28 top-[6rem] z-20 w-[55%]"
        onWheel={handleSongWheel}
      >
        <motion.div
          layout
          className={`song-row-window flex h-full flex-col justify-center gap-[0.42rem] ${
            hasSongsAbove ? "has-top-fade" : ""
          } ${hasSongsBelow ? "has-bottom-fade" : ""}`}
        >
          <AnimatePresence>
            {visibleSongs.map((song, index) => {
              const selected = song.id === selectedSong?.id;
              const previewed = song.id === previewedSongId && !selected;
              const displayIndex = visibleWindowStart + index;
              const visibleProgress = index / Math.max(1, visibleSongs.length - 1);
              const edgeFadeTop = hasSongsAbove && index < 2 ? 0.34 + index * 0.33 : 1;
              const distanceFromBottom = visibleSongs.length - 1 - index;
              const edgeFadeBottom = hasSongsBelow && distanceFromBottom < 2 ? 0.34 + distanceFromBottom * 0.33 : 1;

              return (
                <SongRow
                  arcOffset={Math.round(Math.sin(visibleProgress * Math.PI) * -34)}
                  animationIndex={index}
                  character={character}
                  edgeOpacity={Math.min(edgeFadeTop, edgeFadeBottom)}
                  index={displayIndex}
                  key={song.id}
                  song={song}
                  selected={selected}
                  previewed={previewed}
                  onClick={() => setSelectedSongId(song.id)}
                  onDoubleClick={() => selected && console.log("open song detail later", song)}
                  onMouseEnter={() => setPreviewedSongId(song.id)}
                  onMouseLeave={() => setPreviewedSongId(null)}
                />
              );
            })}
          </AnimatePresence>
        </motion.div>
      </section>

      {previewSong && <SongCoverStage song={previewSong} character={character} />}

      <motion.section
        className="song-control-bar absolute bottom-0 left-0 right-0 z-40"
        initial={{ y: 120 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.28, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="h-6 bg-black/40 backdrop-blur-sm" />
        <div className="relative flex h-[5.15rem] items-center overflow-hidden px-8">
          <div className="song-control-sheen" />
          <button type="button" className="song-back-button" onClick={onBack}>
            돌아가기
          </button>
          <h1 className="ml-6 text-5xl font-black uppercase tracking-normal drop-shadow-[0_4px_0_rgba(0,0,0,0.45)]">
            SONG SELECT
          </h1>
          <div className="ml-auto flex items-center gap-3">
            <kbd className="hint-key song-hint-key">Esc</kbd>
            <span className="hint-label">Back</span>
            <kbd className="hint-key song-hint-key">T</kbd>
            <span className="hint-label">{getSortLabel(sortMode)}</span>
            <kbd className="hint-key song-hint-key">Enter</kbd>
            <span className="hint-label">결정</span>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
